# Assignment 5 report source

`Assignment-5-Report.tex` is the editable layout source. The report uses the
same unchanged official NeurIPS 2026 style as Assignment 4, in named-author
`preprint` mode. Assignment 5's stricter limit is **two PDF pages total**,
including the schedule, release notes, and links.

- `schedule.tex`: condensed weekly plan; keep it consistent with
  `../production-plan.json` when editing.
- `measurements.tex`: generated from the retained benchmark, validation, and
  deployment JSON by `scripts/build-beta-report.py`.
- `neurips_2026.sty`: verbatim copy of the existing official template in
  `docs/alpha/latex/`. SHA-256:
  `c3fc2894e83d2517ca18b66741d6c595986d97957dc08ec08bb2125a7ec4555a`.
  Original author-kit URL and retrieval details are in that folder's README.

Install Tectonic or `pdflatex`, and the Python packages from
`scripts/requirements-docs.txt`. From the repository root:

```sh
.venv/bin/python scripts/build-beta-report.py
```

Set `LUMINA_TECTONIC` if the compiler is outside PATH. Intermediate files go
to ignored `artifacts/beta-report/`. The builder validates required sections
and the two-page limit before copying the PDF to `docs/Assignment-5-Report.pdf`.
It also regenerates the expanded Markdown reading copy from the source data.

Alternatively, upload this folder to Overleaf and select
`Assignment-5-Report.tex` as the main file. The template margins, body font
size, and spacing have not been overridden.
