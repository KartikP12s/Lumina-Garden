# Assignment 6 — LuminaGarden feature complete

Kartik Patel (**khp76**) | Safa Akbar (**Sa2550**) | Release prepared November 22, 2026

**FEATURE COMPLETE / PEER STUDY RECORDED**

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
| Nov 23–29 | Record five peer interviews and reproduce reported UI and performance issues. | Check existing silhouettes, labels, contrast, bloom, and shadows from observed feedback. | Summarize the interviews and confirm Assignment 7 priorities. |
| Nov 30–Dec 6 | Implement prioritized playtest bug fixes and optimizations; retest exact triggers and resource cleanup. | Polish existing materials, UI spacing, text, and shadow/bloom settings. | Validate release candidate on available devices; rerun affected regressions and update documentation. |
| Dec 7–13 / BUFFER | Bug fixes and regression verification only. No new features or major architecture changes. | Polish existing assets/UI and final documentation/screenshots only. | Verify hosted/source links, finish final report/demo, rehearse, and prepare tentative Dec 14 submission. |

Kartik: geometry, shaders, profiling/fixes. Safa: usability, asset/UI polish, study notes/docs. Both: peer sessions, triage, regression checks.

## User-study methodology

The playtest protocol calls for a premise-only introduction, think-aloud play, silent notes, minimal help when stuck, and eight standard interview questions. Findings use the supplied interview answers. Session dates, timed observations, and assistance were unrecorded for some or all sessions.

## Subject feedback

Classmate interviews recorded: 5/5 required. Mean controls 6/10 (n=5), shape diversity 7.4/10 (n=5), and immersion 8/10 (n=5).

- **P01**. Controls 6, diversity 7, immersion 8. Unclear first planting step. Leaf overlap and glow obscured shape.
- **P02**. Controls 4, diversity 5, immersion 7. Finish was hard to find. Jagged ground shadows and lag at 4–5 plants.
- **P03**. Controls 6, diversity 8, immersion 8. Lantern mode was unclear. Bright petals, jagged shadows, and stutter at 5 plants.
- **P04**. Controls 6, diversity 8, immersion 8. Lantern and drawer caused friction. Close shadows aliased and movement stuttered.
- **P05**. Controls 8, diversity 9, immersion 9. Slider effects were unclear. Flagged possible overlap. Lag untested.

Full answers are in [the anonymized response sheet](feature-complete/playtest-responses.csv).

## Assignment 7 action items

- Make the existing Plant a seed action clearer on the empty garden screen. Evidence: P01 — The first planting hint was unclear and the participant clicked around before understanding it. Acceptance: Ask a new tester to plant a first seed with no control explanation. Record whether they find either planting path unaided.
- Clarify Move lantern and add short tooltips to customization sliders. Evidence: P02, P03, P04, P05 — Participants missed the lantern control or tried sliders first. Persistent hints and the drawer covered parts of the garden. P05 could not tell what several customization sliders would change. Acceptance: Ask a new tester to move the lantern and explain what the lighting and wind sliders do using their tooltips.
- Explain the growth requirement and emphasize Finish garden once enabled. Evidence: P02, P03 — Participants were unsure when the garden was done. One waited without noticing Finish garden. Acceptance: Grow a one-plant garden, verify Finish unlocks at maturity, and check that a new tester can find and use it unaided.
- Tune bloom to preserve petals and soften jagged near-lantern shadows. Evidence: P01, P02, P03, P04 — Three participants reported saturated glow that hid flower detail. Three reported jagged shadows. Two reported overlapping foliage. Acceptance: Compare matched before/after dusk screenshots with bloom on and a close lantern. Check petal readability, ground shadow edges, and frame cost.
- Profile rapid lantern movement at five plants and reduce redundant updates. Evidence: P02, P03, P04 — Three laptop Chrome users reported stutter while moving the light with four or five plants. Acceptance: Repeat the same lantern movement on the same Chrome laptop before and after the fix. Compare p95 and worst frame intervals and verify shadow and lean synchronization.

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

## Submission links

Playable build: https://lumina-garden-zeta.vercel.app/

Hosted feature-complete build verified through within-family variation, immersive controls, and the complete garden loop.

Public source/README: https://github.com/KartikP12s/Lumina-Garden

[Playtest questions and protocol](feature-complete/PLAYTEST-PROTOCOL.md) | [Printable kit](Assignment-6-Playtest-Kit.pdf) | [Readiness](feature-complete/study-summary.json)

The PDF is two pages total.
