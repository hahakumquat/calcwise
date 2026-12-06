# Marketing brief 2026-12-06: the "sunday scaries, fire edition" (savings rate, fire number, coast fire)

Lead calculator: https://cappycalc.com/fire/years-to-fi/ (reel, carousel slide 5, X1). Also used: https://cappycalc.com/fire/fire-number/ (carousel slides 2 and 3, X2) and https://cappycalc.com/fire/coast-fire/ (carousel slide 4, Reddit).
Timing: Sun 2026-12-06, the "year is almost over, what am i doing with money" weekend, three weeks before the new-year resolutions wave. This pulls the calendar's FIRE teaser forward from Mon 12-07 (12-07 becomes HSA/FSA or QCD). No FIRE calculator has appeared in any earlier brief. Angle: "the savings rate is the whole plot, and mine is mid".
Status: owner posts manually. Nothing is auto-posted. Media renders from the live site.
Note: every number below was produced by running the real `compute()` of each calculator in `src/calculators/fire/` (tsx), then hand-checked. Media must read the same values off the live calculator; if any differ, tell marketing before rendering. All inputs are example numbers, not recommendations. Years-to-FI assumes a constant savings rate, 7% nominal return, 3% inflation (about 3.88% real), 4% withdrawal rate, spending in retirement equal to spending now, and no money invested today. Say "example", never "you will".

## Verified numbers

| Case | Exact inputs (input ids) | Real result |
|---|---|---|
| Years to FI, 10% saved (reel 2 to 3) | income 100000, rate 10, portfolio blank, returnRate 7, inflation 3, swr 4 | 59.3 years (59 years, 4 months); saves $10,000 a year ($27.40 a day); FIRE number $2,250,000 |
| Years to FI, 25% saved (reel 4) | same, rate 25 | 35.5 years (35 years, 6 months); saves $25,000 a year; FIRE number $1,875,000 |
| Years to FI, 50% saved (reel 5 to 6) | same, rate 50 | 17.6 years (17 years, 7 months); saves $50,000 a year ($136.99 a day); FIRE number $1,250,000 |
| Years to FI, 35% (calculator default), carousel 5 | same, rate 35 | 26.8 years (26 years, 10 months); saves $35,000 ($2,916.67 a month); FIRE number $1,625,000; at 45% it would be 20.3 years |
| FIRE number (defaults), carousel 2 and 3, X2 | spending 60000, swr 4, income blank, portfolio blank | $1,500,000; 25.0x; lean $1,125,000; fat $2,250,000; $5,000 a month |
| Coast FIRE, carousel 4, Reddit | age 30, retireAge 60, portfolio 150000, spending 40000, monthly 1500, returnRate 7.12, inflation 3, swr 4 | coast number today $308,319 (if coasting at 40: $456,387; at 50: $675,564); full FIRE number $1,000,000; 49% of the way there; $158,319 still needed; reach Coast FIRE at about age 40.8; $150,000 grows to $486,510 by 60 if you stop now |

Hand-check: 100,000 x 10% = 10,000 saved, spend 90,000, 90,000 / 0.04 = 2,250,000. 25%: spend 75,000 / 0.04 = 1,875,000. 50%: 50,000 / 0.04 = 1,250,000. 35%: 65,000 / 0.04 = 1,625,000. 10,000 / 365 = 27.40; 50,000 / 365 = 136.99; 35,000 / 12 = 2,916.67. FIRE number: 60,000 / 0.04 = 1,500,000 = 25x; lean 45,000 / 0.04 = 1,125,000; fat 90,000 / 0.04 = 2,250,000. Coast: real return 1.0712 / 1.03 - 1 = 4.0%; 1,000,000 / 1.04^30 (3.243398) = 308,319; 1.04^20 = 2.191123, 1.04^10 = 1.480244 give 456,387 and 675,564; 150,000 x 3.243398 = 486,510; 308,319 - 150,000 = 158,319. (The years-to-FI timelines come from a month-by-month loop, so they were taken from the code output, not closed-form.)

## 1. Reel / TikTok (about 13 s, 9:16): "my savings rate said see you in 59 years"
Hook text (0 to 1.5 s): "saving *10%* of my income? ok so i retire in *59 years*"
Beats (one still each, reel-01 to reel-06):
1. 0 to 1.5 s, text card: "saving *10%* of my income? ok so i retire in *59 years*" (hook, no calculator yet)
2. 1.5 to 4 s, Years to FI inputs (form; income 100000, rate 10, returnRate 7, inflation 3, swr 4): "the *setup*" / "$100k take-home, save 10%, everything else is a vibe"
3. 4 to 6.5 s, result card (stage; same inputs, rate 10): "*59 years, 4 months*" / "i would be cooked and also 80+ T_T"
4. 6.5 to 9 s, result card (stage; rate 25): "ok 25% saved is *35 years, 6 months*" / "better. still not a personality"
5. 9 to 11.5 s, result card (stage; rate 50): "50% saved is *17 years, 7 months*" / "same income. the only thing that changed is the rate"
6. 11.5 to 13 s, end card: "plug in *your* rate" / cappycalc.com/fire/years-to-fi
Audio mood: dry deadpan elevator-music bed that speeds up each time the number drops, a small "whoosh" down on beats 4 and 5, no vocals (royalty-free or in-app trend, no named tracks).
Caption: $100k take-home, example numbers: save 10% and it is 59 years 4 months to financial independence, 25% is 35 years 6 months, 50% is 17 years 7 months. assumes 7% return, 3% inflation, a 4% withdrawal rate, and that you spend the same in retirement as now. not a plan, just math. you type yours: https://cappycalc.com/fire/years-to-fi/
Hashtags: #fire #financialindependence #savingsrate #moneytok #relatable

