# Assignment 6 report source

`Assignment-6-Report.tex` is the editable layout source. The build produces
**two pages total** for the report and a separate two-page printable playtest
kit. The report uses the unchanged official NeurIPS 2026 style in named-author
preprint mode, as used by earlier project reports. Its contents follow the
Assignment 6 release-notes/schedule/study brief.

`neurips_2026.sty` is copied verbatim from `docs/beta/latex/`. SHA-256:
`c3fc2894e83d2517ca18b66741d6c595986d97957dc08ec08bb2125a7ec4555a`.
Original template provenance is retained in `docs/alpha/latex/README.md`.
No template margins, body font sizes, or spacing rules are overridden.

`evidence.tex` is generated from the actual benchmark, validation, deployment,
production-plan, response CSV, and action-register data. Do not replace missing
peer feedback with example data. The PDF reports the number of completed interviews until at least
five eligible completed sessions, 3–5 evidence-linked fixes, and a matching
verified deployment have been recorded.

From the repository root, with a Python virtual environment containing
`scripts/requirements-docs.txt` and Tectonic or pdflatex available:

```sh
.venv/bin/python scripts/build-feature-complete-report.py
```

Set `LUMINA_TECTONIC` if the compiler is outside PATH. Intermediate files go
into ignored `artifacts/feature-complete-report/`. To enforce all final gates:

```sh
.venv/bin/python scripts/build-feature-complete-report.py --final
```

The builder rejects missing required interview answers, invalid ratings, action references
to ineligible/incomplete participants, and PDFs longer than two pages. Long
comments and actions are condensed for the PDF; full wording remains in the
CSV/action register and Markdown reading copy. The five-subject/five-action
layout was checked using explicitly synthetic fixtures in temporary storage;
those fixtures are not actual study records and are not included in this repo.

For Overleaf, upload this folder and choose `Assignment-6-Report.tex` as main.
First regenerate `evidence.tex` locally after changing the actual source data.
