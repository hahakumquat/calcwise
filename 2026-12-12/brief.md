# Marketing brief 2026-12-12: "the money stuff nobody explained" (Social Security claiming age, Medicare Part B, Trump Account growth)

Lead calculator: https://cappycalc.com/finance/social-security-claiming-adjustment/ (reel, carousel slide 4, X2, Reddit). Also used: https://cappycalc.com/finance/medicare-part-b-annual-cost/ (reel beat 5, carousel slides 2 and 3, X2) and https://cappycalc.com/finance/trump-account-growth/ (carousel slides 5 and 6, X1).
Timing: Sat 2026-12-12. All three shipped in the last day on main (commits 80771a9, 3193a26, 29788cf). CMS announced the 2027 Part B premium and deductible in November, so "what does Medicare cost" is a live question. None of these appeared in an earlier brief. Angle: "adulting homework i keep putting off, but make it three numbers".
Status: owner posts manually. Nothing is auto-posted. Media renders from the live site.
Note: every number below was produced by running the real `compute()` of each calculator (tsx) and hand-checked. Media must read the same values off the live calculator; if any differ, tell marketing before rendering. All inputs are example numbers, not recommendations. Say "example", never "you will". The Part B defaults are the 2027 CMS standard premium ($209.40) and deductible ($292); your own notice may differ (surcharge for higher incomes, Medigap, Advantage). The Trump Account return is an assumption, not a forecast; rules and limits: check trumpaccounts.gov. No political take either way, the post is only the arithmetic.

## Verified numbers

| Case | Exact inputs (input ids) | Real result |
|---|---|---|
| Social Security, claim at 62 (reel 2 to 3, carousel 4, X2) | pia 2500, fra 804 (67, born 1960 or later), claimYears 62, claimMonths 0 | $1,750 a month; -30.00%; -$750 a month; $21,000 a year |
| Social Security, claim at 70 (reel 4, carousel 4) | same, claimYears 70 | $3,100 a month; +24.00%; +$600 a month; $37,200 a year |
| Social Security, claim at 67 (spare) | same, claimYears 67 | $2,500 a month; 0%; $30,000 a year |
| Medicare Part B, defaults (reel 5, carousel 2, X2) | premium 209.4, surcharge 0, deductible 292, spending 3000, coinsurance 20 | $3,346.40 a year; about $278.87 a month; premiums $2,512.80; deductible $292; coinsurance $541.60 |
| Medicare Part B, no care (carousel 3) | same, spending 0 | $2,512.80 a year; $209.40 a month; deductible and coinsurance $0 |
| Trump Account growth, defaults (carousel 5, X1) | seed 1000, contrib 2000, rate 7, years 18, infl 0 | balance $71,378; put in $37,000; growth $34,378 |
| Trump Account growth, seed only (carousel 6) | seed 1000, contrib 0, rate 7, years 18, infl 0 | balance $3,380 ($3,379.93); growth $2,380 |

Hand-check: SS at 62 with FRA 67 is 60 months early: first 36 at 5/9 of 1% = 20%, next 24 at 5/12 of 1% = 10%, so -30% and 2,500 x 0.70 = 1,750; at 70 it is 36 months late at 2/3 of 1% = 24%, so 2,500 x 1.24 = 3,100 (yearly 12 x 3,100 = 37,200; 12 x 1,750 = 21,000). Part B: 12 x 209.40 = 2,512.80; deductible 292; coinsurance 20% x (3,000 - 292) = 541.60; total 3,346.40; 3,346.40 / 12 = 278.87. Trump Account: 1,000 x 1.07^18 = 3,379.93; with $2,000 added at the end of each year the balance is 71,378.00; put in 1,000 + 18 x 2,000 = 37,000; growth 34,378.

## 1. Reel / TikTok (about 14 s, 9:16): "claiming social security at 62 is a vibe until you see the number"
Hook text (0 to 1.5 s): "me at 62: *'free money??'* the calculator: *-30%*"
Beats (one still each, reel-01 to reel-06):
1. 0 to 1.5 s, text card: "me at 62: *'free money??'* the calculator: *-30%*" (hook, no calculator)
2. 1.5 to 4 s, Social Security claiming age inputs (form; pia 2500, fra 67, claim 62 years 0 months): "example: a *$2,500* check at full age" / "say i start at 62"
3. 4 to 6.5 s, result card (stage; same inputs): "that's *$1,750* a month" / "-30%. and it stays that way. i'm cooked T_T"
4. 6.5 to 9 s, result card (stage; claimYears 70): "wait until 70: *$3,100* a month" / "+24%. same person, same job, different birthday party"
5. 9 to 11.5 s, result card (stage; Medicare Part B defaults, spending 3000): "and medicare part b is *$3,346.40* a year" / "$209.40 a month before i even see a doctor" (frame shows the total and premium rows)
6. 11.5 to 14 s, end card: "plug in *your* numbers" / cappycalc.com/finance/social-security-claiming-adjustment
Audio mood: slow, mildly ominous "financial adulthood" bed with a soft record-scratch on beat 3, then a hopeful little lift on beat 4 that goes flat on beat 5 (royalty-free or in-app trend, no named tracks).
Caption: example numbers, not advice. a $2,500 monthly benefit at full retirement age 67 is $1,750 if you claim at 62 (-30%, $21,000 a year) and $3,100 if you claim at 70 (+24%, $37,200 a year). that is only the reduction and credit math, it does not say which age is right for anyone. part b on top: the 2027 standard premium CMS announced is $209.40 a month, so with a $292 deductible and 20% coinsurance on $3,000 of care it is $3,346.40 a year. https://cappycalc.com/finance/social-security-claiming-adjustment/ https://cappycalc.com/finance/medicare-part-b-annual-cost/
Hashtags: #socialsecurity #medicare #retirementtok #moneytok #adulting

