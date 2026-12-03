# Marketing brief 2026-12-03: the "i'll just do it at home" edition (cable, tea, smoothies, driveway salt, rule of 55)

Lead calculator: https://cappycalc.com/finance/cord-cutting-savings/ (reel, carousel not used). Also used: https://cappycalc.com/food/tea-cost-per-cup/ (carousel slide 2, X1), https://cappycalc.com/food/smoothie-vs-cafe-savings/ (carousel slide 3), https://cappycalc.com/everyday/driveway-salt-needed/ (carousel slide 4), https://cappycalc.com/finance/rule-of-55/ (carousel slide 5, X2, Reddit).
Timing: Thu 2026-12-03, bills and subscriptions are getting audited before year end, first snow in a lot of places. Angle: "the small boring bills are where the money goes, plus one big rule nobody explained". All five calculators shipped 2026-12-02 (the day after the cozy pack), none appear in the 11-30, 12-01 or 12-02 briefs. HSA/FSA moves again (now Mon 12-07 or later); bonus tax stays Fri 12-04.
Status: owner posts manually. Nothing is auto-posted. Media renders from the live site.
Note: marketing could not run the site locally (no node_modules) and could not open the live site. Numbers come from each calculator's `examples` or defaults in `src/calculators/` on main, hand-checked below (rule-of-55 growth figure checked with a one-line node calculation of the same formula). Media must read the real result off the live calculator; if any value differs, tell marketing before rendering. All inputs are example numbers, not recommendations. Cable prices are typed by the user; do not imply they are typical or current prices of any provider. The tea saving assumes every cup would otherwise be bought out, so call it an upper bound. Rule of 55: describe the rule only, no advice; withdrawals are still taxed as income, it applies only to the plan of the employer you leave, and plans may restrict withdrawals. Salt rate is a placeholder, the bag label wins.

## Verified numbers

| Case | Exact inputs (input ids) | Real result |
|---|---|---|
| Cord cutting (defaults), reel | cable 95, box 15, fees 12, s1 15.49, s2 10.99, s3 7.99, antenna 40 | cable total $122.00 a month; streaming $34.47; saves $87.53 a month; $1,050.36 a year; antenna payback 0.46 months |
| Tea (defaults), carousel 2, X1 | boxPrice 4.8, bagsPerBox 40, bagsPerCup 1, extras 0.05, cupsPerDay 2, shopPrice 3.5 | $0.17 a cup; $124.10 a year at home; $2,555.00 bought out; saves $2,430.90 |
| Smoothie (defaults), carousel 3 | fruit 1.2, base 0.6, extras 0.45, cafePrice 7.5, perWeek 3 | $2.25 each at home; saves $5.25 each; $15.75 a week; $819.00 a year; home $351.00 a year vs cafe $1,170.00 |
| Driveway salt (defaults), carousel 4 | length 40, width 12, rate 4, apps 8, price 9 | 480 sq ft; 1.92 lb per application; 15.36 lb a season; 1 bag; $9.00 |
| Rule of 55 (defaults), carousel 5, X2, Reddit | age 55, turns off, safety off, plan current, balance 600000, spending 40000, ret 5 | Qualifies; 4.5 years to 59.5; $180,000 withdrawals needed; $18,000 penalty avoided (and the same $18,000 if the rule did not apply); balance lasts 15.0 years with no growth, 28.4 years at 5% |

Hand-check: cable 95 + 15 + 12 = 122; streaming 15.49 + 10.99 + 7.99 = 34.47; 122 - 34.47 = 87.53; x 12 = 1,050.36; 40 / 87.53 = 0.457. Tea: 4.80 / 40 = 0.12 + 0.05 = 0.17; x 2 x 365 = 124.10; 3.50 x 730 = 2,555; diff 2,430.90. Smoothie: 1.20 + 0.60 + 0.45 = 2.25; 7.50 - 2.25 = 5.25; x 3 = 15.75; x 52 = 819; 2.25 x 156 = 351; 7.50 x 156 = 1,170. Salt: 40 x 12 = 480; 480 / 1000 x 4 = 1.92; x 8 = 15.36; ceil(15.36 / 50) = 1 bag; x $9 = $9. Rule of 55: 59.5 - 55 = 4.5 years; 40,000 x 4.5 = 180,000; 10% = 18,000; 600,000 / 40,000 = 15; growth: -ln(1 - 0.05 x 600000 / 40000) / ln(1.05) = -ln(0.25) / ln(1.05) = 28.41.

## 1. Reel / TikTok (about 13 s, 9:16): "cable was costing me a whole personality"
Hook text (0 to 1.5 s): "my cable bill was *$122* a month. i was paying for a box to sit there"
Beats (one still each, reel-01 to reel-06):
1. 0 to 1.5 s, text card: "my cable bill was *$122* a month. i was paying for a box to sit there" (hook, no calculator yet)
2. 1.5 to 4 s, cord cutting inputs (form, defaults: plan 95, box 15, fees 12, streaming 15.49 / 10.99 / 7.99, antenna 40): "the *receipt*" / "plan $95 + box $15 + fees $12. then 3 streaming apps"
3. 4 to 7 s, result card (stage; same inputs, shows cable total and streaming total): "cable *$122.00* vs streaming *$34.47*" / "a month. i did the math and then i sat down"
4. 7 to 9.5 s, chart (same inputs, cost per month bars): "that is *$87.53* a month" / "the bars are not even close T_T"
5. 9.5 to 12 s, result card (stage; same inputs, shows yearly and payback): "*$1,050.36* a year. the $40 antenna pays back in 0.46 months" / "example prices, type your own"
6. 12 to 13.5 s, end card: "plug in *your* bill" / cappycalc.com/finance/cord-cutting-savings
Audio mood: dry deadpan office-hum bed that builds into a small triumphant "ta-da" sting on beat 5, a soft "tick" on each number, no vocals (royalty-free or in-app trend, no named tracks).
Caption: cable at $95 + $15 box + $12 fees is $122 a month. three streaming services at $15.49, $10.99 and $7.99 is $34.47. that is $87.53 a month, $1,050.36 a year, and a $40 antenna pays back in about 0.46 months. these are example prices, you type yours. it ignores internet and any early-termination fee. https://cappycalc.com/finance/cord-cutting-savings/
Hashtags: #cordcutting #relatable #moneytok #subscriptions #math

