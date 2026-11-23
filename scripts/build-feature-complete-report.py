"""Build A6 report and playtest sheets; never manufacture missing peer results."""
import argparse
import csv
import json
from pathlib import Path
import shutil
import subprocess
import os
from datetime import date, datetime
from zoneinfo import ZoneInfo
from statistics import mean
import math

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'docs/feature-complete'
TEX = DATA / 'latex'
OUT = ROOT / 'artifacts/feature-complete-report'
RATINGS = ['controls_intuitive_1_10', 'same_family_diversity_1_10', 'immersion_1_10']
REQUIRED = ['session_date', 'device_browser', 'goal', 'first_seed_seconds', 'plant_unaided', 'lantern_unaided', 'finish_unaided', 'assistance_given', 'diversity_details', 'immersion_details', 'confusion', 'visual_glitches', 'lag_context', 'improvement_priority', 'observer_notes']


def load(name):
    return json.loads((DATA / name).read_text())


def tex(value):
    escapes = {'\\': r'\textbackslash{}', '&': r'\&', '%': r'\%', '$': r'\$', '#': r'\#', '_': r'\_', '{': r'\{', '}': r'\}', '~': r'\textasciitilde{}', '^': r'\textasciicircum{}'}
    return ''.join(escapes.get(c, c) for c in str(value)).replace('–', '--').replace('—', '---')


def read_study():
    with (DATA / 'playtest-responses.csv').open(newline='') as f:
        rows = list(csv.DictReader(f))
    ids, subjects = set(), []
    for row in rows:
        sid = row.get('subject_id', '').strip()
        if not sid or sid in ids:
            raise ValueError('Each response row needs a unique anonymous subject_id.')
        ids.add(sid)
        completed = row.get('completed', '').strip().lower()
        eligible = row.get('outside_group_classmate', '').strip().lower()
        if completed not in ['', 'yes', 'no'] or eligible not in ['', 'yes', 'no']:
            raise ValueError(f'{sid}: completed and outside_group_classmate must be yes/no or blank.')
        if completed != 'yes' or eligible != 'yes':
            continue
        missing = [k for k in REQUIRED + RATINGS if not row.get(k, '').strip()]
        if missing:
            raise ValueError(f'{sid}: completed session is missing {", ".join(missing)}. Use None for an actual no-issue answer.')
        date.fromisoformat(row['session_date'])
        if row['first_seed_seconds'].lower() == 'not_reached':
            if row['plant_unaided'].lower() != 'no': raise ValueError(f'{sid}: a not-reached planting task cannot be an unaided success.')
        elif not math.isfinite(float(row['first_seed_seconds'])) or float(row['first_seed_seconds']) < 0:
            raise ValueError(f'{sid}: first-seed time must be nonnegative or not_reached.')
        for key in ['plant_unaided', 'lantern_unaided', 'finish_unaided']:
            if row[key].lower() not in ['yes', 'no']:
                raise ValueError(f'{sid}: {key} must be yes/no.')
        for key in RATINGS:
            if row[key].strip().lower() in ['n/a', 'not_observed']: continue
            score = int(row[key])
            if not 1 <= score <= 10:
                raise ValueError(f'{sid}: {key} must be an integer 1–10.')
        subjects.append(row)
    actions = load('playtest-action-items.json')['items']
    valid_ids = {r['subject_id'] for r in subjects}
    for action in actions:
        if not action.get('evidence_subjects') or not set(action['evidence_subjects']) <= valid_ids:
            raise ValueError('Each action must cite completed eligible subject codes.')
        if not all(action.get(k, '').strip() for k in ['issue', 'change', 'acceptance']):
            raise ValueError('Each action needs an observed issue, specific change, and acceptance check.')
    return rows, subjects, actions


