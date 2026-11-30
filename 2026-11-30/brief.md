# Marketing brief 2026-11-30: december kickoff (penny doubling, workdays left, year-end savings sprint)

Lead calculator: https://cappycalc.com/finance/penny-doubling/ (reel, carousel slides 2 and 3, X1). Also used: https://cappycalc.com/everyday/workdays-left-in-year/ (carousel slide 4, X2), https://cappycalc.com/finance/year-end-savings-sprint/ (carousel slide 5, Reddit).
Timing: Mon 2026-11-30, December starts tomorrow, 31 days left in the year. Angle: "december is here, the year-end math is small, boring and a little scary". All three calculators shipped on 2026-11-29. Replaces the earlier 11-30 slot (kids-allowance, gift-budget, breakeven-win-rate stay spare). Deal check already ran on 11-29.
Status: owner posts manually. Nothing is auto-posted. Media renders from the live site.
Note: marketing could not open the live site. Numbers come from each calculator's `examples` or defaults in `src/calculators/` on main, hand-checked below. Media must read the real result off the live calculator; if any value differs, tell marketing before rendering. All inputs are example numbers. The workdays calculator defaults its start date to "today", so media must type the start date 2026-11-30 explicitly. No advice: describe the math only, no "you should save X".

## Verified numbers

| Case | Exact inputs (input ids) | Real result |
|---|---|---|
| Penny doubling, reel and carousel slide 2 (defaults) | start 0.01, days 30, mult 2 | last day $5,368,709.12; running total $10,737,418.23; first day a single day passes $1,000,000: day 28; flat 30 days $0.30 |
| Penny doubling, carousel slide 3 | start 0.01, days 14, mult 2 | last day $81.92; running total $163.83; million not reached |
| Workdays left, carousel slide 4 | start 2026-11-30, end 2026-12-31, holidays 1, pto 5, hours 8 | 24 weekdays; 23 workdays; you work 18 days; 144 hours; PTO share 21.7% |
| Year-end savings sprint, carousel slide 5 and Reddit (defaults) | goal 5000, saved 1800, paychecks 2, takeHome 2400 | $1,600 per paycheck; still needed $3,200; progress 36%; share of take-home 66.7% |

Hand-check: penny doubling 0.01 x 2^29 = 5,368,709.12 (2^29 = 536,870,912); total 0.01 x (2^30 - 1) = 10,737,418.23; day 27 = 0.01 x 2^26 = 671,088.64 (under 1M), day 28 = 0.01 x 2^27 = 1,342,177.28 (over), so day 28; flat 0.01 x 30 = 0.30. 14 days: 0.01 x 2^13 = 81.92; 0.01 x (2^14 - 1) = 163.83. Workdays: Mon 11-30 to Thu 12-31 is 32 days = 4 full weeks (20 weekdays) + 4 days Mon to Thu (4) = 24 weekdays; Dec 25 is a Friday so 1 holiday is a real weekday; 24 - 1 = 23; 23 - 5 = 18; 18 x 8 = 144; 5 / 23 = 21.74%. Sprint: 5,000 - 1,800 = 3,200; 3,200 / 2 = 1,600; 1,800 / 5,000 = 36%; 1,600 / 2,400 = 66.7%.

## 1. Reel / TikTok (about 12 s, 9:16)
Hook text (0 to 1.5 s): "a penny that doubles for 30 days is *$10.7 million* and i'm still broke T_T"
Beats (one still each, reel-01 to reel-05):
1. 0 to 1.5 s, text card: "a penny that doubles for 30 days is *$10.7 million* and i'm still broke T_T" (hook, no calculator yet)
2. 1.5 to 4.5 s, penny doubling inputs (form; start 0.01, days 30, mult 2): "the *setup*" / "1 cent on day 1, double it every day, 30 days"
3. 4.5 to 8 s, result card (stage): "last day: *$5,368,709.12*" / "running total $10,737,418.23. flat 30 cents would have been, well, 30 cents"
4. 8 to 10.5 s, chart (day by day growth): "it passes $1,000,000 a day on *day 28*" / "the last 3 days do almost all of it"
5. 10.5 to 12 s, end card: "try your *own* number" / cappycalc.com/finance/penny-doubling
Audio mood: tiny curious plinks on the first beats climbing in pitch, a dramatic riser into the result, then a flat deadpan hum, no vocals (royalty-free or in-app trend, no named tracks).
Caption: the old penny puzzle with the real numbers: 1 cent on day 1, doubled every day. day 30 = 0.01 x 2^29 = $5,368,709.12 and the running total is $10,737,418.23. a single day first passes $1,000,000 on day 28. the catch: it needs a doubling every single day, nothing in real life does that, it is just a fun look at exponential growth. https://cappycalc.com/finance/penny-doubling/
Hashtags: #pennydoubling #moneytok #math #relatable #personalfinance

