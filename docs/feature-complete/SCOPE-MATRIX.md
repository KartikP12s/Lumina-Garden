# Assignment 6 feature-freeze scope

Baseline: **0.4.0-feature-complete**, generator **v2**, prepared November 22, 2026.
No new mechanics, rendering pipelines, AI integrations, major architecture, or
UI features are scheduled after this release. Assignment 7 work must fix,
optimize, document, or polish existing behavior.

| Retained feature / planned work | Freeze status | Implementation / evidence |
| --- | --- | --- |
| Seeded procedural plants and staged growth | Integrated | `src/generator.ts`, `src/plant.ts`; nine-second anchored organ reveal; deterministic finite geometry tests. |
| Three plant families | Integrated | Crystal Bloom, Spiral Vine, Glowing Tree. |
| Professor: larger diversity within each species | Integrated | Three structural forms per family plus continuous seeded shape variation. `form-comparisons.json` and `evidence/forms-*.png`; 300 seeds per family checked for meaningful height/crown-spread variation. |
| Professor: simplify UI / improve immersion | Integrated | Full-screen scene and compact dock; detailed settings/diagnostics in Garden tools. `src/interface.ts`, `src/style.css`; default and compact viewport tests. |
| Start / Active / End loop and functional HUD | Integrated | Menu, guarded growth/completion, summary, restart, pause/resume, guide, count/cap, and mode hints. |
| Wind / animation | Integrated | Shared rooted height field after instance placement; growing/mature organs and point-light anchors follow it. |
| Movable lantern / light response | Integrated | Ground-click mode and sliders, smoothed response, bounded placement; no seed placement in lantern mode. |
| Day/night and atmosphere | Integrated | Linked background/fog, illumination, emission, and bloom strength. |
| Rendering pillar | Integrated | Instanced geometry, emission GLSL, bloom, colored point lights, one 1024px spotlight/shadow map, matching custom depth deformation and normals. |
| Final / near-final art and UI assets | Integrated | Bundled offline AI soil texture with provenance; procedural geometry, materials, lantern, and final UI. No new asset download or runtime API is required. |
| Seed replay / inspection / camera controls | Integrated | Tools drawer, same-build seed replay, form/stage/detail cards, orbit/zoom/reset. Generator v2 intentionally changes beta geometry. |
| Stress test / export / guided walkthrough | Integrated | Mixed/tree 1/3/5 workloads, current settings/hardware/version metadata, cancellation and guard checks. |
| Conditional leaf-detail animation in beta plan | Cut at freeze | It was optional only within profiling budget, not a committed core mechanic. Shared wind/light animation is complete; no new leaf-motion feature will be added after freeze. |
| LLM naming / runtime AI stretch goal | Previously deferred; remains cut | Already documented in the beta README/release scope. No runtime AI is required by the MVP. |
| Garden persistence and 15–20-plant expansion | Previously excluded / unvalidated | Beta documented session-only storage and the five-plant cap. Neither is promised for the course freeze. |
| Broad device coverage / long-session review | Validation work, not a missing feature | Current Chrome/M2 and compact-layout checks are recorded. Peers will supply actual usability/device observations; further regression/profiling remains in the post-freeze schedule. |
| Five outside-group classmate sessions | Pending, team will conduct | Protocol, eight questions, printable sheets, blank P01–P05 rows, and observation log are supplied. Automated QA does not count as peer feedback. |
| 3–5 Assignment 7 actions based on subject findings | Pending actual study | Enter evidence-linked fixes after collecting actual feedback; the report's final gate rejects missing study/action data. |

Known limitations are in `release-notes.json`: foliage intersections, stylized
bending, fine shadow aliasing, bright glow, session-only storage, and limited
browser/GPU/workload coverage. These remain honest limits to review and polish.