def make_playtest_kit(questions):
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib import colors
    from reportlab.lib.enums import TA_LEFT
    from xml.sax.saxutils import escape
    from reportlab.lib.pagesizes import letter
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name='Question', fontName='Helvetica', fontSize=10.5, leading=14, spaceAfter=6))
    styles.add(ParagraphStyle(name='SmallNote', fontSize=9, leading=12, spaceAfter=7))
    doc = SimpleDocTemplate(str(ROOT/'docs/Assignment-6-Playtest-Kit.pdf'),pagesize=letter,rightMargin=42,leftMargin=42,topMargin=36,bottomMargin=32,title='LuminaGarden playtest questions and observation sheet',author='Kartik Patel; Safa Akbar')
    story = [Paragraph('LuminaGarden post-play questions',styles['Title']),Paragraph('Subject code: __________  Date: __________  Browser/device: __________________',styles['SmallNote']),Paragraph('Ask after playing. Use the same questions for every subject. No names or student IDs needed. Use N/A for a rating you could not observe.',styles['SmallNote'])]
    for i,q in enumerate(questions,1):
        story.append(Paragraph(f"<b>{i}.</b> {escape(q['prompt'])}", styles['Question']))
        story.append(Paragraph('____________________________________________________________________________', styles['SmallNote']))
        if q['type'] == 'text' and i in [2,6,7,8]:
            story.append(Spacer(1,8))
    story += [PageBreak(),Paragraph('LuminaGarden observer sheet',styles['Title']),Paragraph('Subject code: ______  Outside-group classmate confirmed: yes / no  Consent: yes / no',styles['SmallNote']),Paragraph('Start time: ______  First seed: ______ seconds / not reached  Build: 0.4.0-feature-complete',styles['SmallNote'])]
    intro='LuminaGarden is a small, interactive glowing garden. Please explore it and make a garden of your own. Say what you are thinking, what you expect, and anything that confuses you. We are testing the software. I will let its onboarding explain how to use it.'
    story += [Paragraph('Introduction — read this without explaining controls',styles['Heading2']),Paragraph(escape(intro),styles['Question']),Paragraph('Let them explore for about 3 minutes. Then ask for two same-family plants, a change to light/atmosphere, and a finished garden. Do not point at controls. Give minimal help only if completely stuck; record exact assistance. Ask the eight questions afterward.',styles['Question'])]
    cells=[['Outcome','Unaided?','Notes / assistance'],['Planted a seed','yes / no',''],['Moved the lantern','yes / no',''],['Finished a garden','yes / no',''],['Compared same family','yes / no','']]
    table=Table(cells,colWidths=[145,78,305],rowHeights=[23,30,30,30,30])
    table.setStyle(TableStyle([('FONTNAME',(0,0),(-1,0),'Helvetica-Bold'),('FONTSIZE',(0,0),(-1,-1),9),('VALIGN',(0,0),(-1,-1),'TOP'),('GRID',(0,0),(-1,-1),.4,colors.HexColor('#888888')),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#eeeeee')),('TOPPADDING',(0,0),(-1,-1),7)]))
    story += [table,Spacer(1,15),Paragraph('Timestamped observations: exact clicks, words, missed prompts, lag/glitches, plant count, settings, and reproduction steps.',styles['Question'])]
    obs=Table([['Time / task','Observation or exact quote / bug trigger']]+[['',''] for _ in range(4)],colWidths=[105,423],rowHeights=[24,37,37,37,37])
    obs.setStyle(TableStyle([('FONTNAME',(0,0),(-1,0),'Helvetica-Bold'),('FONTSIZE',(0,0),(-1,-1),9),('GRID',(0,0),(-1,-1),.4,colors.HexColor('#888888')),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),7)]))
    story += [obs,Spacer(1,13),Paragraph('Transfer actual answers to docs/feature-complete/playtest-responses.csv and detailed notes to playtest-observations.csv. Mark completed=yes only after a real eligible session and interview. Instructions: PLAYTEST-PROTOCOL.md.',styles['SmallNote'])]
    doc.build(story)


def build(final=False):
    release, plan, deployment = load('release-notes.json'), load('production-plan.json'), load('deployment.json')
    rows, subjects, actions = read_study()
    validation = load('validation.json')
    reports = [load(f'benchmark-{workload}.json') for workload in ['mixed','tree']]
    reasons = []
    if len(subjects) < 5: reasons.append(f'Only {len(subjects)}/5 completed eligible classmate sessions recorded.')
    if not 3 <= len(actions) <= 5: reasons.append('Record 3–5 specific Assignment 7 actions linked to actual subject evidence.')
    if not deployment.get('verified_feature_complete') or deployment.get('version') != release['version']: reasons.append('Verify the hosted feature-complete release.')
    if final and reasons: raise ValueError('Final submission blocked: ' + ' '.join(reasons))
    ready = not reasons
    scores = {key:[int(r[key]) for r in subjects if r[key].strip().lower() not in ['n/a','not_observed']] for key in RATINGS}
    means = {key:round(mean(scores[key]),1) if scores[key] else None for key in RATINGS}
    rating_text=lambda key: f'{means[key]}/10 (n={len(scores[key])})' if scores[key] else 'not observed'
    summary = {'version':release['version'],'eligible_completed_subjects':len(subjects),'required_subjects':5,'source':'playtest-responses.csv','ratings':means,'rating_response_counts':{key:len(scores[key]) for key in RATINGS},'unaided_successes':{key:sum(r[key].lower()=='yes' for r in subjects) for key in ['plant_unaided','lantern_unaided','finish_unaided']},'action_items':len(actions),'submission_ready':ready,'outstanding':reasons,'note':'Automated/browser QA does not count as peer playtesting.'}
    (DATA/'study-summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    macros = {
        'SubmissionState':'FEATURE COMPLETE / PEER STUDY RECORDED' if ready else 'DRAFT / PEER STUDY AND FINALIZATION PENDING',
        'StudyCount':str(len(subjects)),
        'StudySummary': f"{len(subjects)} eligible outside-group classmates completed the sessions. Mean controls: {rating_text(RATINGS[0])}; shape diversity: {rating_text(RATINGS[1])}; immersion: {rating_text(RATINGS[2])}. Descriptive results from this small convenience sample are not general population estimates." if subjects else 'No peer sessions have been recorded (0/5). Subject feedback and observed usability problems are pending. Automated QA is separate engineering evidence; it is not a user-study result.',
        'ValidationSummary':f"{validation['unitTests']} unit and {validation['browserTests']} Chrome browser tests passed. No browser/shader errors were observed during captured QA. Coverage includes silhouettes/bounds, the full loop, keyboard/drawer behavior, compact layout, lighting, resets, cancellation, and the five-plant cap.",
        'DeploymentStatus':'Hosted feature-complete build verified.' if deployment.get('verified_feature_complete') else 'Hosted feature-complete verification pending.',
    }
    evidence = reports[0]
    captured_day=datetime.fromisoformat(evidence['capturedAt'].replace('Z','+00:00')).astimezone(ZoneInfo('America/New_York')).strftime('%B %d, %Y')
    viewport=evidence['viewport']
    import re
    chrome=re.search(r'Chrome/(\d+)',evidence['userAgent']).group(1)
    gpu_label=re.search(r'Renderer: ([^,]+)',evidence['gpu'])
    gpu_label=gpu_label.group(1) if gpu_label else evidence['gpu']
    averages=[row['averageFps'] for report in reports for row in report['results']]
    fps=f'{min(averages):.1f}' if f'{min(averages):.1f}'==f'{max(averages):.1f}' else f'{min(averages):.1f}–{max(averages):.1f}'
    p95=max(row['p95FrameMs'] for report in reports for row in report['results'])
    macros['PerformanceContext']=f"Mixed/tree 1/3/5-plant averages: {fps} FPS; maximum p95: {p95:.1f}ms. Captured {captured_day} (America/New_York): {gpu_label}, Chrome {chrome}, {viewport['width']} x {viewport['height']}, DPR {evidence['pixelRatio']}. Wind 70%, response 65%, bloom 0.65; lantern/shadows on. Each level: 10s growth/warm-up + 8s frame samples. One device/browser; 60Hz hides GPU headroom. Five plants does not validate the original 15–20-plant goal."
    text = '% Generated from retained evidence and actual peer responses.\n'
    text += ''.join('\\newcommand{\\'+k+'}{'+tex(v)+'}\n' for k,v in macros.items())
    schedule='\n'.join(' & '.join(tex(row[k]) for k in ['dates','report_work','report_acceptance'])+r'\\' for row in plan['weeks'])
    text+='\\newcommand{\\FreezeSchedule}{%\n'+schedule+'\n}\n'
    table=[]
    for row in subjects[:5] + [r for r in rows if r not in subjects][:max(0,5-len(subjects))]:
        if row in subjects:
            remarks='; '.join(row[k] for k in ['confusion','visual_glitches','lag_context'] if row[k].strip().lower() not in ['none','no','none.'])
            if not remarks: remarks='No issues reported. Priority: '+row['improvement_priority']
            excerpt=remarks if len(remarks)<=90 else remarks[:87].rsplit(' ',1)[0]+'...'
            display_rating=lambda key: 'N/A' if row[key].lower() in ['n/a','not_observed'] else row[key]
            cells=[row['subject_id'],display_rating(RATINGS[0]),display_rating(RATINGS[1]),display_rating(RATINGS[2]),excerpt]
        else: cells=[row['subject_id'],'--','--','--','Pending session.' if not row.get('completed') else 'Not counted as eligible complete.']
        table.append(' & '.join(tex(c) for c in cells)+r'\\')
    text+='\\newcommand{\\SubjectRows}{%\n'+'\n'.join(table[:5])+'\n}\n'
    if actions:
        brief=lambda text: text if len(text)<=85 else text[:82].rsplit(' ',1)[0]+'...'
        content='\\begin{enumerate}\n'+ '\n'.join(r'\item '+tex(brief(a['change']))+' ('+tex(', '.join(a['evidence_subjects']))+'). '+r'\textit{Check:} '+tex(brief(a['acceptance'])) for a in actions)+'\n\\end{enumerate}'
    else:
        content='Pending actual feedback. After five sessions, select 3--5 bug fixes, optimizations, or polish changes, each citing subject codes, the observed trigger, a specific fix, and a testable pass condition. No data-backed Assignment 7 actions can be claimed yet; the empty action register is supplied with the playtest kit.'
    text+='\\newcommand{\\StudyActions}{%\n'+content+'\n}\n'
    perf=[]
    for report in reports:
        if report['version']!=release['version'] or len(report['results'])!=3: raise ValueError('Missing full current-build benchmark.')
    for mixed,tree in zip(reports[0]['results'],reports[1]['results']):
        if mixed['plants']!=tree['plants']: raise ValueError('Benchmark levels differ.')
        perf.append(f"{mixed['plants']} & {mixed['averageFps']:.1f} & {mixed['p95FrameMs']:.1f} & {tree['averageFps']:.1f} & {tree['p95FrameMs']:.1f}"+r'\\')
    text+='\\newcommand{\\PerformanceRows}{%\n'+'\n'.join(perf)+'\n}\n'
    (TEX/'evidence.tex').write_text(text)
    OUT.mkdir(parents=True,exist_ok=True)
    compiler=os.environ.get('LUMINA_TECTONIC') or shutil.which('tectonic')
    if compiler: subprocess.run([compiler,'--keep-logs','--outdir',str(OUT),'Assignment-6-Report.tex'],cwd=TEX,check=True)
    elif shutil.which('pdflatex'):
        for _ in range(2): subprocess.run(['pdflatex','-interaction=nonstopmode','-halt-on-error','-output-directory',str(OUT),'Assignment-6-Report.tex'],cwd=TEX,check=True)
    else: raise RuntimeError('Install Tectonic/pdflatex or set LUMINA_TECTONIC; editable LaTeX is supplied.')
    import fitz
    built=OUT/'Assignment-6-Report.pdf'
    with fitz.open(built) as doc:
        if len(doc)!=2: raise ValueError(f'Report must be two pages total; got {len(doc)}. Shorten content without changing official template margins/fonts.')
        contents='\n'.join(p.get_text() for p in doc)
        for phrase in ['Kartik Patel','Safa Akbar','khp76','Sa2550','Release notes','Weekly schedule','Methodology','Subject feedback','Assignment 7','performance']:
            if phrase not in contents: raise ValueError('Missing report content: '+phrase)
    shutil.copyfile(built,ROOT/'docs/Assignment-6-Report.pdf')
    md='# Assignment 6 — LuminaGarden feature complete\n\nKartik Patel (**khp76**) | Safa Akbar (**Sa2550**) | Release prepared November 22, 2026\n\n**'+macros['SubmissionState']+'**\n\n'+release['freeze']+'\n\n## Release notes since Assignment 5\n\n'+'\n'.join('- '+x for x in release['new_features'])+'\n\n'+release['scope_and_assets']
    md+='\n\n## Weekly schedule\n\nTarget: '+plan['target_submission']+'.\n\n| Week | Engineering | Assets | Integration |\n| --- | --- | --- | --- |\n'+'\n'.join('| '+' | '.join(r[k] for k in ['dates','engineering','assets','integration'])+' |' for r in plan['weeks'])+'\n\n'+plan['ownership']
    md+='\n\n## User-study methodology\n\nRecruit at least five classmates outside the group. Give only the project premise; the start menu explains controls. Observe think-aloud exploration without guidance, log timestamped actions/glitches/lag and any stuck-only assistance, then ask the same eight interview questions. Record anonymous codes, device/browser, first-seed time, unaided tasks, ratings, and exact comments. Use the same frozen build for every subject.\n\n## Subject feedback\n\n'+macros['StudySummary']+'\n\n'
    for row in subjects: md+='- '+row['subject_id']+': '+row['confusion']+' Glitches: '+row['visual_glitches']+' Lag: '+row['lag_context']+'\n'
    md+='\n## Assignment 7 action items\n\n'
    if actions:
        md+='\n'.join('- '+a['change']+' Evidence: '+', '.join(a['evidence_subjects'])+' — '+a['issue']+' Acceptance: '+a['acceptance'] for a in actions)
    else: md+='Pending actual peer feedback. Record 3–5 specific evidence-linked fixes in `feature-complete/playtest-action-items.json`; do not invent findings.'
    md+='\n\n## Stability and performance\n\n'+macros['ValidationSummary']+'\n\n| Workload | Plants | Avg FPS | p95 ms |\n| --- | --- | --- | --- |\n'
    for name,report in zip(['Mixed','Tree'],reports):
        for r in report['results']: md+=f"| {name} | {r['plants']} | {r['averageFps']:.1f} | {r['p95FrameMs']:.1f} |\n"
    md+='\n'+macros['PerformanceContext']+'\n\n## Known issues\n\n'+'\n'.join('- '+x for x in release['known_issues'])
    md+='\n\n## Links and finalization\n\nPlayable build: '+deployment['url']+'\n\n'+deployment['status']+'\n\nPublic source/README: https://github.com/KartikP12s/Lumina-Garden\n\n[Playtest questions and protocol](feature-complete/PLAYTEST-PROTOCOL.md) | [Printable kit](Assignment-6-Playtest-Kit.pdf) | [Readiness](feature-complete/study-summary.json)\n\nThe PDF is two pages total. After entering five actual eligible sessions and 3–5 evidence-linked fixes, run the builder with `--final`. Current outstanding items:\n\n'+'\n'.join('- '+r for r in reasons)+'\n'
    (ROOT/'docs/Assignment-6-Report.md').write_text(md)
    make_playtest_kit(load('feedback-questions.json'))
    with fitz.open(ROOT/'docs/Assignment-6-Playtest-Kit.pdf') as doc:
        if len(doc)!=2: raise ValueError(f'Expected two-page printable kit; got {len(doc)}.')
    print('Created two-page A6 report, reading copy, study summary, and separate two-page playtest kit.')
    print('Submission ready:',ready, '| Eligible sessions:',len(subjects), '| Evidence-linked actions:',len(actions))


if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--final',action='store_true',help='Reject incomplete study/action/deployment data.')
    build(args.parse_args().final)