## 2. Instagram carousel (5 slides, 4:5): "small bills and one big rule"
1. Cover: "the small boring bills are *not that small* T_T" / "(example inputs, links in the caption)"
2. Tea cost per cup (result card, defaults): "a cup of tea at home is *$0.17*" / "$124.10 a year at 2 a day. bought out at $3.50 a cup that is $2,555.00 (upper bound, you would not buy every cup)"
3. Smoothie vs cafe (result card, defaults): "homemade smoothie *$2.25*, cafe *$7.50*" / "3 a week for a year is $819.00 of difference. the blender is not included"
4. Driveway salt needed (result card, defaults): "my whole driveway needs *1 bag* of salt" / "40 x 12 ft, 8 times a winter, 15.36 lb, $9.00. check the rate on your bag"
5. Rule of 55 (result card, defaults): "the 10% penalty on $180,000 is *$18,000*" / "the rule of 55 can let you skip it if you leave your employer in the year you turn 55. still taxed as income, check your plan"
Caption: five example sums, not advice. tea: $4.80 box of 40 bags + $0.05 add-ins = $0.17 a cup, $124.10 a year at 2 cups a day vs $2,555.00 bought out at $3.50 (upper bound). smoothie: $1.20 + $0.60 + $0.45 = $2.25 vs $7.50 cafe, $819.00 a year at 3 a week. salt: 480 sq ft at 4 lb per 1,000 sq ft, 8 applications = 15.36 lb, 1 bag. rule of 55: $40,000 a year for 4.5 years to 59.5 is $180,000, so 10% is $18,000; it only applies to the plan of the employer you leave and the withdrawals are still taxed. https://cappycalc.com/food/tea-cost-per-cup/ https://cappycalc.com/food/smoothie-vs-cafe-savings/ https://cappycalc.com/everyday/driveway-salt-needed/ https://cappycalc.com/finance/rule-of-55/
Hashtags: #relatable #moneytok #frugal #calculator #retirement

## 3. X posts
X1 (with image x-1.png, tea cost per cup result card, defaults): "a cup of tea at home: $0.17 ($4.80 box of 40 bags + 5 cents of milk). two a day is $124.10 a year. the same cups bought out at $3.50 would be $2,555.00. obviously i would not buy every one but still. i made this, free: https://cappycalc.com/food/tea-cost-per-cup/"
X2 (text only): "rule of 55: if you leave your employer in the year you turn 55 you can take 401(k) money from that employer's plan without the extra 10% penalty. on $40k a year for the 4.5 years until 59.5 that is $180k drawn, $18k of penalty skipped. still taxed as income. i made this calc, free: https://cappycalc.com/finance/rule-of-55/"

## 4. Reddit draft
Subreddit: r/financialindependence, as a plain reply in a thread asking about accessing a 401(k) before 59.5 or retiring in the mid 50s (not a standalone post). Rule to check: owner must re-read the current r/financialindependence rules before posting; I could not read them from this environment. Assume self-promotion and link rules apply (many finance subs only allow a link when it is clearly secondary and disclosed, or ban it), so post the math with no link, and add the "I made this" line only if the current rules and thread clearly allow it. Fallback if no such thread exists: skip Reddit today.
Draft: "One thing worth checking is the Rule of 55 (IRC 72(t)): if you separate from your employer in or after the calendar year you turn 55 (50 for certain public safety workers), you can withdraw from that employer's 401(k) without the extra 10% early-withdrawal tax. Details people miss: it only covers the plan of the employer you just left, not an IRA or an old employer's plan, the withdrawals are still ordinary income, and your plan has to allow the withdrawals. With example numbers: leave at 55 with $600k in the plan and take $40k a year until 59.5. That is 4.5 years, $180k drawn, so the penalty you would skip is 10% of that, $18k. The balance would cover 15 years with no growth, or about 28.4 years at a 5% return, with withdrawals at the end of each year. Estimates only, and a tax pro or your plan administrator can confirm your case. Disclosure: I made a free calculator that does this arithmetic, in case it helps: https://cappycalc.com/finance/rule-of-55/"

## Spare (not used today)
- Cord cutting, $60 plan, no rental or fees, $20 + $10 + $0 streaming, $90 antenna: saves $30 a month, $360 a year, payback 3 months. https://cappycalc.com/finance/cord-cutting-savings/
- Tea, $6 box of 50 bags, 2 bags a cup, $0.10 add-ins, 1 cup a day, $4 shop: $0.34 a cup, $124.10 a year, $1,460.00 bought out, saves $1,335.90. https://cappycalc.com/food/tea-cost-per-cup/
- Smoothie, $2 fruit, $1 base, no extras, $6 cafe, 2 a week: $3.00 each, saves $6 a week, $312 a year. https://cappycalc.com/food/smoothie-vs-cafe-savings/
- Salt, 100 x 20 ft, 5 lb, 10 applications, $12: 100 lb a season, 2 bags, $24. https://cappycalc.com/everyday/driveway-salt-needed/
- Holiday lights electricity cost (shipped 12-02, not used because holiday-lights ran yesterday): https://cappycalc.com/everyday/holiday-lights-electricity-cost/ (inputs not checked).
