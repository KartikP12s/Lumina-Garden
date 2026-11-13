# Assignment 5 - LuminaGarden Beta

Kartik Patel (**khp76**) | Safa Akbar (**Sa2550**) | November 13, 2026

The PDF is at most two pages TOTAL, including links. Its authoritative layout source is [Assignment-5-Report.tex](beta/latex/Assignment-5-Report.tex). This expanded reading copy retains the detailed source data.

## Quick review: first pillar

First pillar: procedural generation. The alpha proved repeatable seeded plants with bounded structure/color and nine-second staged growth. The beta retains that pipeline and expands it to three structurally distinct families, with a hard maximum of five rendered plants.

## Secondary pillar integration

Second pillar: animation. A bounded, smoothed lantern-response coefficient composes with wind in one plant-space height field after instance placement. Growing and mature stems, leaves, petals, and flower centers use that same field; their normals, colored-light anchors, and shadow-depth geometry follow it. The existing start → active → finish → restart loop now carries family selection, lantern position/response, wind, time of day, and shadow settings through to the completion summary and resets all defaults on restart. Rendering reinforces the interaction with a movable warm spotlight, one matching shadow map, and day-aware emission/bloom.

## Beta release notes: new features since alpha

- Movable lantern with two position sliders or an explicit ground-click mode; plants gently lean toward it during and after growth. Response strength can be adjusted or disabled independently.
- Crystal Bloom, Spiral Vine, and Glowing Tree use distinct trunk/branch/leaf rules. Mixed-family gardens share the same growth, wind, light-response, and rendering pipeline; same seed plus family reproduces the blueprint.
- One 1024px soft-shadow spotlight uses custom depth materials with the same deformation as visible geometry. Lantern and shadows can be toggled for comparison.
- Coherent family palettes, a warm lantern marker, persistent controls beside the viewport, keyboard-focus-preserving plant cards, family-aware inspection, and completion summaries.
- Performance lab adds mixed-family and Glowing Tree stress workloads. Exports identify species, lantern/shadow settings, alpha/beta version, viewport, GPU/browser, frame times, and draw calls.

## Remaining weekly schedule

November 13–15: integrate and validate lantern response, all three families, shared shadows, and the beta loop; deploy and deliver the beta report.

Target: December 14, 2026 (tentative, per team).

| Week | Engineering | Assets | Integration / acceptance |
| --- | --- | --- | --- |
| Nov 16–22 | Stress rapid light/slider/reset input; profile an additional browser/GPU; tune bending transitions and shadow bias. | Review all three silhouettes, palettes, soil repetition, and lantern readability in day/night. | Exercise mixed five-plant gardens through the full loop; record cross-browser results. |
| Nov 23–29 | Refine controls and secondary animation; optional leaf-detail motion only if profiling leaves budget. Test long sessions/resource cleanup. | Resolve material, fine-leaf, shadow-edge, and UI inconsistencies; retain asset provenance. | Combine retained refinements with all families, growth, wind, lantern response, and restart; defer unstable extras. |
| Nov 30–Dec 6 | Optimize full-frame cost, fix priority defects, and freeze feature work on Dec 6. | Finalize existing textures, palettes, and control labels. | Publish and validate release candidate; rehearse final walkthrough and complete README/build checks. |
| Dec 7–13 / BUFFER | Bug fixes and regression checks only. No new features. | Polish existing assets/UI only; prepare final screenshots and documentation. | Verify live build, source/build links, final report, and demo. Submit Dec 14 (tentative). No new feature assets. |

Kartik: generation, animation/shaders, profiling. Safa: UI/environment, asset review, documentation. Both: integration and regression review.

## Stability and performance check

10 unit tests and 9 browser tests pass; no browser/shader errors captured. Each workload measures 1, 3, and 5 plants with wind, lantern response, and shadows enabled.

| Workload | Plants | Avg FPS | p95 ms | Draw calls |
| --- | --- | --- | --- | --- |
| Mixed families | 1 | 60.0 | 16.7 | 31 |
| Mixed families | 3 | 60.0 | 16.7 | 49 |
| Mixed families | 5 | 60.0 | 16.7 | 67 |
| Glowing Trees | 1 | 60.0 | 16.7 | 31 |
| Glowing Trees | 3 | 60.0 | 16.7 | 49 |
| Glowing Trees | 5 | 60.0 | 16.8 | 67 |

Environment: ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version); Chrome 157; 1086 × 594; DPR 1. Each level: 10s growth/warm-up, then 8s RAF samples. Worst frame across both tests: 16.8 ms. Raw metadata is in docs/beta/benchmark-*.json. The requested five-plant limit does not validate the original 15–20-plant target; a 60Hz frame cap does not measure GPU headroom.

## Known issues

- Wind/light response is a stylized geometric bend, not biological simulation or length-preserving physics. Foliage can overlap; no inter-plant collision response is implemented.
- Finite 1024px shadow-map resolution can alias fine leaf edges. More shadow samples/maps would cost performance; the beta uses one shadowed spotlight.
- Only the requested five-plant workload is validated. Assignment 2's original 15–20-plant goal is not established, and a 60Hz frame cap hides spare GPU headroom.
- The garden is session-only and requires desktop WebGL2. Cross-GPU and additional-browser coverage remain scheduled; current captured results are not a universal 60 FPS guarantee.

## Hosted build and source code

Playable beta: https://lumina-garden-zeta.vercel.app/

Production beta verified through the full start/grow/finish/restart loop on Vercel.

Updated public source / README: https://github.com/KartikP12s/Lumina-Garden

Local build: `npm ci; npm run dev`; production: `npm run build; npm run preview`. Node.js 22.12+ and desktop WebGL2.