## 2. Instagram carousel (5 slides, 4:5): "december math, 31 days left"
1. Cover: "december is here. the math is *small and scary* T_T" / "(example inputs, links in the caption)"
2. Penny doubling (result card, defaults 0.01 / 30 / 2): "1 cent doubled for 30 days: *$5.37M* on the last day" / "running total $10,737,418.23"
3. Penny doubling (result card, 0.01 / 14 / 2): "same penny, only 14 days: *$81.92*" / "total $163.83. the late days do the work"
4. Workdays left (result card, 2026-11-30 to 2026-12-31, 1 holiday, 5 PTO, 8 h): "december workdays: *23*, and i'll work *18*" / "144 hours, PTO is 21.7% of it"
5. Year-end savings sprint (result card, defaults 5000 / 1800 / 2 / 2400): "$5,000 goal, $1,800 in, 2 paychecks: *$1,600* each" / "that is 66.7% of a $2,400 check, i'm cooked"
Caption: december kickoff math, example inputs, not advice. penny doubling: 1 cent doubled for 30 days ends on $5,368,709.12 (running total $10,737,418.23); for 14 days it is $81.92. workdays: Nov 30 to Dec 31 has 24 weekdays, minus 1 holiday = 23, minus 5 PTO days = 18 worked days (144 hours at 8 h). savings sprint: ($5,000 - $1,800) / 2 paychecks = $1,600 each. https://cappycalc.com/finance/penny-doubling/ https://cappycalc.com/everyday/workdays-left-in-year/ https://cappycalc.com/finance/year-end-savings-sprint/
Hashtags: #december #personalfinance #moneytok #calculator #relatable

## 3. X posts
X1 (with image x-1.png, penny doubling result card for 0.01 / 30 / 2): "1 cent, doubled every day for 30 days: $5,368,709.12 on the last day, $10,737,418.23 in total. it passes $1,000,000 a day on day 28. 14 days of the same thing is $81.92. exponential growth is rude. i made the calculator, free: https://cappycalc.com/finance/penny-doubling/"
X2 (text only): "december workdays, example numbers: Nov 30 to Dec 31 is 24 weekdays. minus 1 holiday = 23. minus 5 PTO days = 18 days actually worked, 144 hours at 8 a day. the year is basically a long weekend. i made this, free: https://cappycalc.com/everyday/workdays-left-in-year/"

## 4. Reddit draft
Subreddit: r/theydidthemath, as a plain reply in a thread asking how big the penny-doubling total gets (not a standalone post). Rule to check: owner must re-read the current r/theydidthemath rules before posting; I could not read them from this environment, so assume self-promotion and link rules apply, post the math with no link, and only add the "I made this" line if the current rules and thread clearly allow it. Fallback if no such thread exists: skip Reddit today; r/personalfinance with the savings sprint sum is the alternative, same no-link-first approach.
Draft: "It is a geometric series. Day n is 0.01 x 2^(n-1) dollars, so day 30 is 0.01 x 2^29 = $5,368,709.12. The running total after n days is 0.01 x (2^n - 1), so after 30 days it is 0.01 x (2^30 - 1) = $10,737,418.23. Day 27 is $671,088.64 and day 28 is $1,342,177.28, so day 28 is the first single day over a million. For comparison, 14 days is 0.01 x 2^13 = $81.92 on the last day, $163.83 in total, so most of the money lands in the final few days. This assumes an exact doubling every single day with no gaps. Disclosure: I made a free calculator that does this sum with your own start amount, days and multiplier, in case it helps: https://cappycalc.com/finance/penny-doubling/"

## Spare (not used today)
- Year-end savings sprint, goal 5000, saved 1800, 4 paychecks, take-home 2400: $800 per paycheck, 33.3% of take-home. https://cappycalc.com/finance/year-end-savings-sprint/
- Penny doubling, start 1, 10 days, mult 2: last day $512, total $1,023. https://cappycalc.com/finance/penny-doubling/
- Workdays left, 2026-12-01 to 2026-12-31, 1 holiday, 5 PTO, 8 h: 23 weekdays, 22 workdays, 17 worked, 136 hours. https://cappycalc.com/everyday/workdays-left-in-year/
