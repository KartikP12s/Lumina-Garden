# LuminaGarden

A small, glowing garden by **Kartik Patel (khp76)** and **Safa Akbar (Sa2550)**.
Choose a family, plant up to **five seeds**, and watch stems, branches, leaves,
and flowers emerge over nine seconds. Move the lantern and shape the breeze
and light, then finish your garden when every plant has matured.

**Playable:** https://lumina-garden-zeta.vercel.app/ · **Final release:** `1.0.0` / generator v2.

[Assignment 7 post-mortem](docs/Assignment-7-Report.pdf) ·
[Final demo and release](https://github.com/KartikP12s/Lumina-Garden/releases/tag/v1.0.0) ·
[Submission links](docs/SUBMISSION.md) · [Release evidence](docs/final/README.md)

![Final garden with five seeded trees](docs/final/evidence/final-five-trees.png)

## Final buffer changes

- Clarified the first planting step, lantern mode, and readiness to finish.
- Added hover and focus descriptions to the existing customization sliders.
- Reduced petal glare and softened the lantern shadow edges.
- Batched rapid slider inputs at frame boundaries and reduced repeated UI
  and transform work. Five mature trees stayed near 60 FPS in the matched
  Apple M2 test. [Timing and limitations](docs/final/README.md).

## Feature-complete milestone changes since beta

- **More diversity within every family:** Crystal Bloom has Spire, Rosette,
  and Fan forms; Spiral Vine has Corkscrew, Arch, and Cascade forms; Glowing
  Tree has Canopy, Column, and Windswept forms. Each seed also varies crown
  width, trunk lean/curvature, height, branch arrangement/density, leaf
  proportions, and flowers. Same seed plus family replays the same blueprint
  **within generator v2**; beta geometry changes with this generator update.
- **A quieter, immersive interface:** the garden fills the window. A small
  planting/lantern dock stays in the scene; detailed settings, seed replay,
  inspection, and diagnostics live in a closable **Garden tools** drawer.
- **Complete onboarding and loop:** Start → grow and shape → mature-garden
  summary → restart. The menu explains the goal and controls; restart clears
  resources and restores defaults. Five plants remains the hard cap.

The shared wind/light-response field, matching normals/shadow-depth materials,
colored point lights, day/night, emission shader, and bloom remain integrated.
[Release notes](docs/feature-complete/release-notes.json) and the
[scope matrix](docs/feature-complete/SCOPE-MATRIX.md) record the retained features,
previously deferred extras, and final cuts. The final buffer was limited to bug fixes, optimization, documentation, and polish.

## Run locally

Requires **Node.js 22.12+**, npm, and a desktop browser with **WebGL2 and hardware
acceleration**. No API key or backend is required.

```sh
npm ci
npm run dev
```

Open the URL Vite prints, normally `http://127.0.0.1:5173`.
For the compiled build:

```sh
npm run build
npm run preview
```

Open the printed URL, normally `http://127.0.0.1:4173`. Use an HTTP server;
opening `dist/index.html` directly with `file://` does not work.

## Controls

- Choose **Crystal Bloom**, **Spiral Vine**, or **Glowing Tree** in the bottom
  dock. Click open soil or **Plant a seed**. With the garden focused, **P**
  also plants. New seeds advance automatically; a garden holds at most five.
- Switch to **Move lantern**, then click the soil. This moves the light without
  planting. Plants gently lean toward it while their shadows follow. Switch
  back to **Plant seeds** to place more.
- Drag to orbit, scroll to zoom, or use **Reset view**.
- **Garden tools** holds breeze, time of day, seed replay/clear, lantern position
  and response, shadows, glow, plant inspection, and the optional performance
  lab. Close it with **×**, **Garden tools**, or **Escape**.
- Let all plants mature, then choose **Finish garden** for the summary.
  **Grow another garden** starts fresh. **Menu** pauses the session and lets
  you resume; the **Guide** explains controls at any time.

## Assignment 6 deliverables and peer playtesting

- [Two-page report](docs/Assignment-6-Report.pdf) and
  [expanded reading copy](docs/Assignment-6-Report.md): release notes, final
  integrations, freeze/schedule, links, known issues, validation, and study status.
- [Printable two-page playtest kit](docs/Assignment-6-Playtest-Kit.pdf): standard
  questions plus introduction/observer worksheet. Print one copy per subject.
- [Eight feedback questions](docs/feature-complete/FEEDBACK-QUESTIONS.md),
  [testing protocol](docs/feature-complete/PLAYTEST-PROTOCOL.md),
  [peer interview responses](docs/feature-complete/playtest-responses.csv),
  [observation log](docs/feature-complete/playtest-observations.csv), and
  [Assignment 7 action register](docs/feature-complete/playtest-action-items.json).
- [Requirement checklist](docs/feature-complete/CHECKLIST.md),
  [weekly plan](docs/feature-complete/production-plan.json),
  [study readiness](docs/feature-complete/study-summary.json), and
  [deployment verification](docs/feature-complete/deployment.json).

**Five peer interviews are recorded.** Their feedback covers planting,
finishing, lantern and slider controls, glare, shadows, and stutter with four
or five plants. The report uses anonymous participant codes and includes five
proposed Assignment 7 fixes.

Install the Python packages in `scripts/requirements-docs.txt` into a virtual
environment, plus Tectonic or pdflatex. Rebuild the report/kit:

```sh
.venv/bin/python scripts/build-feature-complete-report.py
```

Set `LUMINA_TECTONIC` if the compiler is outside PATH. After filling actual study
data and the action register, enforce all submission gates:

```sh
.venv/bin/python scripts/build-feature-complete-report.py --final
```

The builder validates eligible sessions/ratings/action evidence and rejects
reports longer than two pages total. The editable report source is in
`docs/feature-complete/latex/`. The final buffer remains December 7–13,
exclusively fixes, docs, and polish; the tentative final date is December 14.

## Validation and performance

```sh
npm test
npm run build
npm run test:browser
```

**12 unit tests and 13 Chrome browser tests** cover deterministic/finitely
bounded geometry, substantial within-family silhouette variation, wind/light
bounds, lantern placement, full-screen and compact layout, drawer/keyboard
controls, the complete loop, real ground clicks, cap enforcement, shader
compilation, input guards, pause/resume, restart/resource bounds, cancellation,
and WebGL2 failure. Browser tests use an installed Google Chrome.

In **Garden tools → Performance lab**, choose Mixed families or Glowing Tree
stress. The diagnostic replaces the garden with **1, 3, then 5 plants**, warming
up/growing for 10 seconds and measuring 8 seconds of actual animation-frame
intervals per level. Keep the tab visible. Exports record generator/build
version, family workload, wind/light/shadow settings, browser/GPU, canvas size,
DPR, FPS/frame times, draw calls, and triangles. The five-plant cap also applies
here and in the guided demo.

Real results for the full-screen build are retained in
[the mixed workload](docs/feature-complete/benchmark-mixed.json) and
[the tree workload](docs/feature-complete/benchmark-tree.json): approximately
60 FPS in the captured Apple M2 / Chrome 157 / 1440 × 1000 / DPR 1 run.
This does not establish the original 15–20-plant target, spare GPU headroom,
or performance on other devices. Foliage overlap, finite shadow resolution,
bright glow, session-only storage, and device coverage remain documented limits.

To recapture current evidence, run `npm run build`, `npm run preview`, then
`npm run capture:feature-complete` in another terminal. It captures actual
screenshots and two real stress tests in about three minutes. Historical
Assignment 3/alpha/beta measurements are preserved separately.

## Core code and assets

- [`src/generator.ts`](src/generator.ts): versioned pure seeded morphology,
  three forms per family, reveal timings, and capped benchmark positions.
- [`src/plant.ts`](src/plant.ts): instanced organs, emission GLSL, growth,
  shared wind/light bending, matching normals/shadow-depth passes, and lights.
- [`src/main.ts`](src/main.ts): guarded session/input loop, scene/environment,
  lantern, inspection, diagnostics, camera, and rendering.
- [`src/interface.ts`](src/interface.ts) and [`src/style.css`](src/style.css):
  full-screen scene, compact dock, tools drawer, onboarding, and summary UI.
- [`src/environment.ts`](src/environment.ts): bounded wind, light response,
  lantern placement, and day/night parameters.
- [`src/session.ts`](src/session.ts): completion guard.
- [`public/textures/PROVENANCE.md`](public/textures/PROVENANCE.md): bundled offline
  AI soil texture and actual tool/prompt provenance. Geometry is generated in
  code. No runtime AI call or audio is required by the retained scope.

## Assignment 5 historical deliverables

- [Two-page beta report](docs/Assignment-5-Report.pdf): **at most two pages
  total**, including the source and live links. It includes the TA's brief
  first-pillar review, exact secondary-pillar integration, new features since
  alpha, known issues, measured performance, and updated weekly schedule.
- [Expanded report / release notes](docs/Assignment-5-Report.md).
- [Requirement checklist](docs/beta/CHECKLIST.md) maps every assignment item
  to its implementation and evidence.
- [Beta release data](docs/beta/release-notes.json),
  [production plan](docs/beta/production-plan.json),
  [deployment status](docs/beta/deployment.json), and
  [validation evidence](docs/beta/validation.json).
- [Screenshots](docs/beta/evidence) compare lantern positions, shadows, and
  day/night. Alpha measurements and Assignment 4 artifacts are retained.
- Full group identifiers: **Kartik Patel (khp76)** and **Safa Akbar (Sa2550)**.

To reproduce the original beta captures, use commit `95baeaa` in a separate checkout. There, run `npm run build`, then `npm run preview`,
and in another terminal run `npm run capture:beta`. Chrome is required;
allow about 2–3 minutes for both workloads and screenshots. The script captures
actual browser output and actual frame intervals, with no fabricated FPS values.

To rebuild the beta PDF, use a Python virtual environment with
`scripts/requirements-docs.txt` and Tectonic or pdflatex installed:

```sh
.venv/bin/python scripts/build-beta-report.py
```

`LUMINA_TECTONIC` can point to a compiler outside PATH. The source under
`docs/beta/latex/` can also be compiled in Overleaf. The builder checks that
all required report sections are present and the PDF has exactly two pages.
The live/source links are in [submission notes](docs/SUBMISSION.md).

## Assignment 4 historical deliverables

- [NeurIPS-format report](docs/Assignment-4-Report.pdf): two main pages plus
  a separate references page. Includes both full names and student IDs, an
  abstract, related work, proposed method, dated weekly schedule, buffer week,
  release notes, known issues, and playable/source links.
- [Four-slide PowerPoint](docs/LuminaGarden-Assignment-4-Presentation.pptx)
  and [matching slide PDF](docs/LuminaGarden-Assignment-4-Presentation.pdf).
- [Speaker notes](docs/Assignment-4-Presentation-Notes.md): Kartik/Safa split,
  target 4:30, with two technical challenges and actual alpha measurements.
- [Editable production plan](docs/alpha/production-plan.json) and
  [release notes](docs/alpha/release-notes.json). The final submission date
  is tentatively December 14; the final buffer is December 7–13.
- [Alpha evidence](docs/alpha/evidence) and
  [benchmark](docs/alpha/benchmark-results.json).

To regenerate these documents (Python 3.12 recommended), install **Tectonic**
or a LaTeX distribution with `pdflatex` in addition to the Python packages.
The report uses the unchanged official NeurIPS 2026 style in named-author
preprint mode. Its editable source is
[`docs/alpha/latex/Assignment-4-Report.tex`](docs/alpha/latex/Assignment-4-Report.tex).
The folder can also be uploaded to Overleaf.

Regenerate the report and slides:

```sh
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements-docs.txt
.venv/bin/python scripts/create-alpha-deliverables.py
```

To recapture screenshots and benchmark evidence, first run `npm run build`
and `npm run preview`, then `node scripts/capture-alpha.mjs` in another
terminal. The capture script uses Chrome and the compiled app at port 4173.
Regenerate the documents after updating evidence or deployment status.
For just the report, use `.venv/bin/python scripts/build-neurips-report.py`
(or `npm run report:alpha:pdf` with the Python requirements available).
Set `LUMINA_TECTONIC` if the compiler is outside PATH. The builder refreshes
measurement macros from the retained alpha benchmark and checks for exactly
two main pages followed by references. See the LaTeX folder README for
template provenance and compilation details.

## Assignment 3 historical artifacts

- Report: [`docs/Assignment-3-Report.pdf`](docs/Assignment-3-Report.pdf), with
  editable source in [`docs/Assignment-3-Report.md`](docs/Assignment-3-Report.md).
  Regenerate using `npm run report` (Python 3, standard library only).
- Demo: `artifacts/LuminaGarden-Assignment3-Demo.webm`, recorded from the
  running production build with a real ground click, staged growth,
  explanatory text overlays, rendering comparisons, and the live stress
  test. Videos are ignored by Git to avoid committing large recordings.
- Demo walkthrough and upload steps: [`docs/DEMO.md`](docs/DEMO.md).
- Submission links/status: [`docs/SUBMISSION.md`](docs/SUBMISSION.md).
- Source remote: [KartikP12s/Lumina-Garden](https://github.com/KartikP12s/Lumina-Garden).

Record another demo after building:

```sh
npm run build
npm run record:demo
```

The script starts a local production preview, uses installed Chrome, captures
the actual page in real time, and saves new benchmark evidence. It does not
manufacture a 60 FPS result or speed up the footage. The complete recording
is approximately 2 minutes 45 seconds. The script captures the current
feature-complete build, saves `artifacts/LuminaGarden-Feature-Complete-Demo.webm`, and writes new measurements
under `docs/feature-complete/`, preserving the alpha and Assignment 3 benchmarks. To use an already running server, set
`LUMINA_URL` to its URL before running the script.

## Deploy to Vercel

The project is hosted on Vercel. `vercel.json` declares Vite, `npm run build`,
and the `dist` output directory. For a Vercel project connected to this GitHub
repository, pushes to its configured production branch trigger deployment.
The GitHub Actions workflow runs unit tests and a production build; hosting
is handled by Vercel.

After deployment, check the complete loop, within-family shape variation,
full-screen layout, tools drawer, lantern interaction, wind, and day/night.
The HTML version marker is `0.4.0-feature-complete`. See
[deployment verification](docs/feature-complete/deployment.json).

## Technical references

- [Three.js InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)
- [Three.js UnrealBloomPass](https://threejs.org/docs/pages/UnrealBloomPass.html)
- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- [Vercel GitHub deployment](https://vercel.com/docs/git/vercel-for-github)
