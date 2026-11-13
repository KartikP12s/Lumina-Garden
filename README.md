# LuminaGarden Beta

An interactive bioluminescent garden by **Kartik Patel and Safa Akbar**,
now expanded for **Assignment 5 (Beta Build & Advanced Feature Integration)**. Click the ground to plant a seed and watch procedural stems,
branches, leaves, and petals grow in sequence. Each plant has an emissive
material and a colored point light; bloom adds the halo.

![Running LuminaGarden beta](docs/beta/evidence/beta-night.png)

The beta retains the complete **Start → Grow & Shape → Finish → Restart** loop
and connects **three plant families, wind, a movable lantern, light-response
animation, day/night, and matching soft shadows** in the same garden. Start Garden opens an
empty garden. Plant **one to five plants**, wait for all to mature, then
finish to see the summary. Grow Another Garden resets the scene and defaults.

**Playable:** https://lumina-garden-zeta.vercel.app/

The original Assignment 3 slice is retained: seeded variation, nine-second
staged growth, leaf emission GLSL, one colored point light per plant, and
bloom. Assignment 3 reports and benchmark data remain historical artifacts.

## Run locally

Requires **Node.js 22.12 or newer**, npm, and a modern desktop browser with
WebGL2 and hardware acceleration. No API key or backend is needed.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite, normally `http://127.0.0.1:5173`.

To run the compiled production build:

```sh
npm run build
npm run preview
```

Open the printed URL, normally `http://127.0.0.1:4173`. Use an HTTP server;
opening `dist/index.html` directly with `file://` will not work.

## Controls

- Choose **Crystal Bloom**, **Spiral Vine**, or **Glowing Tree** before planting.
  The seed plus family reproduces the blueprint; changing families affects
  new seeds and does not replace existing plants.
- Use **Move lantern** above the viewport, then click the soil to move its light.
  This mode never plants seeds. Switch to **Plant seeds**, or use Plant a seed/P,
  to plant again. Lantern placement is bounded to the garden.
- **Follow the light** in the scrolling sidebar has position sliders,
  **Light response**, **Lantern**, and **Soft shadows**. Light response blends
  with wind for both growing and mature plants; turn response down to compare.
  The same deformation is used for the shadow pass and colored-light anchors.

- Use **Start Garden** to begin. **Menu → Return to your garden** pauses and
  resumes the growth/wind clock. **Finish garden** becomes available once
  at least one plant is present and all planted seeds have matured.
- **Grow another garden** clears plants/lights and restores the seed,
  wind, daylight, bloom, and camera defaults.
- **Wind strength** controls a shared shader bend with seed-derived phase.
  **Time of day** changes background, fog, lighting, and glow readability.

- Click an open spot on the soil, or press **Plant a seed**. With the viewport
  focused, **P** also plants at the next available demo position.
- Enter a number or word in **Seed**. Reusing a seed reproduces the geometry;
  numeric seeds advance automatically after planting.
- Drag to orbit, scroll to zoom, and use **View** to restore the camera.
- **Bloom** toggles post-processing. **Plant lights** toggles ground
  illumination. Emissive surfaces remain visible when either is disabled.
- Select a plant card to inspect its seed hash, height, branch/leaf count,
  and current growth stage.
- **Clear garden** is a testing convenience. The five-plant cap applies to
  manual placement, button placement, the guided demo, and the benchmark.

## What is implemented

| Assignment 2 MVP requirement | Implementation |
| --- | --- |
| Click ground to plant one seed | Camera raycast onto the soil; drag detection prevents accidental planting |
| Varied procedural geometry | Seeded PRNG; bounded height, golden-angle branches, alternating leaf placement, color variation |
| Sprout → stem → branches → leaves | Nine-second reveal with base-anchored segment extension and independently scheduled organs |
| Emissive/glow materials | Custom GLSL leaf emission gradient, emissive stems/petals/flower centers |
| One colored point light per plant | Up to five independently colored Three.js point lights |
| Basic bloom in real time | EffectComposer → RenderPass → UnrealBloomPass → OutputPass |

The beta integrates wind, day/night, the session loop, movable-light response,
three families, and one shared soft-shadow spotlight. Wind/light response is
a stylized geometric deformation, not botanical physics. The original alpha
remains documented separately.

