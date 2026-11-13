"""Build Assignment 5 in the official shared NeurIPS style, <=2 pages total."""
from pathlib import Path
import os
import re
import shutil
import subprocess
import json

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'docs/beta'
SOURCE = DATA / 'latex'
OUTPUT = ROOT / 'artifacts/beta-report'


def build():
    reports = [json.loads((DATA / f'benchmark-{name}.json').read_text()) for name in ['mixed', 'tree']]
    first = reports[0]
    validation = json.loads((DATA / 'validation.json').read_text())
    deployment = json.loads((DATA / 'deployment.json').read_text())
    release = json.loads((DATA / 'release-notes.json').read_text())
    plan = json.loads((DATA / 'production-plan.json').read_text())
    rows = []
    for name, report in zip(['Mixed families', 'Glowing Trees'], reports):
        if report['version'] != '0.3.0-beta' or len(report['results']) != 3:
            raise RuntimeError('Missing complete beta performance evidence.')
        for r in report['results']:
            rows.append(f"{name} & {r['plants']} & {r['averageFps']:.1f} & {r['p95FrameMs']:.1f} & {r['drawCalls']}\\\\")
    status = 'Production beta verified through the full loop.' if deployment.get('verified_beta') else 'Hosted beta verification pending; local build validated.'
    macros = {
        'BetaUnitTests': str(validation['unitTests']), 'BetaBrowserTests': str(validation['browserTests']),
        'BetaChrome': re.search(r'Chrome/(\d+)', first['userAgent']).group(1),
        'BetaDate': 'November 13, 2026', 'BetaViewport': f"{first['viewport']['width']} $\\times$ {first['viewport']['height']}",
        'BetaDpr': str(first['pixelRatio']), 'BetaWorst': f"{max(1000 / row['minFps'] for report in reports for row in report['results']):.1f}",
        'BetaDeploymentStatus': status,
        'BetaPerformanceConclusion': 'The measured workloads stayed near the 60 FPS target in this run.' if min(row['averageFps'] for report in reports for row in report['results']) >= 59 else 'At least one workload was below 60 FPS; further profiling and optimization are required.',
    }
    text = '% Generated from retained beta evidence; do not substitute guessed FPS.\n'
    text += ''.join('\\newcommand{\\' + k + '}{' + v + '}\n' for k, v in macros.items())
    text += '\\newcommand{\\BetaResults}{%\n' + '\n'.join(rows) + '\n}\n'
    (SOURCE / 'measurements.tex').write_text(text)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    tectonic = os.environ.get('LUMINA_TECTONIC') or shutil.which('tectonic')
    pdftex = shutil.which('pdflatex')
    if tectonic:
        subprocess.run([tectonic, '--keep-logs', '--outdir', str(OUTPUT), 'Assignment-5-Report.tex'], cwd=SOURCE, check=True)
    elif pdftex:
        for _ in range(2):
            subprocess.run([pdftex, '-interaction=nonstopmode', '-halt-on-error', '-output-directory', str(OUTPUT), 'Assignment-5-Report.tex'], cwd=SOURCE, check=True)
    else:
        raise SystemExit('Install Tectonic/pdflatex or set LUMINA_TECTONIC. The source folder can also be compiled in Overleaf.')
    import fitz
    built = OUTPUT / 'Assignment-5-Report.pdf'
    with fitz.open(built) as pdf:
        if len(pdf) != 2:
            raise RuntimeError(f'Assignment 5 allows at most 2 pages TOTAL; got {len(pdf)}. Shorten the source, not the official style.')
        all_text = '\n'.join(p.get_text() for p in pdf)
        for required in ['Kartik Patel', 'Safa Akbar', 'khp76', 'Sa2550', 'Quick review', 'Secondary pillar', 'new features', 'weekly production schedule', 'Known issues', 'performance check']:
            if required not in all_text:
                raise RuntimeError(f'Missing checklist content: {required}')
    shutil.copyfile(built, ROOT / 'docs/Assignment-5-Report.pdf')
    md = '# Assignment 5 - LuminaGarden Beta\n\nKartik Patel (**khp76**) | Safa Akbar (**Sa2550**) | November 13, 2026\n\nThe PDF is at most two pages TOTAL, including links. Its authoritative layout source is [Assignment-5-Report.tex](beta/latex/Assignment-5-Report.tex). This expanded reading copy retains the detailed source data.\n'
    md += '\n## Quick review: first pillar\n\n' + release['quick_review'] + '\n\n## Secondary pillar integration\n\n' + release['secondary_integration']
    md += '\n\n## Beta release notes: new features since alpha\n\n' + '\n'.join('- ' + x for x in release['new_features'])
    md += '\n\n## Remaining weekly schedule\n\n' + plan['current_sprint'] + '\n\nTarget: ' + plan['target_submission'] + '.\n\n| Week | Engineering | Assets | Integration / acceptance |\n| --- | --- | --- | --- |\n'
    md += '\n'.join('| ' + ' | '.join(row[k] for k in ['dates', 'engineering', 'assets', 'integration']) + ' |' for row in plan['weeks'])
    md += '\n\n' + plan['ownership'] + '\n\n## Stability and performance check\n\n'
    md += f"{validation['unitTests']} unit tests and {validation['browserTests']} browser tests pass; no browser/shader errors captured. Each workload measures 1, 3, and 5 plants with wind, lantern response, and shadows enabled.\n\n| Workload | Plants | Avg FPS | p95 ms | Draw calls |\n| --- | --- | --- | --- | --- |\n"
    for name, report in zip(['Mixed families', 'Glowing Trees'], reports):
        for r in report['results']:
            md += f"| {name} | {r['plants']} | {r['averageFps']:.1f} | {r['p95FrameMs']:.1f} | {r['drawCalls']} |\n"
    md += '\nEnvironment: ' + first['gpu'] + f"; Chrome {macros['BetaChrome']}; {first['viewport']['width']} × {first['viewport']['height']}; DPR {first['pixelRatio']}. Each level: 10s growth/warm-up, then 8s RAF samples. Worst frame across both tests: {macros['BetaWorst']} ms. Raw metadata is in docs/beta/benchmark-*.json. The requested five-plant limit does not validate the original 15–20-plant target; a 60Hz frame cap does not measure GPU headroom.\n"
    md += '\n## Known issues\n\n' + '\n'.join('- ' + x for x in release['known_issues'])
    md += '\n\n## Hosted build and source code\n\nPlayable beta: ' + deployment['url'] + '\n\n' + deployment['status'] + '\n\nUpdated public source / README: https://github.com/KartikP12s/Lumina-Garden\n\nLocal build: `npm ci; npm run dev`; production: `npm run build; npm run preview`. Node.js 22.12+ and desktop WebGL2.\n'
    (ROOT / 'docs/Assignment-5-Report.md').write_text(md)
    print('Created Assignment-5-Report.pdf (2 pages TOTAL) and expanded Markdown companion.')


if __name__ == '__main__':
    build()
