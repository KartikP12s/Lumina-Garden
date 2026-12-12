# LuminaGarden peer playtest protocol

Use the feature-complete build at https://lumina-garden-zeta.vercel.app/.
Recruit **at least five classmates outside Kartik and Safa's group**. Use P01–P05
in your notes; names and student IDs are unnecessary. Automated tests, team
members, and people who have not played do not count as subjects.

## Before each session

- Confirm that the participant is a classmate outside your group and agrees to
  a short playtest with anonymous notes. Ask before recording audio/video;
  written notes are enough.
- One partner facilitates; the other silently observes. Swap roles if useful.
- Open a fresh page at the start menu and confirm build `0.4.0-feature-complete`.
  Keep the same build for all five sessions so the findings are comparable.
- Record subject code, session date, device/browser, and any relevant screen or
  input conditions. Start an observation sheet. Allow about 8–10 minutes.

## Introduction to read aloud

“LuminaGarden is a small, interactive glowing garden. Please explore it and
make a garden of your own. Say what you are thinking, what you expect, and
anything that confuses you. We are testing the software. I will let its
onboarding explain how to use it.”

**Do not explain controls, point at buttons, demonstrate actions, or start the
guided demo.** Let the menu and interface do that work.

## Observation and think-aloud

1. Let the subject explore for about three minutes. Time their first planted
   seed from Start garden. Record whether they discover planting, the five-plant
   limit, and completion. Ask “What are you thinking?” only if they fall silent.
2. After free exploration, ask for outcomes without explaining the controls:
   “Try growing two plants from the same family and compare their shapes.”
   “Change the light or atmosphere.” “Finish your garden when you are ready.”
   Allow about two more minutes. Do not force five plants; the cap stays five.
3. Silently log concrete actions and exact words: elapsed time, intended action,
   missed prompt, wrong click, recovery, number of plants, control setting,
   lag/glitch, and reproduction steps. Distinguish an observation from your
   interpretation. Mark planting, lantern movement, and finishing as unaided
   only if no control explanation was needed.
4. Give minimal help only if they cannot proceed after roughly a minute of
   being completely stuck. Record the moment, exact help, and affected task;
   a task completed with help is not an unaided success. Do not erase failures.
5. If a crash or visual failure occurs, note the exact trigger and recovery.
   Record visible FPS if available; do not estimate an FPS number from a feeling.
   An optional performance-lab export can be collected **after** the usability
   tasks. It replaces the garden, so do not use it during onboarding.

## Post-play interview

Ask the same eight questions in [feedback questions](FEEDBACK-QUESTIONS.md),
in order, without suggesting answers. Record ratings and the subject's own
words. “None” is a valid glitch/lag answer; a blank means not answered.

Transfer the interview and observer measurements into `playtest-responses.csv`.
Leave unavailable dates, timings, assistance, and observer notes blank.
Use `yes`/`no` for task and eligibility fields, integer 1–10 ratings (or `N/A` / `not_observed` for an experience they
could not observe), seconds for first-seed timing, and an ISO session date.
If they never plant a seed, enter `not_reached` for the time and `no` for
unaided planting. Record the failure and assistance; do not invent a time
or force a rating for something they never saw. Set `completed=yes` only after a
real session and interview. Set `outside_group_classmate=yes` only after
confirming eligibility. Keep detailed timestamped notes in
`playtest-observations.csv`. Never replace pending rows with invented feedback.

## Turn findings into Assignment 7 work

Group repeated issues, preserve dissenting comments, and prioritize crashes or
blocked progress before visual polish. Add **3–5 specific bug fixes,
optimizations, or polish changes** to `playtest-action-items.json`:

```json
{
  "items": [
    {
      "evidence_subjects": ["<actual subject code>"],
      "issue": "<observed symptom and trigger>",
      "change": "<specific fix to existing behavior>",
      "acceptance": "<reproduction and pass condition for the fix>"
    }
  ]
}
```

Replace the example values with actual evidence. Each entry must cite a
completed, eligible subject; do not treat suggestions as already proven bugs.
Keep the feature freeze: no new mechanics, pipelines, major architecture, or
UI features. If feedback requests one, defer it beyond the course release.

Regenerate the report with `npm run report:feature-complete` using the documented
Python/LaTeX environment. The builder summarizes eligible sessions and ratings.
Use `python3 scripts/build-feature-complete-report.py --final` to enforce five
completed eligible sessions, all interview fields, a verified deployment, and
3–5 evidence-linked action items. Until those are present, the two-page report
shows the number of recorded peer interviews.