## 2. Instagram carousel (5 slides, 4:5): "the fire math, no guru"
1. Cover: "the *fire math* nobody explained T_T" / "(example inputs, links in the caption)"
2. FIRE number (result card, spending 60000, swr 4): "spending $60k a year? the fire number is *$1,500,000*" / "that is 25x your yearly spending at a 4% withdrawal rate. $5,000 a month"
3. FIRE number, lean and fat rows (same inputs): "lean *$1,125,000*, fat *$2,250,000*" / "75% and 150% of the same spending. spending is the lever, not the vibes"
4. Coast FIRE (result card, age 30, retire 60, portfolio 150000, spending 40000, monthly 1500, return 7.12, inflation 3, swr 4): "coast fire number at 30: *$308,319*" / "i have $150,000. so 49% of the way. growth does the rest, if the assumptions hold"
5. Years to FI (result card, income 100000, rate 35, defaults otherwise): "save 35% of $100k and it is *26 years, 10 months*" / "10 points more is 20.3 years. the rate matters more than the salary"
Caption: four example sums, not advice. fire number: $60,000 / 4% = $1,500,000 (25x); lean at 75% of spending is $1,125,000, fat at 150% is $2,250,000. coast fire: needs $308,319 at 30 to grow to $1,000,000 by 60 at 4% after inflation; $150,000 is 49% of that. years to fi: $100k take-home, 35% saved, 7% return, 3% inflation, 4% withdrawal is about 26.8 years. https://cappycalc.com/fire/fire-number/ https://cappycalc.com/fire/coast-fire/ https://cappycalc.com/fire/years-to-fi/
Hashtags: #fire #coastfire #financialindependence #calculator #relatable

## 3. X posts
X1 (with image x-1.png, years to FI result card, 10% saved, income 100000, 7 / 3 / 4): "plugged a 10% savings rate into the fire calculator. it said 59 years, 4 months. at 25% it says 35 years, 6 months. at 50% it says 17 years, 7 months. same $100k. i am staring at the wall. i made this, free: https://cappycalc.com/fire/years-to-fi/"
X2 (text only): "fire number = yearly spending / withdrawal rate. $60k a year at 4% is $1,500,000, which is 25x. cut spending to 75% and it is $1,125,000. the number moves with spending before it moves with anything else. example math, not advice. i made this calc, free: https://cappycalc.com/fire/fire-number/"

## 4. Reddit draft
Subreddit: r/financialindependence, as a plain reply in a thread asking how coast FIRE or the FIRE number works, or how long a given savings rate takes (not a standalone post). Rule to check: owner must re-read the current r/financialindependence rules before posting; I could not read them from this environment. Assume self-promotion and link rules apply (many finance subs only allow a link when it is clearly secondary and disclosed, or ban it), so post the math with no link, and add the "I made this" line only if the current rules and the thread clearly allow it. Fallback if no such thread exists: skip Reddit today.
Draft: "Coast FIRE is just a present-value calculation. Take the portfolio you want at your retirement age (yearly spending / withdrawal rate, so $40k / 4% = $1,000,000), pick a real return (return minus inflation, say 4%), and discount it back: $1,000,000 / 1.04^30 = about $308,000 if you are 30 and retiring at 60. If you already have more than that invested, you could in theory stop contributing and let growth carry you, as long as your assumptions hold; if you have $150k you are about 49% of the way. At 40 the same target needs about $456k and at 50 about $676k, so the number climbs every year you wait. Caveats: it uses a smooth return (real markets are not smooth), it ignores taxes, and the 4% rule is a rule of thumb, not a guarantee. Estimates only, not advice. Disclosure: I made a free calculator that does this arithmetic, in case it helps: https://cappycalc.com/fire/coast-fire/"

## Spare (not used today)
- Years to FI at 70% saved, $100k income, same settings: not computed, run before use. https://cappycalc.com/fire/years-to-fi/
- FIRE number with $20,000 of guaranteed income and $500,000 invested (verified in the calculator's examples): FIRE number $1,000,000, 50% progress, $500,000 to go. https://cappycalc.com/fire/fire-number/
- FIRE number with $90,000 invested (computed): 6% funded, $1,410,000 to go. https://cappycalc.com/fire/fire-number/
- Other FIRE calculators not yet used: spending-cut-fi-impact (defaults: about 2.2 years sooner per the page text, recheck), safe-withdrawal-rate, windfall-fi-years-sooner, one-more-year, barista-fire.
