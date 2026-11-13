# NeurIPS report source

`Assignment-4-Report.tex` is the authoritative, editable report source.
It uses the **unchanged official NeurIPS 2026 style**, in named-author
`preprint` mode so the course-required author names and IDs are visible.
The PDF contains **two main pages followed by one references page**.

- Authors: Kartik Patel (`khp76`) and Safa Akbar (`Sa2550`).
- `schedule.tex`: condensed weekly table used in the PDF. Keep its dates/tasks
  consistent with the detailed plan in `../production-plan.json` when editing.
- `measurements.tex`: generated from `../benchmark-results.json` by the builder.
- `neurips_2026.sty`: official style, kept verbatim with its original header.

## Compile

Install Tectonic or a LaTeX distribution with `pdflatex`, plus the Python
packages in `scripts/requirements-docs.txt`. From the repository root:

```sh
.venv/bin/python scripts/build-neurips-report.py
```

If Tectonic is outside PATH, set `LUMINA_TECTONIC` to its absolute path.
Intermediate compiler files go into ignored `artifacts/neurips/`. The builder
copies a validated PDF to `docs/Assignment-4-Report.pdf`; it rejects reports
that do not have exactly two main pages followed by references.

Alternatively, upload all files in this folder to Overleaf, select
`Assignment-4-Report.tex` as the main file, and compile with pdfLaTeX or XeLaTeX.
The template's margins, body font size, and spacing have not been overridden.

## Template provenance

- Official conference page: https://neurips.cc/Conferences/2026/CallForPapers
- Official author-kit archive:
  https://media.neurips.cc/Conferences/NeurIPS2026/Formatting_Instructions_For_NeurIPS_2026.zip
- Retrieved October 31, 2026.
- Unmodified `neurips_2026.sty` SHA-256: `c3fc2894e83d2517ca18b66741d6c595986d97957dc08ec08bb2125a7ec4555a`.

The class assignment's two-content-page limit and named-author requirements
are used in place of the conference's submission-specific page/anonymity rules.
References are primary sources for background techniques and implementation;
the report does not claim a novel botanical or rendering algorithm.
