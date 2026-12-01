# Marketing brief 2026-12-01: tiny december math (winter daylight, coffee at home, dryer balls, eggnog)

Lead calculator: https://cappycalc.com/everyday/winter-daylight-hours/ (reel, carousel slide 5). Also used: https://cappycalc.com/food/coffee-cost-per-cup/ (carousel slide 2, X1, Reddit), https://cappycalc.com/everyday/dryer-balls-vs-sheets/ (carousel slide 3, X2), https://cappycalc.com/food/eggnog-servings/ (carousel slide 4).
Timing: Tue 2026-12-01, first day of december, days are short, holiday party season starts. Angle: "december is small, cozy and a little bit of a scam". None of these four appear in the 11-30 brief.
Status: owner posts manually. Nothing is auto-posted. Media renders from the live site.
Note: marketing could not open the live site. Numbers come from each calculator's `examples` (which are the defaults unless stated) in `src/calculators/` on main, hand-checked below. Media must read the real result off the live calculator; if any value differs, tell marketing before rendering. All inputs are example numbers. The daylight values are an astronomical approximation (usually within about 10 minutes of almanac values), so say "about" and never claim a sunrise or sunset time. No advice: describe the math only.

## Verified numbers

| Case | Exact inputs (input ids) | Real result |
|---|---|---|
| Daylight, reel and carousel 5 | lat 40, date 2026-12-01 | 9.51 h of daylight; loses about 1.09 min by tomorrow |
| Daylight, reel beat 5 and carousel 5 | lat 40, date 2026-12-21 | 9.32 h; 5.69 h less than the longest day; change by tomorrow +0.03 min |
| Coffee cost per cup (defaults) | bagPrice 14, bagGrams 340, gramsCup 18, extras 0.25, cafe 4.75, cups 7 | $0.99 per cup at home; saves $3.76 per cup, $26.31 per week, $1,368.21 per year |
| Dryer balls vs sheets (defaults) | perWeek 5, packPrice 6, packCount 160, perLoad 1, setPrice 18, lasts 1000 | sheets $0.0375 per load, balls $0.018 per load; $9.75 vs $4.68 a year; saving $5.07 a year; pays back in 924 loads (184.8 weeks) |
| Eggnog servings (defaults) | guests 20, share 70, glasses 1.5, glassOz 4, cartonOz 64, cartonPrice 5.5, spiritOz 1 | 21 glasses; 84 fl oz; 2 cartons; $11; 21 fl oz spirits; 1 bottle (750 mL) |

Hand-check: coffee 14 / 340 x 18 = 0.7412, + 0.25 = 0.9912; 4.75 - 0.9912 = 3.7588; x 7 = 26.31; x 52 = 1,368.21. Dryer: 5 x 52 = 260 loads; 6 / 160 = 0.0375; 18 / 1000 = 0.018; 0.0375 x 260 = 9.75; 0.018 x 260 = 4.68; difference 5.07; 18 / (0.0375 - 0.018) = 923.1, rounded up 924; 924 / 5 = 184.8 weeks. Eggnog: 20 x 0.70 = 14 drinkers x 1.5 = 21 glasses x 4 = 84 fl oz; 84 / 64 = 1.31, rounded up 2 cartons x 5.50 = $11; 21 x 1 = 21 fl oz spirits; 21 / 25.36 = 0.83, rounded up 1 bottle. Daylight: the formula is trigonometric, so the values are taken from the calculator's tested examples (lat 40: Dec 1 = 9.5145 h, Dec 21 = 9.3244 h; the 0.19 h gap is about 11 minutes, which fits the short days around the solstice); media confirms from the live page.

## 1. Reel / TikTok (about 13 s, 9:16)
Hook text (0 to 1.5 s): "december gives me *9.5 hours* of daylight and i spent 8 of them at a desk T_T"
Beats (one still each, reel-01 to reel-06):
1. 0 to 1.5 s, text card: "december gives me *9.5 hours* of daylight and i spent 8 of them at a desk T_T" (hook, no calculator yet)
2. 1.5 to 4 s, daylight inputs (form; lat 40, date 2026-12-01): "the *setup*" / "latitude 40, so roughly new york, madrid or beijing, on dec 1"
3. 4 to 7.5 s, result card (stage; lat 40, date 2026-12-01): "dec 1: *9.51 hours* of daylight" / "and it loses about a minute by tomorrow"
4. 7.5 to 10 s, chart (lat 40, date 2026-12-01): "the year's daylight is a *big smile*" / "december is the bottom of the curve"
5. 10 to 12 s, result card (stage; lat 40, date 2026-12-21): "dec 21: *9.32 hours*, the shortest day" / "5.69 h less than june's longest. then it climbs T_T"
6. 12 to 13.5 s, end card: "check *your* city" / cappycalc.com/everyday/winter-daylight-hours
Audio mood: soft sleepy lo-fi pad that slowly dims, a tiny "ding" on the result, then a hopeful little rising note on beat 5, no vocals (royalty-free or in-app trend, no named tracks).
Caption: daylight on dec 1 at latitude 40 (roughly new york) is about 9.51 hours. by dec 21 it is 9.32 hours, 5.69 hours shorter than the longest day of the year, and after that days get longer again. approximate astronomical math, within about 10 minutes of almanac values, example inputs. https://cappycalc.com/everyday/winter-daylight-hours/
Hashtags: #winter #december #relatable #math #seasonalaffective

