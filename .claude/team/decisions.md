# Decisions

- 2026-11-15 — Ship fully automatically when all checks pass; revert automatically if the live site breaks. (Owner)
- 2026-11-15 — No mascot artwork anywhere; brand is the calculator-grid logo. (Owner)
- 2026-11-15 — Marketing media lives on the `marketing` branch, never on `main`. Nothing is posted automatically. (Owner)
- 2026-11-15 — The team runs in cycles every few hours, not once a day, and unblocks itself instead of stopping; one daily report issue. (Owner: "dont stop running. always try to unblock yourself")
- 2026-11-15 — Media renders in GitHub Actions on the `marketing` branch (`scripts/media/lib.mjs`), because the cloud sandbox has no browser/ffmpeg and cannot reach the live site.
- 2026-11-15 — Run constantly: the routine fires hourly (the minimum) and each cycle keeps shipping items for up to 50 minutes. (Owner: "run constantly and keep moving forward")
- 2026-11-15 — No videos: the team makes PNG assets only (9:16 frames per video beat, raw captures, carousels, X images, Story cards); the owner edits videos. (Owner)
- 2026-11-20 — Lean body mass uses the FFMI normalization coefficient 6.3 (Kouri 1995 abstract) rather than 6.1 (seen on secondary sites); Boer coefficients confirmed. Full text not opened. (Lead)
- 2026-11-20 — Rejected backlog rank 90 (fire/savings-rate): fire/years-to-fi already is the savings-rate calculator with the same curve; a second page would cannibalise it. (Lead)
- 2026-11-23 — Spec 208 (childcare-vs-work) said 40% of net pay goes to costs; (1,500+300)/3,000 is 60% (40% is what is left). Built with 60%. (Lead)
- 2026-11-26 — Rejected backlog rank 440 (statistics/linear-regression): statistics/correlation already outputs slope, intercept, r² and a scatter with the least-squares line; a second page would cannibalise it. (Lead)

- 2026-11-27: Skipped backlog rank 502 (`math/series-sum`). `sequence-calculator` already computes nth term, sum and infinite geometric sum, so a new page would cannibalise it. Safer reversible option: leave 502 closed; improve the existing page instead if wanted.

- 2026-12-02: Dropped new hot-cocoa-batch and new-year-gym-membership-breakeven before shipping: food/hot-chocolate-batch and health/gym-cost-per-visit already cover them (would cannibalise). Kept holiday-lights-electricity-cost (LED switch saving) and driveway-salt-needed (per-season bags).

- 2026-12-06: Dropped refill item `other/pipe-flow-velocity`: `other/pipe-flow-rate` already relates flow speed, diameter and flow rate (same continuity equation); a second page would cannibalise it.

- 2026-12-12: Dropped refill rows 1442 (steps-to-distance) and 1443 (winter-tire-cost-per-season): health/steps-to-distance and everyday/winter-tire-cost already exist; would cannibalise. Product-research's grep missed them.

- 2026-12-12: Dropped refill row 1446 (finance/job-switch-vs-stay): finance/job-offer-comparison already compares salary, bonus, match and equity; would cannibalise.
