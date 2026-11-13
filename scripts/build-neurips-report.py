"""Compile the official NeurIPS-format report: 2 content pages + references.

Uses Tectonic or pdflatex. Set LUMINA_TECTONIC to a compiler outside PATH.
The authored .tex source and untouched official .sty are in docs/alpha/latex.
"""
from pathlib import Path
import os
import re
import shutil
import subprocess
import sys
import json

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'docs/alpha/latex'
OUTPUT = ROOT / 'artifacts/neurips'


def markdown_copy(macros):
    """Keep a readable companion; the LaTeX remains the layout authority."""
    text = (SOURCE / 'Assignment-4-Report.tex').read_text().split('\\begin{abstract}', 1)[1]
    text = '## Abstract\n\n' + text.replace('\\end{abstract}', '')
    plan = json.loads((ROOT / 'docs/alpha/production-plan.json').read_text())
    table = '| Week | Engineering | Assets | Integration / acceptance |\n| --- | --- | --- | --- |\n'
    table += '\n'.join('| ' + ' | '.join(row[key] for key in ['week', 'engineering', 'assets', 'integration']) + ' |' for row in plan['weeks'])
    text = re.sub(r'(?s)\\begin\{center\}.*?\\end\{center\}', lambda _: table, text)
    keys = re.findall(r'\\bibitem\{([^}]+)\}', text)
    for i, key in enumerate(keys, 1):
        text = text.replace('\\bibitem{' + key + '}', f'\n{i}. ')
    text = re.sub(r'~?\\cite\{([^}]+)\}', lambda m: ' [' + ', '.join(str(keys.index(key) + 1) for key in m.group(1).split(',')) + ']', text)
    text = re.sub(r'\\section\{([^}]+)\}', r'\n## \1\n', text)
    for command, marker in [('textbf', '**'), ('textit', '*'), ('texttt', '`')]:
        text = re.sub(r'\\' + command + r'\{([^}]+)\}', lambda m: marker + m.group(1) + marker, text)
    text = re.sub(r'\\url\{([^}]+)\}', lambda m: m.group(1), text)
    for key, value in macros.items():
        text = text.replace('\\' + key + '{}', value)
    text = re.sub(r'\\begin\{thebibliography\}\{\d+\}', '\n## References\n', text)
    for token in ['\\end{thebibliography}', '\\end{document}', '\\newpage', '\\clearpage', '\\raggedright']:
        text = text.replace(token, '')
    text = text.replace('\\[', '\n```math\n').replace('\\]', '\n```\n')
    text = text.replace('\\\\', '\n\n').replace('\\%', '%').replace('~', ' ')
    text = re.sub(r'(?<!-)--(?!-)', '–', text)
    text = re.sub(r'(?m)^(\d+)\.\s*\n', r'\1. ', text)
    text = re.sub(r'\n{3,}', '\n\n', text).strip()
    text = '\n'.join(line.rstrip() for line in text.splitlines())
    prefix = '# LuminaGarden: Growth, Wind, and Glow\n\nAssignment 4 Alpha and Production Plan\n\n**Kartik Patel — Student ID: khp76**  \n**Safa Akbar — Student ID: Sa2550**\n\nReading copy generated from the authoritative [LaTeX source](alpha/latex/Assignment-4-Report.tex). The PDF uses the official NeurIPS 2026 template: **two main pages plus one references page**. The detailed schedule below corresponds to the condensed PDF table.\n\n'
    prefix = '\n'.join(line.rstrip() for line in prefix.splitlines()) + '\n\n'
    (ROOT / 'docs/Assignment-4-Report.md').write_text(prefix + text + '\n')


def build():
    bench = json.loads((ROOT / 'docs/alpha/benchmark-results.json').read_text())
    rows = bench['results']
    macros = {
        'AlphaFps': '/'.join(f"{r['averageFps']:.1f}" for r in rows),
        'AlphaCalls': '/'.join(str(r['drawCalls']) for r in rows),
        'AlphaPninetyfive': '/'.join(f"{r['p95FrameMs']:.1f}" for r in rows),
        'AlphaChrome': re.search(r'Chrome/([0-9]+)', bench['userAgent']).group(1),
        'AlphaViewport': f"{bench['viewport']['width']} $\\times$ {bench['viewport']['height']}",
        'AlphaDpr': str(bench['pixelRatio']),
        'AlphaWind': f"{bench['windStrength'] * 100:.0f}",
        'AlphaDaylight': f"{bench['daylight'] * 100:.0f}",
        'AlphaBloom': f"{bench.get('bloomControl', .65):.2f}",
        'AlphaWorst': f"{max(1000 / r['minFps'] for r in rows):.1f}",
    }
    (SOURCE / 'measurements.tex').write_text('% Generated from the retained alpha benchmark evidence.\n' + ''.join('\\newcommand{\\' + key + '}{' + value + '}\n' for key, value in macros.items()))
    OUTPUT.mkdir(parents=True, exist_ok=True)
    tectonic = os.environ.get('LUMINA_TECTONIC') or shutil.which('tectonic')
    pdftex = shutil.which('pdflatex')
    filename = 'Assignment-4-Report.tex'
    if tectonic:
        subprocess.run([tectonic, '--keep-logs', '--outdir', str(OUTPUT), filename], cwd=SOURCE, check=True)
    elif pdftex:
        cmd = [pdftex, '-interaction=nonstopmode', '-halt-on-error', '-output-directory', str(OUTPUT), filename]
        for _ in range(2):
            subprocess.run(cmd, cwd=SOURCE, check=True)
    else:
        raise SystemExit('Install Tectonic or a LaTeX distribution, or upload docs/alpha/latex to Overleaf. LUMINA_TECTONIC can point to an existing compiler.')
    import fitz
    built = OUTPUT / 'Assignment-4-Report.pdf'
    with fitz.open(built) as pdf:
        if len(pdf) != 3 or 'References' not in pdf[2].get_text():
            raise RuntimeError(f'Expected 2 main pages + 1 reference page; got {len(pdf)} pages. Shorten the source without changing the template geometry.')
        main = '\n'.join(p.get_text() for p in pdf[:2])
        for required in ['Kartik Patel', 'Safa Akbar', 'khp76', 'Sa2550', 'Abstract', 'Related work', 'Proposed method', 'Weekly development plan', 'Release notes']:
            if required not in main:
                raise RuntimeError(f'Missing required report content: {required}')
        for p in pdf:
            if abs(p.rect.width - 612) > 1 or abs(p.rect.height - 792) > 1:
                raise RuntimeError('NeurIPS letter-paper size check failed.')
    shutil.copyfile(built, ROOT / 'docs/Assignment-4-Report.pdf')
    markdown_copy(macros)
    print('Created docs/Assignment-4-Report.pdf: 2 main pages + 1 references page, official NeurIPS 2026 style.')


if __name__ == '__main__':
    build()
