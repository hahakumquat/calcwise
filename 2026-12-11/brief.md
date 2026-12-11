# Marketing brief 2026-12-11: "new year, new me, but make it arithmetic" (52-week challenge, escalating savings rate, emergency fund)

Lead calculator: https://cappycalc.com/finance/savings-challenge/ (reel, carousel slides 2 and 3, Reddit). Also used: https://cappycalc.com/finance/savings-rate-escalator/ (carousel slide 4, X1) and https://cappycalc.com/finance/emergency-fund/ (carousel slide 5, X2).
Timing: Fri 2026-12-11, three weeks before Jan 1, when the "new year resolutions" posts start and people look up the 52-week challenge. None of these three calculators has appeared in an earlier brief. Angle: "my resolution is save money, my plan is a vibe, here is what the plan actually adds up to".
Status: owner posts manually. Nothing is auto-posted. Media renders from the live site.
Note: every number below was produced by running the real `compute()` of each calculator (tsx) and hand-checked. Media must read the same values off the live calculator; if any differ, tell marketing before rendering. All inputs are example numbers, not recommendations. Say "example", never "you will". The savings challenge has no interest; the escalator uses 0% return and flat pay (defaults); the emergency fund uses a 4% APY (the default, a rate that changes).

## Verified numbers

| Case | Exact inputs (input ids) | Real result |
|---|---|---|
| Savings challenge, classic (reel 2 to 3, carousel 2) | start 1, step 1, weeks 52, direction increase | total $1,378; final week deposit $52; four hardest weeks add up to $202; first 13 weeks $91; average $26.50 a week |
| Savings challenge, x5 (reel 4) | start 5, step 5, weeks 52, direction increase | total $6,890; final week deposit $260; four hardest weeks $1,010; first 13 weeks $455; average $132.50 |
| Savings challenge, reversed (reel 5, carousel 3) | start 52, step 1, weeks 52, direction decrease | total $1,378 (same); final deposit $1; first 13 weeks $598; four hardest weeks (the first four) $202 |
| Savings rate escalator (carousel 4, X1) | income 60000, start 5, step 1, cap 15, years 10, growth 0, ret 0 | $57,000 saved over 10 years vs $30,000 at a flat 5%; $27,000 extra; ends at 14% |
| Emergency fund (carousel 5, X2) | expenses 3000, months 6, current 6000, monthly 500, apy 4 | target $18,000; shortfall $12,000; covers 2.0 months now; done in 23 months; $9,000 / $18,000 / $27,000 for 3 / 6 / 9 months |

