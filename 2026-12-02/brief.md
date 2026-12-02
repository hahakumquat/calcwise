# Marketing brief 2026-12-02: cozy and broke (electric blanket vs space heater, thermostat setback, christmas lights, holiday tips)

Lead calculator: https://cappycalc.com/everyday/electric-blanket-cost/ (reel, carousel slide 2). Also used: https://cappycalc.com/everyday/holiday-lights/ (carousel slides 3 and 4, X1), https://cappycalc.com/everyday/thermostat-setback/ (carousel slide 5, X2, Reddit), https://cappycalc.com/everyday/holiday-tipping-budget/ (carousel slide 6).
Timing: Wed 2026-12-02, cold nights, heating bills land, holiday lights are up, the tip list is lurking. Angle: "winter is expensive, here is the cozy cheap version of every bill". None of these four appear in the 11-30 or 12-01 briefs. HSA/FSA moves to Thu 12-03.
Status: owner posts manually. Nothing is auto-posted. Media renders from the live site.
Note: marketing could not open the live site. Numbers come from each calculator's `examples` in `src/calculators/everyday/` on main, hand-checked below. Media must read the real result off the live calculator; if any value differs, tell marketing before rendering. All inputs are example numbers, not recommendations. The blanket result assumes rated watts for the hours entered and a blanket warms you while a heater warms a room, so say that. Thermostat saving is the Department of Energy rule of thumb, an estimate. No advice: describe the math only. The tipping calculator does not say what to tip; do not imply amounts are customary.

## Verified numbers

| Case | Exact inputs (input ids) | Real result |
|---|---|---|
| Blanket vs heater (defaults), reel, carousel 2 | watts 100, hours 3, nights 90, rate 0.17, heaterW 1500, heaterH 4 | 0.051 per night (about 5 cents); $4.59 per season; 27 kWh; heater $91.80 per season; heater costs $87.21 more |
| Christmas lights (defaults), carousel 3 | strings 10, watts 40, hours 6, days 45, rate 0.165, amps 15, other 0 | 400 W; 108 kWh; $17.82 season; $0.40 per day; limit 1,440 W; 1,040 W to spare; 36 strings fit |
| Christmas lights LED, carousel 4, X1 | strings 10, watts 7, hours 6, days 45, rate 0.165, amps 15, other 0 | 70 W; 18.9 kWh; $3.12 season |
| Thermostat setback (defaults), carousel 5 | bill 1200, unit f, setback 8, hours 8 | saves $96 a year; 8%; new bill $1,104 |
| Holiday tipping budget, carousel 6 | cleanN 1, cleanA 100, careN 1, careA 50, teachN 3, teachA 25, styleN 1, styleA 60, otherN 0, otherA 0, weeks 6, income 3000 | $285 total; 6 people; $47.50 a week; 9.5% of monthly income |

Hand-check: blanket 100 x 3 / 1000 = 0.3 kWh x 0.17 = 0.051; x 90 = 4.59; 27 kWh; heater 1500 x 4 / 1000 = 6 kWh x 0.17 = 1.02 x 90 = 91.80; gap 87.21. Lights: 10 x 40 = 400 W x 6 x 45 / 1000 = 108 kWh x 0.165 = 17.82; 17.82 / 45 = 0.396; limit 120 x 15 x 0.8 = 1440; 1440 - 400 = 1040; 1440 / 40 = 36. LED: 10 x 7 = 70 W x 6 x 45 / 1000 = 18.9 kWh x 0.165 = 3.1185. Thermostat: 8 F x 8 h / 8 = 8%; 1200 x 0.08 = 96; 1200 - 96 = 1104. Tips: 100 + 50 + 3 x 25 + 60 = 285; 285 / 6 = 47.50; 285 / 3000 = 0.095.

## 1. Reel / TikTok (about 13 s, 9:16)
Hook text (0 to 1.5 s): "my space heater costs *$91.80* a winter. my blanket costs *$4.59*. i am a cozy goblin"
Beats (one still each, reel-01 to reel-06):
1. 0 to 1.5 s, text card: "my space heater costs *$91.80* a winter. my blanket costs *$4.59*. i am a cozy goblin" (hook, no calculator yet)
2. 1.5 to 4 s, electric blanket inputs (form; defaults: 100 W, 3 h, 90 nights, $0.17/kWh, heater 1,500 W for 4 h): "the *setup*" / "100 w blanket, 3 hours a night, 90 nights, heater at 1,500 w for 4 h"
3. 4 to 7.5 s, result card (stage; same inputs): "the blanket is *5 cents* a night" / "$4.59 for the whole winter. my wallet said ok"
4. 7.5 to 10 s, chart (same inputs): "the heater said *hold my beer*" / "$91.80 for the same 90 nights"
5. 10 to 12 s, result card (stage; same inputs, shows the gap): "that gap is *$87.21*" / "a blanket warms you, a heater warms the room, so not apples to apples T_T"
6. 12 to 13.5 s, end card: "plug in *your* watts" / cappycalc.com/everyday/electric-blanket-cost
Audio mood: warm crackly fireplace-ish lo-fi bed, a soft "tick" on each number, a tiny comedic record-scratch on beat 4, no vocals (royalty-free or in-app trend, no named tracks).
Caption: a 100 w electric blanket on for 3 h a night at $0.17 per kWh is about 5 cents a night, $4.59 over 90 nights (27 kWh). a 1,500 w space heater for 4 h a night is $91.80 over the same nights. a blanket warms you and a heater warms the room, so it is a rough comparison. example inputs, real blankets cycle on and off. https://cappycalc.com/everyday/electric-blanket-cost/
Hashtags: #winter #cozy #relatable #heatingbill #math

