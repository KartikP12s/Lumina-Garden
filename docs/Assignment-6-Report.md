# Assignment 6 — LuminaGarden feature complete

Kartik Patel (**khp76**) | Safa Akbar (**Sa2550**) | Release prepared November 22, 2026

**DRAFT / PEER STUDY AND FINALIZATION PENDING**

This Assignment 6 release is the feature-freeze baseline. No new gameplay, rendering pipeline, AI integration, major architecture, or UI feature is scheduled after it. Remaining work is playtest-led bug fixing, optimization, documentation, and polish.

## Release notes since Assignment 5

- Addressed professor feedback on plant variety: each family now has three distinct structural forms, with continuous seeded variation in height, crown width, trunk curvature/lean, branch density/arrangement, leaf proportions, and flower size/count. Crystal Bloom: Spire/Rosette/Fan; Spiral Vine: Corkscrew/Arch/Cascade; Glowing Tree: Canopy/Column/Windswept.
- Addressed professor feedback on immersion: the 3D garden fills the screen. A compact planting/lantern dock and small status/header replace the permanent dashboard. Breeze, daylight, seed replay, lighting, plant inspection, and diagnostics are in a closable Garden tools drawer.
- Final onboarding explains the creative objective, five-plant limit, nine-second growth, lantern interaction, and completion rule. Mode-specific hints, a keyboard-closeable drawer, readable controls, and compact-screen layout are integrated.
- Retained the complete menu → active garden → mature-garden summary → restart loop, seeded replay, instanced organs, emission/bloom, point lights, wind/day-night, lantern response, and matching shadows. The five-plant cap applies to every input/demo/benchmark path.

All retained feature mechanics are integrated. The existing offline AI soil texture, generated plant/stone geometry, lantern marker, final UI, and documented provenance are bundled. No audio or runtime AI is required by this retained scope. Optional leaf-detail motion from the beta plan is cut at the freeze; the previously deferred LLM naming, persistence, and 15–20-plant expansion remain out of scope. Generator v2 changes beta seed geometry; seed + family replay is deterministic within this version.

## Weekly schedule

Target: December 14, 2026 (tentative, per team).

| Week | Engineering | Assets | Integration |
| --- | --- | --- | --- |
| Nov 23–29 | Conduct five outside-group classmate sessions; reproduce observed failures and profile affected interactions. Fix existing behavior only. | Check existing silhouettes, labels, contrast, bloom, and shadows from observed feedback. | Record methodology/results and select 3–5 evidence-backed Assignment 7 fixes. No new features. |
| Nov 30–Dec 6 | Implement prioritized playtest bug fixes and optimizations; retest exact triggers and resource cleanup. | Polish existing materials, UI spacing, text, and shadow/bloom settings. | Validate release candidate on available devices; rerun affected regressions and update documentation. |
| Dec 7–13 / BUFFER | Bug fixes and regression verification only. No new features or major architecture changes. | Polish existing assets/UI and final documentation/screenshots only. | Verify hosted/source links, finish final report/demo, rehearse, and prepare tentative Dec 14 submission. |

Kartik: geometry, shaders, profiling/fixes. Safa: usability, asset/UI polish, study notes/docs. Both: peer sessions, triage, regression checks.

## User-study methodology

Recruit at least five classmates outside the group. Give only the project premise; the start menu explains controls. Observe think-aloud exploration without guidance, log timestamped actions/glitches/lag and any stuck-only assistance, then ask the same eight interview questions. Record anonymous codes, device/browser, first-seed time, unaided tasks, ratings, and exact comments. Use the same frozen build for every subject.

## Subject feedback

No peer sessions have been recorded (0/5). Subject feedback and observed usability problems are pending. Automated QA is separate engineering evidence; it is not a user-study result.


## Assignment 7 action items

Pending actual peer feedback. Record 3–5 specific evidence-linked fixes in `feature-complete/playtest-action-items.json`; do not invent findings.

## Stability and performance

12 unit and 12 Chrome browser tests passed. No browser/shader errors were observed during captured QA. Coverage includes silhouettes/bounds, the full loop, keyboard/drawer behavior, compact layout, lighting, resets, cancellation, and the five-plant cap.

| Workload | Plants | Avg FPS | p95 ms |
| --- | --- | --- | --- |
| Mixed | 1 | 60.0 | 16.8 |
| Mixed | 3 | 60.0 | 16.8 |
| Mixed | 5 | 60.0 | 16.7 |
| Tree | 1 | 60.0 | 16.7 |
| Tree | 3 | 60.0 | 16.8 |
| Tree | 5 | 60.0 | 16.8 |

Mixed/tree 1/3/5-plant averages: 60.0 FPS; maximum p95: 16.8ms. Captured November 22, 2026 (America/New_York): Apple M2, Chrome 157, 1440 x 1000, DPR 1. Wind 70%, response 65%, bloom 0.65; lantern/shadows on. Each level: 10s growth/warm-up + 8s frame samples. One device/browser; 60Hz hides GPU headroom. Five plants does not validate the original 15–20-plant goal.

## Known issues

- Broad crowns and neighboring leaves can intersect; no foliage collision is implemented. Wind/light bending is stylized and does not preserve segment lengths.
- Finite 1024px shadows may alias fine edges; bright emissive regions can lose detail under bloom. These are visual-polish targets, not new rendering features.
- Gardens are session-only. Desktop WebGL2/hardware acceleration is required. Small-screen layout is checked, but universal mobile support is not claimed.
- The five-plant limit does not validate the original 15–20-plant workload. Current measurements cover the recorded GPU/browser/viewport only. Classmate feedback and cross-device observations are pending.

## Links and finalization

Playable build: https://lumina-garden-zeta.vercel.app/

Hosted feature-complete build verified through within-family variation, immersive controls, and the complete garden loop.

Public source/README: https://github.com/KartikP12s/Lumina-Garden

[Playtest questions and protocol](feature-complete/PLAYTEST-PROTOCOL.md) | [Printable kit](Assignment-6-Playtest-Kit.pdf) | [Readiness](feature-complete/study-summary.json)

The PDF is two pages total. After entering five actual eligible sessions and 3–5 evidence-linked fixes, run the builder with `--final`. Current outstanding items:

- Only 0/5 completed eligible classmate sessions recorded.
- Record 3–5 specific Assignment 7 actions linked to actual subject evidence.
