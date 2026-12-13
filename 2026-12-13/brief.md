# Marketing brief 2026-12-13: "december deadlines, but make it math" (gift return window, hosting cost per guest, HSA year-end tax savings)

Lead calculator: https://cappycalc.com/everyday/gift-return-deadline/ (reel beats 2 to 4, carousel slide 6, X2). Also used: https://cappycalc.com/everyday/holiday-hosting-cost-per-guest/ (reel beat 5, carousel slides 4 and 5, Reddit) and https://cappycalc.com/finance/hsa-fsa-savings/ (carousel slides 2 and 3, X1).
Timing: Sun 2026-12-13, 12 days to Dec 25 and 18 days to Dec 31. Return windows from Black Friday run out around now or in January, hosting season starts, and Dec 31 is the last day for payroll HSA/FSA elections to matter for 2026. Gift return and hosting cost shipped on main on 12-12 (commit dde9f2e), neither has had a brief. HSA/FSA only appeared in the 11-16 brief and was on the spare list since. Angle: "three december deadlines i keep ignoring".
Status: owner posts manually. Nothing is auto-posted. Media renders from the live site; if a number differs from the table, tell marketing before posting.
All inputs are example numbers, not recommendations. Say "example". Return policies differ by store (some count from delivery, some have holiday extensions): the calculator only does the date arithmetic and the posts say to read the store's own policy. HSA needs a qualifying high-deductible plan; the HSA example is a 2026 estimate with the standard deduction, a flat 5% state rate and no other income, not tax advice.

## Verified numbers (real `compute()` run with tsx, hand-checked)

| Case | Exact inputs (input ids) | Real result |
|---|---|---|
| Gift return, 30 days (reel 2 to 3, carousel 6, X2) | start 2026-12-01, window 30, extra 0, today 2026-12-13 | last day Thu, December 31, 2026; 18 days left; 30 days total |
| Gift return, holiday extension (reel 4) | start 2026-11-27, window 30, extra 31, today 2026-12-13 | last day Wed, January 27, 2027; 45 days left; 61 days total |
| Hosting 12 guests (reel 5, carousel 4, Reddit) | guests 12, food 18, drinks 9, fixed 65 | total $389; $32.42 per guest; food and drinks $324 |
| Hosting 8 guests (carousel 5) | guests 8, food 18, drinks 9, fixed 65 | total $281; $35.13 per guest ($35.125); food and drinks $216 |
| HSA via payroll (carousel 2, X1) | year 2026, coverage self, age55 off, hsa 4400, payroll on, fsa 0, salary 85000, status single, stateRate 5 | total tax saved $1,524.60 (federal $968, Social Security and Medicare $336.60, state $220); each $1 costs about $0.65; "Saves 35%" |
| HSA deposited yourself (carousel 3) | same, payroll off | $1,188 saved (federal $968, state $220, FICA $0); each $1 costs $0.73 |

Hand-check: Dec 1 + 30 days = Dec 31 (Thursday); from Dec 13 that is 18 days. Nov 27 + 61 days = Jan 27 (3 to Nov 30, 34 to Dec 31, 61 to Jan 27); from Dec 13 that is 18 + 27 = 45. Hosting: 12 x (18 + 9) = 324, plus 65 = 389, / 12 = 32.42; 8 x 27 = 216, plus 65 = 281, / 8 = 35.125. HSA: taxable 85,000 - 16,100 = 68,900 taxed 9,870; minus 4,400 gives 64,500 taxed 8,902; federal 968; FICA 4,400 x 7.65% = 336.60; state 5% x 4,400 = 220; total 1,524.60. Off payroll: 968 + 220 = 1,188.

## 1. Reel / TikTok (about 14 s, 9:16): "'i'll return it after the holidays' is a deadline, actually"
Hook text (0 to 1.5 s): "'i'll return it after the holidays' the store: *dec 31*"
Beats (one still each, reel-01 to reel-06):
1. 0 to 1.5 s, text card: "'i'll return it after the holidays' the store: *dec 31*" (hook, no calculator)
2. 1.5 to 4 s, gift return deadline inputs (form; start 2026-12-01, window 30, extra 0, today 2026-12-13): "example: bought it *dec 1*" / "store gives 30 days"
3. 4 to 6.5 s, result card (stage; same inputs): "last day to return: *thu, dec 31*" / "18 days left. 'after the holidays' is not a plan"
4. 6.5 to 9 s, result card (stage; start 2026-11-27, window 30, extra 31): "with a holiday extension: *jan 27*" / "45 days left. read your store's own policy, i'm just the date math"
5. 9 to 11.5 s, result card (stage; hosting 12 guests, food 18, drinks 9, fixed 65): "hosting 12 people: *$389*" / "$32.42 a head, before anyone asks for a second dessert"
6. 11.5 to 14 s, end card: "plug in *your* dates" / cappycalc.com/everyday/gift-return-deadline
Audio mood: relaxed, slightly frantic holiday-shopping bed (sleigh-bell-free, lo-fi), a tick-tock countdown sound under beats 3 to 4, an "oh no" sting on beat 5 (royalty-free or in-app trend, no named tracks).
Caption: example dates, check your own store's policy. a gift bought dec 1 with a 30 day return window has until thu, dec 31 (18 days from dec 13). with a 31 day holiday extension on a nov 27 purchase it is wed, jan 27. and if you host 12 people at $18 food and $9 drinks each plus $65 of extras, that is $389 or $32.42 a head. https://cappycalc.com/everyday/gift-return-deadline/ https://cappycalc.com/everyday/holiday-hosting-cost-per-guest/
Hashtags: #holidaytok #returns #moneytok #adulting #relatable

