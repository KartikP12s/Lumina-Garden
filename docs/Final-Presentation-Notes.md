# LuminaGarden final presentation speaker notes

**Target 8:00. Hard cap 10:00. Q&A follows the talk.** Kartik presents slides 1–4. Safa presents slides 5–8. Use Presenter View or this file. Directions in square brackets are silent cues.

Before presenting, open slide 1 in Slide Show mode and check that its video starts when clicked. Keep the standalone demo open and paused at the start as a fallback. The clip runs about 25 seconds. Kartik narrates it in real time. With the PDF, play the same clip separately. The remaining slides require no network.

| Slide | Speaker | Clock | Duration |
| --- | --- | --- | --- |
| 1. LuminaGarden | Kartik | 0:00–1:00 | 1:00 |
| 2. Same family, different silhouettes | Kartik | 1:00–2:00 | 1:00 |
| 3. Growth happens at each attachment | Kartik | 2:00–3:05 | 1:05 |
| 4. One bend keeps the whole plant together | Kartik | 3:05–4:15 | 1:10 |
| 5. Three jobs behind the glow | Safa | 4:15–5:20 | 1:05 |
| 6. Shadows have to bend too | Safa | 5:20–6:25 | 1:05 |
| 7. Steady frames and reported stutter | Safa | 6:25–7:35 | 1:10 |
| 8. What we would fix first | Safa | 7:35–8:00 | 0:25 |

## Slide 1 | Kartik | 0:00–1:00

[Start on the title. Click the video at about 0:13.]

LuminaGarden is a small interactive garden built with TypeScript and Three.js. You grow glowing plants from seeds, shape the atmosphere, and decide when your garden is complete.

[During the clip, follow the visible actions. Pause briefly between them.]

I start with an empty plot and plant three different families. Watch the stems appear first and the leaves emerge later. I switch to Move lantern and click the soil. Look at how the taller parts lean as the light moves. Once the plants are mature, Finish garden opens the summary. Restart clears the plot.

[When the clip ends, introduce the two challenges.]

That interaction depends on two technical choices. First, we needed different plants whose parts could grow and bend as a connected structure. Second, we had to keep their lighting and shadows consistent while rendering the garden in real time.

## Slide 2 | Kartik | 1:00–2:00

[Point to Column, then Windswept and Canopy. Use the matching camera and scale to compare their shapes.]

Our first challenge starts before animation. Changing only color or scale leaves the silhouette intact. These three screenshots use the same tree family and the same lighting. The Column is tall and narrow. The Windswept form spreads its branches in one direction, and the Canopy is shorter with a broad crown.

We use the family and seed to select a form profile. That profile sets ranges for height, branch spread, trunk lean, and branch angles. The generator samples within those ranges. We attach branches to points on the trunk and leaves to points on the branches, so every part has a known position.

The same seed and family replay the same blueprint, so we can reproduce a problematic shape.

## Slide 3 | Kartik | 2:00–3:05

[Trace the screenshots left to right. Point to the worked example only when you reach it.]

A fully built mesh scaled from zero would show tiny leaves and branches immediately. Instead, each segment grows from its attachment. We give each organ a start and end time on the plant's nine-second clock. The stem starts first, then branches, leaves, and the flower.

The equation maps the whole plant's progress into a local amount for one part. If a leaf is scheduled from sixty to eighty percent and the plant is at seventy percent, that leaf is halfway through its own window. Clamp holds the value between zero and one. Smoothstep eases the start and finish.

A stem segment extends from its fixed base. As segments extend, the branches and leaves reveal at their scheduled attachment positions. The sequence on screen shows one seed at four points along that clock.

## Slide 4 | Kartik | 3:05–4:15

[Point to the roots on both images, then the upper canopy. Pause on the equation before the handoff.]

Once growth places each part, we still have to bend it. Independent rotations can make a leaf's base drift away from the branch it is attached to. We apply one continuous displacement field after instance placement, so nearby vertices receive nearly the same offset, even if they belong to different pieces.

We add a horizontal wind term and a smoothed lantern response, then multiply by height squared. At ground level the multiplier is zero. Higher in the plant it gets larger. Wind is off in these captures. Compare the canopy as we move the lantern.