`simplex-noise`, `lil-gui`, and GSAP were proposed dependencies, not core MVP
features. This build uses a small seeded PRNG, HTML controls, and a shared
growth clock instead. These choices make geometry and reveal timing easy
to inspect. Three.js, TypeScript, WebGL2, and bloom match the selected stack.

## Core code

- [`src/generator.ts`](src/generator.ts): pure rules, seed hashing, constrained
  plant blueprints, reveal timing, and five benchmark positions.
- [`src/plant.ts`](src/plant.ts): instanced geometry, growth transforms, the
  GLSL emission/light-response gradients, matching shadow-depth materials, and
  a point light for each plant.
- [`src/main.ts`](src/main.ts): session UI, renderer, raycasting, environment,
  camera, lantern/input modes, inspection, benchmark, and guided demo.
- [`src/environment.ts`](src/environment.ts): bounded wind/light-response
  fields, lantern placement, and day/night parameters.
- [`src/session.ts`](src/session.ts): guarded completion rule.
- [`public/textures/PROVENANCE.md`](public/textures/PROVENANCE.md): offline AI
  asset, generation prompt, and differences from the proposed asset tools.

The soil texture was created with OpenAI image generation and is bundled in
the build. The original Stable Diffusion/Midjourney mockups were not provided.
Plants, background, and stones are generated in code. No runtime AI call is
required by the MVP; the optional LLM naming stretch goal is deferred.

## Performance and stress test

Open **Performance lab**, select **Mixed families** or **Glowing Tree stress**,
then **Run stress test**. It measures **1, 3, and 5 plants**
with bloom control at 0.65, one point light per plant, and the selected
lantern/response/shadow settings. Each level
gets ten seconds for growth/shader warm-up, then eight seconds of real
`requestAnimationFrame` intervals. It records species, wind/daylight, lantern/shadow settings, and effective
bloom strength, and exports average FPS, p95 frame time,
the slowest frame's equivalent FPS, draw calls, triangles, browser, GPU,
viewport, and pixel ratio. Keep the browser tab visible; hiding it cancels
the test. The lab replaces the current garden.

The original spec targets 60 FPS at 15–20 plants. The requested five-plant
limit means this prototype **does not validate that original workload**.
Measurements from the beta production preview are in
[`docs/beta/benchmark-mixed.json`](docs/beta/benchmark-mixed.json) and
[`docs/beta/benchmark-tree.json`](docs/beta/benchmark-tree.json). They describe
one browser/GPU/viewport, not a universal 60 FPS guarantee. Pixel ratio is
capped at 1.5, repeated organs are instanced, and mature plants stop uploading
growth matrices. Multiple point lights and bloom still have a cost.

## Checks

```sh
npm test
npm run build
npm run test:browser
```

The browser checks require a locally installed **Google Chrome**. Ten
unit tests and nine browser tests cover deterministic geometry across 300
seeds, wind/light-response bounds, lantern placement, family variation, environment
clamps, session completion, real click
planting, growth, seed replay, five-plant limits, dragging, pause/resume,
restart/resource bounds, environment controls, cancellation, and WebGL2 failure.

## Assignment 5 deliverables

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

To recapture beta evidence, run `npm run build`, then `npm run preview`,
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
is approximately 2 minutes 45 seconds. The script now captures the current
beta, saves `artifacts/LuminaGarden-Beta-Demo.webm`, and writes new measurements
under `docs/beta/`, preserving the alpha and Assignment 3 benchmarks. To use an already running server, set
`LUMINA_URL` to its URL before running the script.

## Deploy to Vercel

The project is hosted on Vercel. `vercel.json` declares Vite, `npm run build`,
and the `dist` output directory. For a Vercel project connected to this GitHub
repository, pushes to its configured production branch trigger deployment.
The GitHub Actions workflow runs unit tests and a production build; hosting
is handled by Vercel.

After deployment, check the full completion/restart loop, all three families,
lantern click mode and response during growth, shadows, wind, and day/night.
The HTML version marker is `0.3.0-beta`. See
[beta deployment status](docs/beta/deployment.json).

## Technical references

- [Three.js InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)
- [Three.js UnrealBloomPass](https://threejs.org/docs/pages/UnrealBloomPass.html)
- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- [Vercel GitHub deployment](https://vercel.com/docs/git/vercel-for-github)
