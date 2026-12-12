# Final release evidence

Release 1.0.0 preserves generator v2, the five-plant cap, and the full
start → grow → finish → restart loop. This sprint addressed all five items
from the [Assignment 6 action register](../feature-complete/playtest-action-items.json).

| Playtest finding | Final change | Evidence |
| --- | --- | --- |
| First planting step unclear | One-line prompt until the first seed is planted | First seed and restart browser regression |
| Lantern and slider purpose unclear | Visible hover/selected states; in-scene instructions; descriptions for six sliders | Ground-mode and keyboard-focus browser tests |
| Completion missed | Disabled-state explanation and highlighted finish state after maturity | Maturity, completion, and restart browser regression |
| Bright petals and jagged shadows | Lowered emission and bloom; PCF filtering with a wider kernel radius on the existing 1024² map | [Freeze](evidence/freeze-five-trees.png) and [final](evidence/final-five-trees.png) comparison |
| Stutter when moving the lantern at 4–5 plants | Coalesced slider input per frame, reused transform scratch objects, and skipped unchanged inspection markup | 100-event browser regression; [raw timing](frame-timing.json) |

The combined rendering and input measurements compare local production builds
of commit `22a1d17` and release 1.0.0 on the same Apple M2 in Chrome 158.
Each run uses seeds 2026–2030 in the tree family, a 1440 × 1000 viewport at
DPR 1, shadows enabled, and the respective default bloom. The visual captures
use the same camera and lantern position with wind and response at zero.
Timing uses .35 wind, .15 daylight, .65 response, one 6s fixed-lantern
control and three 6s movement trials. Each movement trial dispatches 3,000
synthetic X/Z slider events along a repeating path. These events stress the
input path beyond normal pointer rates. The X readout write count measures
application work avoided. RAF intervals measure frame pacing. The reported
stutter did not reproduce on this machine.

To repeat, serve the Assignment 6 and 1.0.0 production builds on ports 4178
and 4179, respectively. Use an installed Google Chrome.

```sh
node scripts/measure-final-release.mjs
```

The script takes optional baseline and final URLs in that order and rewrites
the timing JSON and both comparison captures. For unit, production, and
browser checks use `npm test`, `npm run build`, and `npm run test:browser`.

Run `python scripts/build-final-report.py` with the dependencies in
`scripts/requirements-docs.txt` installed to regenerate the post-mortem.
Run `node scripts/record-final-release.mjs` against the served final build
to record the captioned walkthrough in `artifacts/final-release/video`.
