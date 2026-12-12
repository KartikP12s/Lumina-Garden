# LuminaGarden
Assignment 7 · Final Project Submission & Post-Mortem

Kartik Patel (khp76) and Safa Akbar (Sa2550) · CS 549 · December 12, 2026

## Final release
LuminaGarden is a TypeScript and Three.js garden that grows up to five glowing plants. Players choose seeds, move a lantern, shape the atmosphere, and finish once their plants mature. Seeded procedural geometry and staged growth form the first pillar. A shared deformation field, custom lighting and shadows, and bloom form the second. Release 1.0 completes the buffer sprint with usability, rendering, and stability fixes.

- [Play the final WebGL build](https://lumina-garden-zeta.vercel.app/)
- [Public source, README, and run instructions](https://github.com/KartikP12s/Lumina-Garden)
- [Final captioned demo on the GitHub release](https://github.com/KartikP12s/Lumina-Garden/releases/tag/v1.0.0) · about 2:10, complete loop and technical walkthrough
- [Team screen recording on Google Drive](https://drive.google.com/file/d/1QfrXmkfj2PtAmQ1OP5zoA5w2lGSccTA3/view?usp=sharing) · 1:14 supplemental clip

## Playtest resolution
Five Assignment 6 peer interviews reported a mean controls score of 6/10, form diversity of 7.4/10, and immersion of 8/10. Their accounts informed these five buffer fixes. We checked the fixes in the build through browser tests, matched screenshots, and a controlled five-tree workload.

1. **First planting (P01).** A one-line cue names the Plant a seed button and the soil click. It clears after the first seed. The regression test checks that the cue returns after restart.
2. **Lantern and sliders (P02–P05).** Move lantern now responds visibly to hover and selection, and prompts the player to click or tap soil. Six range controls have descriptions available on hover, on keyboard focus, and to assistive technology.
3. **Finishing (P02–P03).** The finish control explains why it is disabled during growth. It highlights when all plants mature and opens the summary with one click. The test checks the transition from disabled to ready to complete.
4. **Petal glare and shadow edges (P01–P04).** Lowered petal/core emission and the default bloom strength, raised the bloom threshold, and widened the lantern’s filtered shadow edge using PCF. Kept the 1024² shadow map and the same deformation in both render passes.
5. **Rapid five-plant lantern movement (P02–P04).** Apply the latest slider position once per animation frame. Reuse plant transform temporaries and skip unchanged inspection markup. The input burst test verifies the final position survives coalescing.

---

## Technical post-mortem
**From rigid shapes to growing plants.** Assignment 3 proved seeded growth and glow. Assignment 4 wrapped the renderer in a menu, active session, and mature-garden summary. The beta integrated wind, movable light, and dynamic shadows. In Assignment 6, we added form profiles within each family and moved detailed controls out of the scene. The final buffer kept the generator and session loop fixed.

**Seeded form without disconnected growth.** We first build a deterministic blueprint from the family and seed. Form profiles vary height, lean, branch spread, and crown width inside bounds. Branches attach to sampled positions on stems, and leaves to positions on branches. Each part maps global progress onto its own start-to-end window, clamps that value between zero and one, and applies cubic smoothstep. Segments extend from their bases rather than scaling an entire assembled mesh. Instanced stems, leaves, and petals share geometry where possible.

**Bending, lighting, and shadow agreement.** Moving only the visible vertices makes shadows lag behind the shape and makes lighting disagree with the surface. We apply the same height-weighted wind and lantern displacement after instance placement in both the color and depth shaders. We correct visible normals with the deformation Jacobian and evaluate the corresponding field for light anchors on the CPU. Emissive materials brighten leaf veins and tips, plant point lights tint nearby soil, and a bright-pass blur adds bloom after rendering. Only the lantern draws a shadow map. This keeps a single moving shadow pass as the garden fills.

## Performance and stability
On an Apple M2 with headless Chrome 158, a 1440 × 1000 viewport and DPR 1, we used the same five mature Glowing Trees and seeds, with breeze, lantern response, shadows, and default bloom enabled. One six-second fixed-lantern sample and three six-second movement trials per build measured animation-frame intervals. The movement trials sent 3,000 synthetic range events each, across both position sliders.

| Build and workload | Avg FPS | p95 frame | Worst frame | X readout writes |
| --- | --- | --- | --- | --- |
| Freeze · fixed lantern | 60.0 | 16.8 ms | 16.8 ms | 0 |
| Final · fixed lantern | 60.0 | 16.7 ms | 16.8 ms | 0 |
| Freeze · rapid input | 60.0 | 16.7–16.8 ms | 16.8 ms | 3,000/trial |
| Final · rapid input | 60.0 | 16.7 ms | 16.8 ms | 360/trial |

The final build cut X readout writes by 88% in the burst test. The frame intervals stayed near the 60 FPS target in both builds. This benchmark did not reproduce the classmates’ stutter, establish its cause, or measure spare GPU capacity. Results apply to the shipped five-plant cap on this setup. The 15–20 plants discussed in Assignment 2 are outside the shipped scope.

The production build, 12 unit tests, and 13 Chrome browser tests passed. Coverage includes shader compilation, compact controls, the five-plant cap, finishing and restarting, and bounded geometry counts after repeated clears.

---

## Rendering comparison

![Assignment 6 freeze](final/evidence/freeze-five-trees.png)
![Assignment 7 final](final/evidence/final-five-trees.png)

Same five seeds, camera, dusk level, and lantern position. Wind and lean are off to show the rendering changes directly. The final halo is smaller and the ready finish button is easier to spot. A finite shadow map can still show aliasing, and close canopies can overlap.

## AI tool evaluation
OpenAI image generation supplied the soil texture early in the semester. We chose a dark, low-contrast texture so nearby lights would read clearly, integrated it as a tiling material, and kept the prompt and provenance with the bundled asset. Plant geometry and animation come from the code; the browser uses no runtime AI.

ChatGPT and Codex helped draft shader changes, isolated test cases, and documentation. They were fastest at producing a starting point. Rendering guesses still required debugging because a shader can compile while drawing the wrong surface or using an inactive setting. For example, we checked Three.js’s installed shadow shader before relying on a wider PCF radius. We validated the bend in both render passes, checked same-seed replay, and measured frame timing in the actual browser. We recorded no manual-versus-AI time comparison, so the productivity benefit is qualitative.

## What we would carry forward
Define benchmark scenes and input traces alongside the spec, then use them at every milestone. Record a device, browser, exact interaction, and a frame trace during each playtest that reports stutter. The five-plant limit and bounded forms made the semester project tractable. The biggest remaining uncertainty is performance on other GPUs and displays, particularly when fast lantern movement and multiple mature canopies coincide.

[Raw timing, comparison screenshots, and reproduction steps](https://github.com/KartikP12s/Lumina-Garden/tree/main/docs/final)
