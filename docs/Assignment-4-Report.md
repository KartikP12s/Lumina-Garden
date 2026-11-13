# LuminaGarden: Growth, Wind, and Glow

Assignment 4 Alpha and Production Plan

**Kartik Patel — Student ID: khp76**
**Safa Akbar — Student ID: Sa2550**

Reading copy generated from the authoritative [LaTeX source](alpha/latex/Assignment-4-Report.tex). The PDF uses the official NeurIPS 2026 template: **two main pages plus one references page**. The detailed schedule below corresponds to the condensed PDF table.


## Abstract

LuminaGarden combines procedural generation, animation, and rendering in an
interactive desktop-WebGL garden. Seeded rules define varied plants; staged
reveals and a shared wind field animate attached parts. Emission, colored
lights, and bloom create bioluminescence. The alpha adds start/active/completed
states, environment controls, and restart for up to five plants. We present
related work, the method, measured limitations, and a production plan targeting
a tentative December 14, 2026 submission.

## Related work

L-systems describe plant structure using rewriting rules [1]; our system
uses a bounded seeded generator without a full grammar. Sousa's GPU vegetation
animation [2] motivates efficient bending; our alpha simplifies motion
to one shared height field without inertia or detailed flutter. Three.js supplies
instancing and bloom [3, 4]. We integrate these established
techniques with staged growth and direct user controls.

## Proposed method and implemented alpha

**Geometry and growth.** A seed deterministically selects height, color,
5–8 branches, and 3–5 leaves per branch. Branches follow a perturbed golden-angle
distribution. Fourteen trunk segments extend from their bases; branches, leaves,
and petals follow their own windows within a nine-second growth animation.
For overall progress $p$ and a part's start/end $(a,b)$, local reveal is

```math

  u=\operatorname{clamp}\!\left(\frac{p-a}{b-a},0,1\right),\qquad
  g=u^2(3-2u).

```

Thus $g$ is zero before that part's turn and one after it finishes, with eased
transitions. Instanced stems, leaves, and petals share geometry [3].

**Wind and lighting.** After instance placement, every organ uses the same
plant-space field: $(x',z')=(x,z)+(k_x(t),k_z(t))\max(y,0)^2$. Wind strength and
a seed-derived phase control the coefficients; roots stay anchored. Normals use
the inverse-transpose deformation Jacobian, and point-light anchors use the same
analytic field on the CPU. Mature plants update wind uniforms without uploading
all organ matrices. Leaf emission varies along the vein and tip. One colored
point light per plant illuminates soil; bloom adds a screen-space halo [4].
Day/night changes lighting/fog and attenuates emission/bloom to avoid washout.

**Loop and next steps.** Menu $\rightarrow$ planting/environment
$\rightarrow$ completion $\rightarrow$ restart is implemented. Finish requires
one or more plants with all growth complete; restart releases resources and
restores defaults. Planned extensions are profiling, movable-light bending,
plant families, and budgeted shadows. AI assisted code/shaders and provided the
bundled soil texture; the runtime is procedural.

## Weekly development plan

The final date is **tentatively December 14, 2026**. The alpha checkpoint
is October 29–November 1. Freeze features December 6; reserve the last week
exclusively for fixes, documentation, and polish.