Hand-check: classic challenge 1 + 2 + ... + 52 = 52 x 53 / 2 = 1,378; last four 49 + 50 + 51 + 52 = 202; first 13 = 13 x 14 / 2 = 91; 1,378 / 52 = 26.50. x5 scales everything by 5: 6,890, 260, 1,010 (5 x 202), 455 (5 x 91), 132.50. Reversed: same set of deposits in the other order, so 1,378; first 13 = 52 + 51 + ... + 40 = 598. Escalator: rates 5 to 14 sum to 95, 60,000 x 0.95 = 57,000; flat 5% x 10 x 60,000 = 30,000; difference 27,000. Emergency fund: 3,000 x 6 = 18,000; 18,000 - 6,000 = 12,000; 6,000 / 3,000 = 2.0 months; with 4% APY the balance is $17,849.44 after 22 months and $18,408.94 after 23 (from the calculator's own worked example), so 23 months; with no interest it would be 24.

## 1. Reel / TikTok (about 13 s, 9:16): "my new year savings plan, in dollars"
Hook text (0 to 1.5 s): "new year resolution: save *$1* this week. that's it. that's the plan"
Beats (one still each, reel-01 to reel-06):
1. 0 to 1.5 s, text card: "new year resolution: save *$1* this week. that's it. that's the plan" (hook, no calculator)
2. 1.5 to 4 s, Savings challenge inputs (form; start 1, step 1, weeks 52, direction increase): "the *52 week challenge*" / "$1 in week 1, plus $1 more every week"
3. 4 to 6.5 s, result card (stage; same inputs): "that ends at *$1,378*" / "and my last week is $52. i can do $52. probably"
4. 6.5 to 9 s, result card (stage; start 5, step 5): "ok now start at $5 and add $5: *$6,890*" / "week 52 is $260. i am no longer a fan"
5. 9 to 11.5 s, result card (stage; start 52, step 1, direction decrease): "flip it: first 13 weeks are *$598*" / "same total as the classic. the hard part is just earlier" (frame shows the output rows, where $598 appears)
6. 11.5 to 13 s, end card: "plug in *your* numbers" / cappycalc.com/finance/savings-challenge
Audio mood: dry, deadpan "new year, new me" montage bed that gets suspiciously optimistic and then cuts out on beat 4; a tiny cash-register-style blip on the totals (royalty-free or in-app trend, no named tracks).
Caption: the classic 52 week savings challenge, example numbers: $1 in week 1, +$1 every week, ends at $1,378 with a $52 last week. start at $5 and add $5 and it is $6,890 with a $260 last week. start at $52 and count down and it is the same $1,378, but $598 of it lands in the first 13 weeks. no interest counted. not a plan, just the sum. you type yours: https://cappycalc.com/finance/savings-challenge/
Hashtags: #newyearresolution #savingschallenge #52weekchallenge #moneytok #relatable

## 2. Instagram carousel (5 slides, 4:5): "resolution math, no guru"
1. Cover: "new year money resolutions, but *make it math* T_T" / "(example inputs, links in the caption)"
2. Savings challenge (result card, start 1, step 1, weeks 52, increase): "the classic 52 week challenge ends at *$1,378*" / "last week is $52, average $26.50 a week"
3. Savings challenge reversed (result card, start 52, step 1, weeks 52, decrease): "count down instead: first 13 weeks are *$598*" / "same total, hard weeks first, while the resolution energy is still alive"
4. Savings rate escalator (result card, income 60000, start 5, step 1, cap 15, years 10): "5% then +1 point a year is *$57,000* in 10 years" / "a flat 5% is $30,000. no interest counted, flat pay"
5. Emergency fund (result card, expenses 3000, months 6, current 6000, monthly 500, apy 4): "6 months of $3,000 bills is *$18,000*" / "i have $6,000 so 2 months. 23 more months at $500 and a 4% APY"
Caption: four example sums for the new year, not advice. 52 week challenge: 1 + 2 + ... + 52 = $1,378. reversed from $52 it is the same total but $598 in the first 13 weeks. savings rate escalator: $60,000 income, start at 5% and add 1 point a year (cap 15%) saves $57,000 over 10 years vs $30,000 flat at 5%, with no investment return. emergency fund: $3,000 x 6 months = $18,000; $6,000 saved is 2 months; $500 a month at a 4% APY (rates change) is about 23 months. https://cappycalc.com/finance/savings-challenge/ https://cappycalc.com/finance/savings-rate-escalator/ https://cappycalc.com/finance/emergency-fund/
Hashtags: #newyearresolution #savingschallenge #emergencyfund #calculator #relatable

## 3. X posts
X1 (with image x-1.png, savings rate escalator result card, income 60000, start 5, step 1, cap 15, years 10): "resolution: save 5% of my pay and add 1 point every year. the calculator says $57,000 in 10 years. keeping it flat at 5% says $30,000. same $60k salary. no returns counted, just the habit. i made this, free: https://cappycalc.com/finance/savings-rate-escalator/"
X2 (text only): "emergency fund math: monthly essentials x months of cover. $3,000 x 6 = $18,000. if you have $6,000 that is 2 months, and $500 a month at a 4% APY gets there in about 23 months (rates change). example numbers, not advice. i made this calc, free: https://cappycalc.com/finance/emergency-fund/"

## 4. Reddit draft
Subreddit: r/personalfinance, as a plain reply in a thread asking whether the 52 week savings challenge is worth it or how much it saves (not a standalone post). Rule to check: owner must re-read the current r/personalfinance rules before posting; I could not read them from this environment. Assume self-promotion and link rules apply (the sub is strict about promotion and many threads are removed for links), so post the math with no link, and add the "I made this" line only if the current rules and the thread clearly allow it. Fallback if no such thread exists: skip Reddit today.
Draft: "The 52 week challenge is just an arithmetic series: deposit k dollars in week k, so the total is 52 x 53 / 2 = $1,378, and the last week is $52. The first 13 weeks only add up to $91, so the early weeks feel easy and the last four weeks (49 + 50 + 51 + 52) are $202 together. If the back half is where people quit, you can run it in reverse: start at $52 and drop $1 a week. It is the same $1,378, but $598 of it lands in the first 13 weeks. Neither version counts interest, and it is a habit trick rather than a target: $1,378 is about $26.50 a week on average, so if you can already save that much, a flat weekly amount gets you the same place. Example numbers only, not advice. Disclosure: I made a free calculator that does this sum with your own start and weekly change, if useful: https://cappycalc.com/finance/savings-challenge/"

## Spare (not used today)
- Savings challenge with start 5, step 5 reversed (start 260, decrease 5): total $6,890 by the same sum; first four weeks 260 + 255 + 250 + 245 = $1,010. Run the live calculator before using. https://cappycalc.com/finance/savings-challenge/
- Emergency fund with $2,500 essentials, 3 months, $1,000 saved, $300 a month, 4% APY: target $7,500, shortfall $6,500, covers 0.4 months, 21 months to go. https://cappycalc.com/finance/emergency-fund/
- Other new year calculators not yet used: https://cappycalc.com/finance/holiday-savings-plan/, https://cappycalc.com/finance/year-end-savings-sprint/, https://cappycalc.com/finance/savings-goal/ (run before use).