## 2. Instagram carousel (6 slides, 4:5): "three december numbers i was ignoring"
1. Cover: "three december numbers i was *ignoring* T_T" / "(example inputs, links in the caption)"
2. HSA tax savings (result card, payroll on): "a $4,400 hsa saves about *$1,524.60* in tax" / "example: $85k single, 5% state, via payroll. about $0.65 real cost per $1"
3. HSA tax savings (result card, payroll off): "deposit it yourself and it's *$1,188*" / "same example, no payroll: you lose the $336.60 social security and medicare part"
4. Hosting cost (result card, 12 guests): "hosting 12: *$389* total" / "$324 food and drinks plus $65 extras = $32.42 a head"
5. Hosting cost (result card, 8 guests): "hosting 8: *$35.13* a head" / "fewer guests, a higher cost per person. the $65 of extras doesn't shrink"
6. Gift return (result card, start 2026-12-01, window 30): "bought dec 1, 30 day window: *dec 31*" / "18 days left from dec 13. your store's policy decides the real date"
Caption: three example sums, not advice. HSA (needs a qualifying high-deductible plan): $4,400 through payroll on an $85,000 salary, single, 5% state tax, 2026 rules is about $1,524.60 saved, or $1,188 if you deposit it yourself. Hosting: 12 guests at $18 food and $9 drinks each plus $65 extras is $389, $32.42 a head. Gift returns: 30 days from Dec 1 is Dec 31. https://cappycalc.com/finance/hsa-fsa-savings/ https://cappycalc.com/everyday/holiday-hosting-cost-per-guest/ https://cappycalc.com/everyday/gift-return-deadline/
Hashtags: #hsa #holidaybudget #moneytok #calculator #adulting

## 3. X posts
X1 (with image x-1.png, HSA result card, inputs as above, payroll on): "example: a $4,400 hsa contribution through payroll, $85k salary, single, 5% state tax is about $1,524.60 less tax in 2026 ($1,188 if you deposit it yourself). needs a high-deductible plan. estimate, not tax advice. i made this calc, free: https://cappycalc.com/finance/hsa-fsa-savings/"
X2 (text only): "a gift bought dec 1 with a 30 day return window has until thu, dec 31. bought nov 27 with a 31 day holiday extension it is wed, jan 27. your store's own policy decides, this is only the date math. i made this calc, free: https://cappycalc.com/everyday/gift-return-deadline/"

## 4. Reddit draft
Subreddit: r/personalfinance, as a plain reply in a thread asking about the cost of hosting a holiday meal or how to budget it (not a standalone post). Rule to check: owner must re-read the current r/personalfinance rules before posting; I could not read them from this environment. Assume self-promotion and link rules apply, so give the math with no link and add the "I made this" line only if the rules and thread clearly allow it. Fallback if no such thread exists: skip Reddit today.
Draft: "It is easier to budget if you split it into the part that scales with guests and the part that doesn't. Example: food $18 and drinks $9 per guest is $27 a head. For 12 guests that is 12 x 27 = $324, then add $65 of decor, plates and other extras, so $389 total, or $32.42 per guest. For 8 guests it is 8 x 27 = $216 + $65 = $281, which is $35.13 a head, because the fixed extras are spread over fewer people. Decide the total you are comfortable with first, then work back to the per-head budget. Example numbers, swap in your own prices. Disclosure: I made a free calculator that does this sum, if useful: https://cappycalc.com/everyday/holiday-hosting-cost-per-guest/"

## Spare (not used today)
- Gift return deadline for a purchase on Oct 1, 30 days, checked on 2026-11-28: last day Sat, October 31, 2026, -28 days (already passed). Run live first.
- HSA 2027 family age 55+, salary 120000, single, stateRate 0, HSA and FSA capped: $13,500 contributions, $4,002.75 saved.