## 2. Instagram carousel (6 slides, 4:5): "winter bills, but make it cozy"
1. Cover: "winter is expensive, here is *the cozy math* T_T" / "(example inputs, links in the caption)"
2. Electric blanket cost (results table, defaults, shows $4.59 and $91.80): "blanket: *$4.59* a winter" / "the 1,500 w heater for 4 h a night is $91.80 (blanket warms you, heater warms the room)"
3. Christmas lights (result card, defaults): "10 strings at 40 w = *$17.82* of lights" / "108 kwh over 45 days, my tree is a tiny power plant"
4. Christmas lights, LED (result card, watts 7): "same 10 strings at 7 w = *$3.12*" / "18.9 kwh, check the label on yours"
5. Thermostat setback (result card, defaults): "8 degrees down for 8 hours = *$96* a year" / "on a $1,200 heating bill. a rule of thumb, not a promise"
6. Holiday tipping budget (result card, income 3000): "my thank-you list is *$285*" / "6 people, set aside $47.50 a week for 6 weeks"
Caption: winter bills, example inputs, not advice. blanket: 100 w, 3 h, 90 nights at $0.17 per kWh is $4.59; a 1,500 w heater for 4 h is $91.80. lights: 10 strings x 40 w x 6 h x 45 days = 108 kWh = $17.82 at $0.165; at 7 w each, 18.9 kWh = $3.12. thermostat: 8 F for 8 h is about 8% of a $1,200 heating bill = $96 (DOE rule of thumb). tips: $100 + $50 + 3 x $25 + $60 = $285 (you choose every amount). https://cappycalc.com/everyday/electric-blanket-cost/ https://cappycalc.com/everyday/holiday-lights/ https://cappycalc.com/everyday/thermostat-setback/ https://cappycalc.com/everyday/holiday-tipping-budget/
Hashtags: #winter #holidayseason #relatable #calculator #heatingbill

## 3. X posts
X1 (with image x-1.png, holiday lights LED result card, watts 7): "10 strings of christmas lights, 6 h a night, 45 days, $0.165 per kWh: at 40 w each that is $17.82. at 7 w each it is $3.12. the wattage is on the box, go look. i made the calculator, free: https://cappycalc.com/everyday/holiday-lights/"
X2 (text only): "thermostat down 8 degrees for 8 hours = about 8% off a heating bill, per the dept of energy rule of thumb. on a $1,200 bill that is $96 a year. it is an estimate, your house will vary. i made this, free: https://cappycalc.com/everyday/thermostat-setback/"

## 4. Reddit draft
Subreddit: r/Frugal, as a plain reply in a thread about cutting heating or electric costs (not a standalone post). Rule to check: owner must re-read the current r/Frugal rules before posting; I could not read them from this environment, so assume self-promotion and link rules apply, post the math with no link, and only add the "I made this" line if the current rules and thread clearly allow it. Fallback if no such thread exists: skip Reddit today.
Draft: "The common rule of thumb (from the US Dept of Energy) is that turning the thermostat back about 7 to 10 F for 8 hours a day saves up to roughly 10% a year on heating, around 1% per degree. So with example numbers: an 8 F setback for 8 hours is 8%, and on a $1,200 annual heating bill that is $96. 12 F would hit the 10% cap, $120. It is a rough estimate, and if you have a heat pump big setbacks can trigger backup heat, so check what suits your system. Disclosure: I made a free calculator that does this sum, in case it helps: https://cappycalc.com/everyday/thermostat-setback/"

## Spare (not used today)
- Blanket, 60 W, 8 h, 120 nights, $0.20, heater 1,000 W for 6 h: $0.096 per night, $11.52 a season, 57.6 kWh; heater $144; gap $132.48. https://cappycalc.com/everyday/electric-blanket-cost/
- Thermostat, $1,200, 12 F, 8 h: saves $120, 10% (cap). https://cappycalc.com/everyday/thermostat-setback/
- Tips, 4 teachers at $10 and 2 others at $40, 4 weeks: $120 total, 6 people, $30 a week. https://cappycalc.com/everyday/holiday-tipping-budget/