| Week | Engineering | Assets | Integration / acceptance |
| --- | --- | --- | --- |
| 1 / Nov 2–8 | Stabilize the alpha loop and environment controls; profile on a second desktop GPU/browser; prototype basic shadows within budget. | Review existing soil, leaves, vein emission, and day/night palettes; correct readability and repetition defects. | Retest start, growth, wind, lighting, finish, and restart together. Keep or defer shadows based on measured visual benefit and FPS. |
| 2 / Nov 9–15 | Add a bounded movable light and controlled bending toward it; combine its deformation with wind without detaching organs. | Create a small procedural light marker; tune color/range presets and check plant/light readability. | Test simultaneous growth, wind, and light movement. Acceptance: repeatable seeds and five-plant limits still hold; lighting stays coherent. |
| 3 / Nov 16–22 | Add constrained Crystal Bloom, Spiral Vine, and Glowing Tree rule presets; connect a species selector to seed generation. | Build species-specific procedural leaves/petals and silhouettes; review palettes and record any new asset provenance. | Run every family through the same growth/wind/render pipeline. Test bounds, five-plant mixed gardens, and reset cleanup. |
| 4 / Nov 23–29 | Integrate species, wind, movable lighting, and shadows retained after profiling; exercise mixed five-plant gardens and long sessions. | Resolve inconsistent silhouettes, materials, light markers, and UI labels across species; audit asset provenance. | Produce a cross-feature test build. Acceptance: each family grows and sways coherently; no scene/light accumulation after repeated restart. |
| 5 / Nov 30–Dec 6 | Complete cross-feature integration and performance pass; resolve high-priority defects; freeze feature scope at the end of this week. | Finalize existing textures, palettes, and silhouettes; verify attribution and the consistency of all UI states. | Publish a release candidate on Vercel and test two desktop browsers. Feature freeze December 6; defer unstable optional work before the freeze. |
| 6 / Dec 7–13 | Bug fixes and regression checks only. Correct crashes, interaction defects, and performance regressions; no new features. | Polish existing asset/UI defects only; prepare final screenshots and documentation. No new feature assets. | Finalize README, PDF/release notes, and presentation/demo materials; verify hosted URL and restart flow. Submit on tentative December 14. No new features. |

Kartik leads generation/wind/profiling; Safa leads UI/environment/assets/docs.
Both handle integration and regression review. Defer unstable work before the
freeze; add no features or feature assets in the buffer.

## Release notes and validation

**New since Assignment 3:** menu/active/completed states, guarded
finish/restart, pause/resume, wind during/after growth, day/night, environment-aware
glow, and benchmark exports with environment settings. The five-plant cap,
seeded growth, colored lights, and bloom remain integrated.

**Bug fixes:** returning a camera drag to its starting point no longer
plants accidentally; pointer cancellation clears pending placement. Daylight
glow washout was corrected, and conflicting diagnostic/completion inputs are guarded.

**Validation.** Seven unit and six Chrome tests passed, covering 300 seeds,
growth, the session loop, input guards, wind/light anchors, reset/resource bounds,
cancellation, and WebGL2 failure. On October 29, the alpha measured
59.5/60.0/60.0 FPS at 1/3/5 plants, with 23/33/43 total draw calls and
16.8/16.7/16.7 ms p95 frame times. The test used Apple M2/Chrome
156, a 1086 $\times$ 594 canvas, DPR 1, wind
70%, daylight 15%, bloom control 0.65,
and one light per plant. Each level had 10 seconds of growth/warm-up and
8 seconds of animation-frame sampling. The slowest frame was 83.4 ms;
averages near 60 FPS do not establish GPU headroom or guarantee every frame.

**Known issues:** wind is not length-preserving physics; foliage can overlap.
Refresh clears the session. Desktop WebGL2 and one GPU/browser are covered;
the original 15–20-plant target remains unvalidated. More species, light bending,
and shadows are scheduled. Evidence: `docs/alpha/benchmark-results.json`.

**Playable alpha:** https://lumina-garden-zeta.vercel.app/

**Public source/README:** https://github.com/KartikP12s/Lumina-Garden

**Local build:** `npm ci; npm run dev`, or
`npm run build; npm run preview`; Node.js 22.12+ and desktop WebGL2.

## References

1. Przemyslaw Prusinkiewicz and Aristid Lindenmayer.
*The Algorithmic Beauty of Plants*. Springer-Verlag, 1990.
https://algorithmicbotany.org/papers/abop/abop.pdf.

2. Tiago Sousa. Vegetation Procedural Animation and Shading in Crysis.
In *GPU Gems 3*, chapter 16. NVIDIA.
https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis.

3. Three.js contributors. *InstancedMesh documentation*.
https://threejs.org/docs/pages/InstancedMesh.html.
Accessed October 31, 2026.

4. Three.js contributors. *UnrealBloomPass documentation*.
https://threejs.org/docs/pages/UnrealBloomPass.html.
Accessed October 31, 2026.