## 2. Instagram carousel (5 slides, 4:5): "tiny december math"
1. Cover: "december is small, cozy and *a little bit of a scam* T_T" / "(example inputs, links in the caption)"
2. Coffee cost per cup (result card, defaults): "coffee at home: *$0.99* a cup" / "vs $4.75 at the cafe, that is $1,368.21 a year (7 cups a week)"
3. Dryer balls vs sheets (result card, defaults): "dryer balls saves *$5.07* a year" / "pays back in 924 loads, i'm saving at the speed of a snail"
4. Eggnog servings (result card, defaults): "20 guests = *2 cartons* of eggnog, $11" / "21 glasses, 84 fl oz, and 1 bottle if you spike it"
5. Winter daylight (result card, lat 40, 2026-12-21): "dec 21: *9.32 hours* of daylight" / "5.69 h less than the longest day. it only goes up from here"
Caption: tiny december math, example inputs, not advice. coffee: $14 for 340 g at 18 g a cup plus $0.25 extras is $0.99 a cup; at a $4.75 cafe price and 7 cups a week the difference is $1,368.21 a year. dryer balls: $9.75 a year of sheets vs $4.68 of balls at 5 loads a week, a $5.07 gap. eggnog: 20 guests x 70% x 1.5 glasses x 4 fl oz = 84 fl oz = 2 cartons = $11. daylight at latitude 40 on dec 21: 9.32 h (approximate). https://cappycalc.com/food/coffee-cost-per-cup/ https://cappycalc.com/everyday/dryer-balls-vs-sheets/ https://cappycalc.com/food/eggnog-servings/ https://cappycalc.com/everyday/winter-daylight-hours/
Hashtags: #december #relatable #calculator #holidayseason #frugal

## 3. X posts
X1 (with image x-1.png, coffee cost per cup result card, defaults): "$14 bag, 340 g, 18 g a cup, $0.25 of milk: $0.99 a cup at home. a $4.75 cafe cup 7 times a week is $1,368.21 a year more. the machine and grinder are not in that number, i checked. i made the calculator, free: https://cappycalc.com/food/coffee-cost-per-cup/"
X2 (text only): "wool dryer balls vs dryer sheets, 5 loads a week: sheets $9.75 a year, balls $4.68 a year. saving: $5.07. payback: 924 loads, about 185 weeks. a very cozy, very slow flex. i made this, free: https://cappycalc.com/everyday/dryer-balls-vs-sheets/"

## 4. Reddit draft
Subreddit: r/Frugal, as a plain reply in a thread asking whether making coffee at home is really cheaper (not a standalone post). Rule to check: owner must re-read the current r/Frugal rules before posting; I could not read them from this environment, so assume self-promotion and link rules apply, post the math with no link, and only add the "I made this" line if the current rules and thread clearly allow it. Fallback if no such thread exists: skip Reddit today.
Draft: "Rough math, using example numbers: a $14 bag of 340 g is $0.041 per gram. At 18 g a cup that is $0.74, plus about $0.25 for milk and sugar, so about $0.99 a cup. If the cafe cup is $4.75 the gap is $3.76 a cup, $26.31 a week at 7 cups, $1,368.21 over 52 weeks. This leaves out the machine, grinder and your time, so the real gap is a bit smaller; swap in your own bag price, dose and cafe price, since all three move the answer a lot. Disclosure: I made a free calculator that does this sum, in case it helps: https://cappycalc.com/food/coffee-cost-per-cup/"

## Spare (not used today)
- Coffee, bag 20, 500 g, 20 g a cup, extras 0, cafe 4, 5 cups a week: $0.80 per cup, saves $3.20 a cup, $16 a week, $832 a year. https://cappycalc.com/food/coffee-cost-per-cup/
- Eggnog, 10 guests, 100% share, 1 glass, 6 fl oz, 32 fl oz carton, $4, no spirits: 10 glasses, 60 fl oz, 2 cartons, $8. https://cappycalc.com/food/eggnog-servings/
- Dryer, 4 loads a week, $8 for 200 sheets, 2 per load, $18 set lasting 400 loads: $16.64 vs $9.36 a year, saving $7.28, 515 loads to pay back. https://cappycalc.com/everyday/dryer-balls-vs-sheets/
