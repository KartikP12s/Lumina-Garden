# Assignment 6 — feature-complete submission

- **Playable build:** https://lumina-garden-zeta.vercel.app/
  - Version `0.4.0-feature-complete`; [verification](feature-complete/deployment.json).
- **Public source / README:** https://github.com/KartikP12s/Lumina-Garden
- **Report:** [Assignment-6-Report.pdf](Assignment-6-Report.pdf), **two pages total**;
  [expanded reading copy](Assignment-6-Report.md).
- **Group:** Kartik Patel (**khp76**) and Safa Akbar (**Sa2550**).
- **Playtest handout:** [Assignment-6-Playtest-Kit.pdf](Assignment-6-Playtest-Kit.pdf).
- **Questions / protocol:** [feedback questions](feature-complete/FEEDBACK-QUESTIONS.md)
  and [testing protocol](feature-complete/PLAYTEST-PROTOCOL.md).
- **Responses / notes:** `feature-complete/playtest-responses.csv` (P01–P05 blank)
  and `feature-complete/playtest-observations.csv`.
- **Assignment 7 actions:** `feature-complete/playtest-action-items.json`.
- **Checklist / scope:** [requirement status](feature-complete/CHECKLIST.md)
  and [feature-freeze scope](feature-complete/SCOPE-MATRIX.md).

**Study pending: 0/5 classmates. The report is a draft, not ready to submit yet.**
The team will conduct the actual peer sessions. Do not explain the controls;
let onboarding work, observe think-aloud play, take timestamped notes, and ask
the same questions afterward. Participants must be classmates outside the group.

After collecting five real eligible sessions, enter the answers and choose
3–5 specific Assignment 7 fixes supported by subject observations. Run
`scripts/build-feature-complete-report.py --final` with the README's document
environment. It checks actual session fields, eligibility, ratings, evidence
links, deployment, and the two-page limit. Automated QA is not peer-study data.

The feature freeze applies to this Assignment 6 baseline. No new mechanics,
rendering pipelines, AI integrations, major architecture, or UI features are
planned after it. Remaining work is fixes, optimization, documentation, and
polish. December 7–13 remains the final buffer; December 14 is tentative.

---

# Assignment 5 - Beta submission

- **Playable beta:** https://lumina-garden-zeta.vercel.app/
  - Version `0.3.0-beta`; verification is in `docs/beta/deployment.json`.
- **PDF report:** [Assignment-5-Report.pdf](Assignment-5-Report.pdf),
  **two pages total**. Unlike the updated Assignment 4 proposal requirement,
  Assignment 5's at-most-two-page limit is applied to the entire PDF.
- **Source code / README:** https://github.com/KartikP12s/Lumina-Garden
- **Group:** Kartik Patel (**khp76**) and Safa Akbar (**Sa2550**).
- **Release notes / expanded report:** [Assignment-5-Report.md](Assignment-5-Report.md).
- **Evidence:** `docs/beta/benchmark-mixed.json`, `benchmark-tree.json`,
  `validation.json`, `browser-errors.json`, and screenshots under `evidence/`.

Report checklist:

- [x] Brief first-pillar review and achievements (TA addition).
- [x] Exact secondary-pillar integration into the core loop.
- [x] New features since the Assignment 4 alpha.
- [x] Honest known issues and optimization limits.
- [x] Updated weekly engineering/asset/integration schedule.
- [x] Final buffer week (December 7–13), exclusively fixes/docs/polish.
- [x] Measured stability/performance with the new features enabled.
- [x] Playable-project and updated public-source links.
- [x] PDF at most two pages total.

The target final date remains tentatively December 14, 2026. Feature work may
continue until December 6. The five-plant user limit remains enforced; the
original 15–20-plant workload is not validated by these results.

---

# Assignment 4 - Alpha submission

- **Playable project:** https://lumina-garden-zeta.vercel.app/
  - Alpha deployment verification is recorded in `docs/alpha/deployment.json`.
- **NeurIPS-format report:** [Assignment-4-Report.pdf](Assignment-4-Report.pdf).
  - Two main pages plus one references page (three PDF pages total), following
    the updated requirement of two pages excluding references.
  - Authors: Kartik Patel (**khp76**) and Safa Akbar (**Sa2550**).
  - Includes abstract, related work, proposed method, weekly schedule, release
    notes/known issues, and live/source links.
- **Four-slide presentation:** [PowerPoint](LuminaGarden-Assignment-4-Presentation.pptx)
  and [PDF](LuminaGarden-Assignment-4-Presentation.pdf).
- **Speaker notes:** [Assignment-4-Presentation-Notes.md](Assignment-4-Presentation-Notes.md),
  split between Kartik and Safa; target 4:30, maximum 5 minutes.
- **Weekly schedule source:** `docs/alpha/production-plan.json`.
  - Tentative submission: December 14, 2026.
  - Feature freeze: December 6. Buffer: December 7–13, exclusively fixes,
    documentation, and polish; no new features.
- **Release notes / known issues:** `docs/alpha/release-notes.json`.
- **Measured alpha evidence:** `docs/alpha/benchmark-results.json` and
  `docs/alpha/evidence/`. Assignment 3 measurements are retained separately.
- **Source / README:** https://github.com/KartikP12s/Lumina-Garden

Regenerate the alpha report and slides with the instructions in README.
The updated report requirement is two pages excluding references; the
mid-crit deck limit remains four slides. A video link is not listed as an Assignment 4 requirement in
the supplied brief; the Assignment 3 video status below is retained separately.

---

# Assignment 3 historical submission status

- **Local playable build:** implemented and production-built. See README
  for strict run instructions.
- **Report:** `docs/Assignment-3-Report.pdf` (two pages).
- **Submission video:** To be recorded and uploaded by the project team.
  - The previously generated local recording is optional reference material,
    not the team's final submission video.
- **Performance evidence:** `docs/benchmark-results.json`.
- **Source remote:** https://github.com/KartikP12s/Lumina-Garden
  - Public visibility verified through GitHub's repository API on October 12,
    2026. The implementation is committed on `main`.
- **Live playable URL (Vercel):** https://lumina-garden-zeta.vercel.app/
- **README / build instructions:** https://github.com/KartikP12s/Lumina-Garden/blob/main/README.md
- **YouTube/Vimeo URL:** TO BE ADDED after the team records and uploads its video.

Before submitting, add the YouTube/Vimeo URL to
`docs/Assignment-3-Report.md` and this file, then run `npm run report` to
regenerate the two-page PDF. The video should run 2-3 minutes and include
real-time visual proof, explanation, and the one/three/five-plant stress test.
Check Assignment 2 approval separately: the supplied PDF has an approval
heading but its extracted content does not contain mentor approval evidence.