The bend runs in the vertex shader. Once growth is complete, the organ instance transforms can stay fixed while the shader keeps bending them. This is a visual approximation without stiffness or collision simulation. Safa will explain how the render passes stay aligned with that motion.

## Slide 5 | Safa | 4:15–5:20

[Point to a bright leaf, then to the colored soil, then to the edge of the halo. Compare both images.]

Our second challenge is preserving a readable plant while several kinds of light overlap. Emission makes the leaf surface itself bright. In our leaf shader, the tip and center vein are emphasized. A separate colored point light per plant lights the nearby soil. Bloom is a screen-space effect that spills bright pixels out into a soft halo.

On the left, bloom is off. The surfaces are still bright and the soil still receives color. On the right, we enable bloom. You can see the halo spread beyond the leaves, especially around the flower. Too much of that spread can hide the outline we worked to create.

Daylight reduces the emission and bloom strength so the glow sits more naturally in brighter scenes. Separate controls help us isolate which effect is hiding detail.

## Slide 6 | Safa | 5:20–6:25

[Show the shadow-off and shadow-on ground areas. Follow the diagram from the shared bend to both outputs.]

The lantern renders a depth pass from its own viewpoint. A default depth material would miss a bend that we only applied in the visible shader. The ground shadow could then come from an upright plant while the camera sees a leaning one.

We give each plant a custom depth material that evaluates the same displacement as the visible material. We also adjust the surface normals so lighting responds to the bend, and the point-light anchors follow an equivalent field on the CPU. The images toggle only the lantern shadow.

Only the lantern casts shadows. Its single 1024 by 1024 map bounds the shadow work. The plant point lights add color without extra shadow maps. Fine foliage can still expose jagged shadow edges.

## Slide 7 | Safa | 6:25–7:35

[Point to the five-tree bar. Then direct attention to the peer observation on the right.]

We tested the whole rendered frame because the cost includes the color pass, shadow pass, and post-processing. We used one, three, and five plants, in mixed-family and all-tree gardens. Each run had ten seconds of warm-up and eight seconds of browser frame intervals. The renderer submitted sixty-seven draw calls at five plants, while the all-tree case processed more triangles than the mixed case.

On one Apple M2 in Chrome, average frame rate stayed around sixty and the ninety-fifth percentile was at most sixteen point eight milliseconds. About ninety-five percent of samples fell at or below that interval. A display cadence near sixty caps what we can infer about spare rendering capacity.

Three classmates reported brief stutter while moving the lantern at four or five plants. Our steady-scene samples did not reproduce that interaction. We would repeat a matched movement on the same test laptop and compare tail frame times.

## Slide 8 | Safa | 7:35–8:00

[Point to the three priorities, then stop for questions.]

The five interviews gave us practical priorities. Make Move lantern and Finish easier to find, keep petals readable when glow and shadows compete, and profile the specific interaction that caused stutter. Distinctive shapes and coherent motion make the lighting worth noticing. Thank you. We're ready for questions.

## Rehearsal and Q&A

- Rehearse once with the embedded video and a stopwatch. Target a handoff at 4:15 and start the closing slide at 7:35. The script includes live narration over the demo. Allow the clip to play through once, then advance.
- If you are more than 20 seconds behind at the handoff, Safa can skip the daylight explanation on slide 5 and the normals and point-light sentence on slide 6. Keep the measured result and caveat on slide 7.
- If the clip does not start within five seconds, play the standalone MP4. If that also fails, point to the opening and completion screenshots, narrate the same user journey, and advance at 1:00. Avoid troubleshooting during the talk.
- **Why use seeded forms?** The ranges create recognizable silhouettes while generating new variations. A seed and family reproduce a specific blueprint within the same generator version, which makes issues easier to investigate.
- **What makes the bend coherent?** All vertices use their position in the same plant coordinate space. Shared attachment locations map to the same displaced location. The height-squared field keeps roots fixed and gives tops more movement.
- **Why does the depth material matter?** The light renders its own depth pass. Matching the bend in both passes keeps the cast shadow in the correct place.
- **How did you distinguish lag from a benchmark result?** The five interviews report perceived behavior. The benchmark measures browser frame intervals in a fixed setup on one machine. A rapid-lantern test is required to check the reported stutter.
- **What would limit scaling?** More plants add triangles, point lights, and shadow casters. The build caps placement at five. The recorded benchmark covers only one, three, and five.