## 2. Instagram carousel (6 slides, 4:5): "three adulting numbers i avoided"
1. Cover: "three money numbers nobody explained to me *properly* T_T" / "(example inputs, links in the caption)"
2. Medicare Part B (result card, defaults, spending 3000): "medicare part b: *$3,346.40* a year" / "$2,512.80 premiums, $292 deductible, $541.60 coinsurance (2027 CMS numbers)"
3. Medicare Part B (result card, spending 0): "zero doctor visits and it is still *$2,512.80*" / "that's just the $209.40 a month premium. yours may differ"
4. Social Security claiming age (result card, pia 2500, fra 67, claim 62): "claim at 62: *$1,750* a month. at 70: *$3,100*" / "-30% vs +24% against full age (67). the math, not the answer" (use the claim 62 card; mention 70 in text)
5. Trump Account growth (result card, defaults): "$1,000 start + $2,000 a year, 18 years, 7%: *$71,378*" / "you put in $37,000. the rest, $34,378, is growth. 7% is an assumption, not a promise"
6. Trump Account growth (result card, contrib 0): "$1,000 left alone for 18 years at 7% is *$3,380*" / "the yearly top-ups did most of the work. check trumpaccounts.gov for the real rules"
Caption: three example sums, no advice. Part B 2027 standard premium $209.40 a month, $292 deductible, 20% coinsurance on $3,000 approved spending: $3,346.40 a year (your own notice may differ). Social Security: $2,500 at 67 becomes $1,750 at 62 and $3,100 at 70. Trump Account growth: $1,000 plus $2,000 a year for 18 years at an assumed 7% is about $71,378, of which $37,000 is what you put in. https://cappycalc.com/finance/medicare-part-b-annual-cost/ https://cappycalc.com/finance/social-security-claiming-adjustment/ https://cappycalc.com/finance/trump-account-growth/
Hashtags: #medicare #socialsecurity #compoundinterest #calculator #relatable

## 3. X posts
X1 (with image x-1.png, Trump Account growth result card, seed 1000, contrib 2000, rate 7, years 18, infl 0): "put in $1,000 and then $2,000 a year for 18 years at an assumed 7%: about $71,378. $37,000 of that is mine, $34,378 is growth. the 7% is a guess, not a promise. i made this calc, free: https://cappycalc.com/finance/trump-account-growth/"
X2 (text only): "claiming social security: a $2,500 check at 67 is $1,750 at 62 (-30%) and $3,100 at 70 (+24%). that is just the formula, not a recommendation. i made this calc, free: https://cappycalc.com/finance/social-security-claiming-adjustment/"

## 4. Reddit draft
Subreddit: r/retirement, as a plain reply in a thread asking how much early or late claiming changes Social Security, or what Medicare Part B costs (not a standalone post). Rule to check: owner must re-read the current r/retirement rules before posting; I could not read them from this environment. Assume self-promotion and link rules apply, so post the math with no link, and add the "I made this" line only if the current rules and the thread clearly allow it. Fallback if no such thread exists: skip Reddit today.
Draft: "The reduction is a fixed formula, so you can check it by hand. For someone with a full retirement age of 67, each month you claim early cuts the benefit by 5/9 of 1% for the first 36 months and 5/12 of 1% after that. Claiming at 62 is 60 months early: 36 x 5/9% = 20%, plus 24 x 5/12% = 10%, so 30% less. On a $2,500 full-age benefit that is $1,750 a month. Going the other way, each month after 67 up to 70 adds 2/3 of 1%, so 36 months is 24% and $3,100 a month. That only covers your own retirement benefit, and it says nothing about which age is right, which depends on health, other income, spouse and survivor benefits, and how long you live. Example numbers, not advice. Disclosure: I made a free calculator that does this with your own benefit and birth year, if useful: https://cappycalc.com/finance/social-security-claiming-adjustment/"

## Spare (not used today)
- Medicare Part B with $10,000 approved spending: $4,746.40 a year, about $395.53 a month; coinsurance $1,941.60. Run live first. https://cappycalc.com/finance/medicare-part-b-annual-cost/
- Trump Account growth with infl 2.5: same $71,378 balance, $45,765 in today's dollars (from the calculator; read it live). https://cappycalc.com/finance/trump-account-growth/
- Social Security at 67 (full age): $2,500, 0%, $30,000 a year.
