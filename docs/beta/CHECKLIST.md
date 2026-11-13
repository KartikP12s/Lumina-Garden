# Assignment 5 requirement check

Report: [Assignment-5-Report.pdf](../Assignment-5-Report.pdf), **two pages total**.
Group: **Kartik Patel (khp76)** and **Safa Akbar (Sa2550)**.

| Requirement | Implementation / evidence |
| --- | --- |
| Brief first-pillar review and achievements | Report section 1: repeatable procedural plants and nine-second growth; now three families. |
| Secondary pillar integrated with the core MVP | Report section 2: lantern response composes with wind during growth and maturity; all organs, normals, colored-light anchors, and shadow geometry follow the same field. |
| Meaningful interactivity | Move lantern by ground click or sliders, adjust response, choose plant family; compare [left](evidence/lantern-left.png) and [right](evidence/lantern-right.png). |
| Visual cohesion | Shared material pipeline and family palettes, warm lantern marker, day/night, glow, and matching shadows; [night view](evidence/beta-night.png). |
| Start / Active / End progression retained | Menu → grow and shape → mature-garden summary → restart. Verified in browser tests and [validation](validation.json). |
| Standard-input stability | Ten unit tests and nine Chrome browser tests passed. Includes click modes, control guards, completion/restart, cancellation, resource bounds, and WebGL2 failure. Captured browser/shader errors: [none](browser-errors.json). |
| Performance with new features enabled | Real 1/3/5-plant [mixed-family](benchmark-mixed.json) and [tree](benchmark-tree.json) measurements with wind, lantern response, bloom, and shadows. Report section 5 gives hardware/viewport and limits. |
| Beta release notes since alpha | Report section 3 and [detailed release notes](release-notes.json). |
| Honest known issues | Report sections 3 and 5: stylized deformation, overlap, finite shadow resolution, session-only storage, and limited device/workload coverage. |
| Updated weekly schedule and final buffer | Report section 4 and [weekly plan](production-plan.json). December 7–13 is exclusively fixes, documentation, and polish; no new features. Tentative final date: December 14. |
| Hosted project link | [Vercel build](https://lumina-garden-zeta.vercel.app/); [deployment verification](deployment.json). |
| Updated public source / build instructions | [GitHub repository and README](https://github.com/KartikP12s/Lumina-Garden). |
| PDF length | Exactly two pages total; enforced by the report builder. |

The five-plant cap applies to every placement/demo/benchmark path. These
measurements do not establish Assignment 2's original 15–20-plant workload
or spare GPU headroom, and they do not guarantee 60 FPS on other devices.
