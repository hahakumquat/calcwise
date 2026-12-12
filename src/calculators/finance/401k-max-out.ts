import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { CATCHUP_401K, CURRENCY, LIMIT_401K, money, pct, TAX_YEAR } from '../../lib/helpers/finance';

const PERIODS: Record<string, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };

/** Employee elective-deferral limits by plan year. 2026: IRS Notice 2025-67. 2027: IRS Notice 2026-66 (per IRS newsroom release). */
const LIMITS: Record<string, { base: number; catchup: number; catchup6063: number }> = {
  '2026': { base: LIMIT_401K, catchup: CATCHUP_401K, catchup6063: 11250 },
  '2027': { base: 25500, catchup: 8500, catchup6063: 11750 },
};

export default defineCalculator({
  slug: '401k-max-out',
  title: '401(k) Max-Out Calculator',
  seoTitle: '401(k) Max-Out Calculator: Per Paycheck',
  category: 'finance',
  description: `How much to contribute per paycheck to max out your ${TAX_YEAR} 401(k) by Dec 31. See the dollar and percent amount, with a chart of your path.`,
  keywords: ['max out 401k', '401k per paycheck', 'how much to contribute to 401k', `401k contribution limit ${TAX_YEAR}`, '401k catch-up', '401k year end'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    {
      id: 'year',
      label: 'Plan year',
      type: 'select',
      segmented: true,
      default: '2026',
      options: [
        { value: '2026', label: '2026' },
        { value: '2027', label: '2027' },
      ],
      info: 'Which calendar year\'s IRS limit to use. Pick 2027 to plan a January start; the paychecks-left count should then be the paychecks you will get in 2027.',
    },
    { id: 'salary', label: 'Annual gross salary', type: 'number', prefix: '$', default: 85000, min: 0, step: 1000, info: 'Your yearly pay before taxes. Used to show the plan as a percent of each paycheck.' },
    {
      id: 'frequency',
      label: 'Pay frequency',
      type: 'select',
      default: 'biweekly',
      options: [
        { value: 'weekly', label: 'Weekly (52)' },
        { value: 'biweekly', label: 'Every two weeks (26)' },
        { value: 'semimonthly', label: 'Twice a month (24)' },
        { value: 'monthly', label: 'Monthly (12)' },
      ],
      info: 'How often you are paid. It sets how big each paycheck is, so it changes the percent you need.',
    },
    { id: 'ytd', label: 'Contributed so far this year', type: 'number', prefix: '$', default: 15000, min: 0, step: 500, info: 'Your year-to-date 401(k) total from your latest pay stub or plan website. Count your own pre-tax and Roth contributions, not your employer match.' },
    { id: 'left', label: 'Paychecks left this year', type: 'number', default: 6, min: 0, max: 60, step: 1, help: 'Roughly 6 if you are paid every two weeks in mid-November.', info: 'Count only paychecks that will arrive on or before Dec 31 (a paycheck dated Jan 2 belongs to next year). Ask payroll if unsure.' },
    {
      id: 'age',
      label: 'Your age this year',
      type: 'select',
      segmented: true,
      default: 'under50',
      options: [
        { value: 'under50', label: 'Under 50' },
        { value: '50plus', label: '50-59 or 64+' },
        { value: '60to63', label: '60 to 63' },
      ],
      info: 'If you turn 50 any time this year you qualify for the catch-up contribution. If you are 60, 61, 62 or 63 at any time this year (age at Dec 31), a higher catch-up applies. At 64 and older the regular catch-up applies again.',
    },
    { id: 'current', label: 'Current contribution rate', type: 'number', suffix: '% of pay', min: 0, max: 100, step: 0.5, optional: true, info: 'Optional. The percent of each paycheck you contribute now. Leave blank to skip the "current pace" comparison.' },
    { id: 'ficaWages', label: 'Last year\'s Social Security wages from this employer', type: 'number', prefix: '$', min: 0, step: 1000, optional: true, info: 'Optional. Box 3 (or Box 1) of last year\'s W-2 from the employer that sponsors this plan. If it is above the threshold below and you are catching up, the catch-up must be Roth. Leave blank to skip.' },
    { id: 'rothThreshold', label: 'Roth catch-up wage threshold', type: 'number', prefix: '$', default: 150000, min: 0, step: 1000, help: 'Indexed yearly; check the IRS notice for your year.', info: 'Under SECURE 2.0 section 603, catch-ups must be Roth if your prior-year wages from the employer were above this amount. It is indexed yearly, so check the IRS notice for your year. Only used when you enter wages above.' },
    { id: 'rate', label: 'Your marginal tax rate', type: 'number', suffix: '%', default: 24, min: 0, max: 60, step: 1, info: 'Your federal income tax bracket. Used to estimate the deduction you give up when the catch-up has to be Roth.' },
  ],
  outputs: [
    { id: 'perPaycheck', label: 'Needed per paycheck', format: 'currency', primary: true, info: 'The dollar amount to contribute from each remaining paycheck to land exactly on the limit by Dec 31.' },
    { id: 'pctNeeded', label: 'Share of each paycheck', format: 'percent', precision: 1, info: 'That amount divided by your gross pay per paycheck. Set this percentage in your plan website.' },
    { id: 'room', label: 'Room left under the limit', format: 'currency', info: 'The limit for you this year minus what you have already put in.' },
    { id: 'limit', label: 'Your limit this year', format: 'currency', info: 'The IRS employee limit, plus the age 50+ catch-up if you chose it.' },
    { id: 'reachable', label: 'Can you get there by Dec 31?', format: 'text', info: '"Yes" or "No". "No" means even 100% of your remaining paychecks is not enough.' },
    { id: 'projected', label: 'Year-end total at your current pace', format: 'currency', info: 'What you would have contributed by Dec 31 if you keep your current rate. Capped at your limit.' },
    { id: 'rothCatchup', label: 'Catch-up that must be Roth', format: 'currency', info: 'Your catch-up amount, shown only when you enter last year\'s wages and they are above the threshold. Otherwise 0.' },
    { id: 'taxNow', label: 'Deduction given up this year', format: 'currency', info: 'Roth catch-up times your marginal rate: the tax you would have saved up front with a pre-tax contribution. Estimate only.' },
    { id: 'gap', label: 'Left on the table at current pace', format: 'currency', info: 'Limit minus projected year-end total, never below zero. Blank when you leave the current rate empty.' },
  ],
  compute: (v) => {
    const salary = num(v.salary);
    const ytd = num(v.ytd);
    const leftRaw = num(v.left);
    const current = num(v.current);
    if (salary === null || salary <= 0 || ytd === null || ytd < 0 || leftRaw === null || leftRaw < 0) return { perPaycheck: null };
    if (current !== null && current < 0) return { perPaycheck: null };
    if (current !== null && current > 100) return { perPaycheck: null, error: 'Contribution rate cannot be over 100%.' };

    const ficaWages = num(v.ficaWages);
    const thresholdIn = num(v.rothThreshold);
    const rateIn = num(v.rate);
    if ((ficaWages !== null && ficaWages < 0) || (thresholdIn !== null && thresholdIn < 0) || (rateIn !== null && (rateIn < 0 || rateIn > 100))) return { perPaycheck: null };
    const threshold = thresholdIn ?? 150000;
    const rate = rateIn ?? 24;

    const left = Math.floor(leftRaw);
    const periods = PERIODS[String(v.frequency)] ?? 26;
    const yr = String(v.year) === '2027' ? '2027' : '2026';
    const lim = LIMITS[yr];
    const plus50 = v.age === '50plus' || v.age === '60to63';
    const catchup = v.age === '60to63' ? lim.catchup6063 : plus50 ? lim.catchup : 0;
    const limit = lim.base + catchup;
    const mustRoth = ficaWages !== null && ficaWages > threshold && catchup > 0;
    const rothCatchup = mustRoth ? catchup : 0;
    const taxNow = (rothCatchup * rate) / 100;
    const room = Math.max(0, limit - ytd);
    const perPaycheck: number | null = left > 0 ? room / left : room > 0 ? null : 0;
    const grossPer = salary / periods;
    const pctNeeded = perPaycheck !== null ? perPaycheck / grossPer : null;
    const reachable = room === 0 || (left > 0 && pctNeeded !== null && pctNeeded <= 1);
    const overBy = Math.max(0, ytd - limit);

    const currentPer = current !== null ? (current / 100) * grossPer : null;
    const currentEnd = currentPer !== null ? ytd + currentPer * left : null;
    const shortfall = currentEnd !== null ? Math.max(0, limit - currentEnd) : null;
    const projected = currentEnd !== null ? Math.min(limit, currentEnd) : null;

    let tone: 'good' | 'ok' | 'warn' | 'bad';
    let badge: string;
    if (ytd >= limit) { tone = 'good'; badge = 'Already maxed out'; }
    else if (left === 0) { tone = 'bad'; badge = 'Out of paychecks'; }
    else if (pctNeeded! > 1) { tone = 'bad'; badge = "Can't get there"; }
    else if (pctNeeded! > 0.5) { tone = 'bad'; badge = 'Steep climb'; }
    else if (pctNeeded! > 0.3) { tone = 'warn'; badge = 'Doable, but tight'; }
    else if (pctNeeded! > 0.15) { tone = 'ok'; badge = 'Very doable'; }
    else { tone = 'good'; badge = 'Easy win'; }

    let note: string;
    if (ytd >= limit) {
      note = ytd > limit
        ? `You are ${money(overBy, 0)} over the limit. Contact your plan; excess deferrals usually must be withdrawn by April 15 to avoid double taxation. Estimate only, not tax advice.`
        : `You have already reached the ${yr} limit of ${money(limit, 0)}. Check your plan stops your deferrals so you do not exceed it.`;
    } else if (left === 0) {
      note = 'No paychecks left this year, so a normal payroll change cannot add more. Some plans allow a lump sum from a bonus; ask HR.';
    } else if (pctNeeded! > 1) {
      note = 'Even 100% of your remaining paychecks is not enough. A year-end bonus election may help, if your plan allows it.';
    } else {
      note = `Contribute ${money(perPaycheck!)} per paycheck (${pct(pctNeeded!, 1)} of gross) for the remaining ${left} paychecks. Estimate; check your plan's rules, and spread it out evenly in case your employer match is calculated per paycheck.`;
    }

    const rothNote = mustRoth
      ? ` Your prior-year wages of ${money(ficaWages!, 0)} are over the ${money(threshold, 0)} threshold, so your ${money(catchup, 0)} catch-up must go in as Roth if your plan offers it (if it has no Roth option, the catch-up may not be allowed). That gives up about ${money(taxNow, 0)} of deduction at ${rate}%.`
      : '';
    note += rothNote;

    const steps = [
      plus50
        ? `Your ${yr} limit = ${money(lim.base, 0)} + ${money(catchup, 0)} catch-up = ${money(limit, 0)}`
        : `Your ${yr} limit = ${money(lim.base, 0)}`,
      `Room left = limit - contributed so far = ${money(limit, 0)} - ${money(ytd, 0)} = ${money(room, 0)}`,
    ];
    if (perPaycheck !== null) {
      steps.push(`Per paycheck = ${money(room, 0)} / ${left} = ${money(perPaycheck)}`);
      steps.push(`Gross per paycheck = ${money(salary, 0)} / ${periods} = ${money(grossPer)}, so the plan is ${pct(pctNeeded!, 1)}`);
    }
    if (current !== null && currentEnd !== null && shortfall !== null) {
      steps.push(`At ${current}% you will reach about ${money(Math.min(limit, currentEnd), 0)} by Dec 31, leaving ${money(shortfall, 0)} of room unused.`);
    }

    if (mustRoth) steps.push(`Roth catch-up = ${money(catchup, 0)} (wages ${money(ficaWages!, 0)} > ${money(threshold, 0)}); deduction given up = ${money(catchup, 0)} x ${rate}% = ${money(taxNow, 0)}`);

    const out = {
      perPaycheck,
      rothCatchup,
      taxNow,
      pctNeeded,
      room,
      limit,
      reachable: reachable ? 'Yes' : 'No',
      projected,
      gap: shortfall,
      tone,
      badge,
      note,
      steps,
    };
    if (perPaycheck === null || left < 1) return out;

    const x = Array.from({ length: left + 1 }, (_, k) => k);
    const series: { name: string; values: number[] }[] = [{ name: 'Max-out plan', values: x.map((k) => ytd + k * perPaycheck) }];
    if (currentPer !== null) series.push({ name: 'Current pace', values: x.map((k) => Math.min(limit, ytd + k * currentPer)) });
    series.push({ name: 'Limit', values: x.map(() => limit) });
    const line: ChartSpec = {
      type: 'line',
      title: 'Your path to the limit',
      x,
      xLabel: 'Paychecks from now',
      xFormat: { format: 'integer' },
      yLabel: 'Contributed',
      yFormat: CURRENCY,
      series,
      markers: [{ x: left, label: 'Dec 31' }],
    };
    const charts: ChartSpec[] = [line];
    if (perPaycheck > 0 && pctNeeded !== null) {
      const share = pctNeeded * 100;
      charts.push({
        type: 'scale',
        title: 'How hard is it?',
        min: 0,
        max: 100,
        value: Math.min(100, share),
        valueLabel: `${Math.round(share)}% of each paycheck`,
        bands: [
          { from: 0, to: 15, label: 'Easy', tone: 'good' },
          { from: 15, to: 30, label: 'Very doable', tone: 'ok' },
          { from: 30, to: 50, label: 'Tight', tone: 'warn' },
          { from: 50, to: 100, label: 'Steep', tone: 'bad' },
        ],
        format: { format: 'number', suffix: '%' },
      });
    }
    return { ...out, chart: charts };
  },
  content: {
    formula: [
      'Room = limit - contributed so far',
      'Per paycheck = room / paychecks left',
      'Share of pay = per paycheck / (annual salary / pay periods per year)',
    ],
    body: [
      `The IRS caps what you can put into a 401(k) from your own pay each calendar year: ${money(LIMIT_401K, 0)} for ${TAX_YEAR}, plus ${money(CATCHUP_401K, 0)} more if you are 50 or older. It resets on January 1 and applies to you as a person, across all your jobs, not to each plan.`,
      'The planner takes what is left under your limit and divides it by the paychecks left this year. Check the paycheck count carefully; it is the number most people get wrong. Then it shows that dollar amount as a share of each paycheck, which is the percent you would set on your plan website.',
      'Spreading the amount evenly keeps you eligible for the employer match on every paycheck. Some plans only match per paycheck, so cramming it all into the last two checks can cost you free money. Contributions from your own pay do not include the match.',
    ],
    sections: [
      {
        heading: 'Catch-up contributions if you are 50 or older',
        paragraphs: [
          `If you turn 50 at any point in ${TAX_YEAR}, you can add a ${money(CATCHUP_401K, 0)} catch-up on top of the base limit, for a total of ${money(LIMIT_401K + CATCHUP_401K, 0)}. Choose "50 or older" above to include it. `,
          `If you are 60, 61, 62 or 63 at any time during the year, a higher "super catch-up" replaces the regular one: ${money(LIMITS['2026'].catchup6063, 0)} in 2026 (total ${money(LIMIT_401K + LIMITS['2026'].catchup6063, 0)}) and ${money(LIMITS['2027'].catchup6063, 0)} in 2027 (total ${money(LIMITS['2027'].base + LIMITS['2027'].catchup6063, 0)}). Choose "60 to 63" above. The 2027 base limit is ${money(LIMITS['2027'].base, 0)} with a regular catch-up of ${money(LIMITS['2027'].catchup, 0)}. Your plan must offer catch-up contributions, and high earners may be required to make them as Roth, so check your plan.`,
        ],
      },
      {
        heading: 'Traditional vs Roth: does it change the limit?',
        paragraphs: [
          'No. The limit is the same for both and shared between them. Traditional contributions lower this year\'s taxable income, while Roth contributions do not. To see how a change affects your paycheck, try the take-home pay calculator.',
        ],
      },
      {
        heading: 'How to change your contribution',
        paragraphs: [
          'Log in to your plan website or HR portal. Set a percent or a dollar amount per paycheck. Confirm the change takes effect before your next paycheck; some changes take one to two pay cycles, so do it early.',
        ],
      },
    ],
    faq: [
      { q: 'Does the 401(k) limit include my employer match?', a: `No. The ${money(LIMIT_401K, 0)} limit covers your own deferrals; the match is on top. A separate, higher overall limit covers you plus your employer, and this calculator does not use it.` },
      { q: 'Is the limit per job or per person?', a: 'Per person across all 401(k), 403(b) and similar plans in a calendar year. Add up your year-to-date contributions from all jobs before entering them.' },
      { q: 'What happens if I contribute more than the limit?', a: 'Excess deferrals are generally taxed in the year contributed, and unless withdrawn by April 15 of the next year they are taxed again when withdrawn. Contact your plan administrator. This is an estimate, not tax advice.' },
      { q: 'When does the limit reset?', a: 'On January 1. It is per calendar year, regardless of your fiscal or plan year.' },
      { q: 'How many paychecks do I have left?', a: 'Count paychecks that will be paid on or before Dec 31, not period end dates. Biweekly payers sometimes have 27 paychecks in a year, and monthly payers in mid-November usually have 2 left (Nov 30 and Dec 31) if paid at month end.' },
      { q: 'How much per paycheck do I need with the default inputs?', a: `With an $85,000 salary paid every two weeks, $15,000 contributed and 6 paychecks left, you have ${money(LIMIT_401K - 15000, 0)} of room. That is $1,583.33 per paycheck, or 48.4% of each $3,269.23 gross paycheck.` },
      { q: 'Should I stop contributing once I hit the limit?', a: 'Plans often stop automatically, and some employers stop matching when you hit the limit early. Spread the contributions evenly through the year to keep the full match.' },
      { q: 'What is the 60 to 63 super catch-up?', a: `If you are 60, 61, 62 or 63 at any time in the year, your catch-up is higher than the regular one: ${money(LIMITS['2026'].catchup6063, 0)} in 2026 and ${money(LIMITS['2027'].catchup6063, 0)} in 2027. With the 2027 base limit that is ${money(LIMITS['2027'].base + LIMITS['2027'].catchup6063, 0)}. At 64 it goes back to the regular ${money(LIMITS['2027'].catchup, 0)} catch-up in 2027.` },
      { q: 'Who has to make catch-up contributions as Roth?', a: 'Under SECURE 2.0 section 603, if your Social Security wages from the employer sponsoring the plan were above the threshold in the prior calendar year ($150,000 in this calculator by default; it is indexed yearly, so check the IRS notice for your year), your catch-up contributions must be Roth. Wages from other employers do not count. Enter last year\'s wages above to see how much that is and the deduction you give up at your tax rate.' },
      { q: 'What if my plan has no Roth option?', a: 'If you are over the wage threshold and your plan does not offer Roth contributions, you generally cannot make catch-up contributions at all. Your regular limit still applies. Ask your plan administrator.' },
      { q: 'Does the catch-up count if I turn 50 late in the year?', a: 'Yes, if you turn 50 at any point in the calendar year.' },
    ],
    sources: [
      { label: 'IRS: 401(k) limit increases to $25,500 for 2027, IRA limit remains $7,500 (Notice 2026-66)', url: 'https://www.irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500' },
      { label: 'IRS: 401(k) limit increases to $24,500 for 2026, IRA limit increases to $7,500', url: 'https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500' },
      { label: 'KPMG summary of IRS Notice 2025-67 (increased retirement plan contribution limits for 2026)', url: 'https://kpmg.com/us/en/taxnewsflash/news/2025/11/notice-2025-67-increased-retirement-plan-contribution-limits-2026.html' },
    ],
  },
  related: ['roth-vs-traditional', 'take-home-pay', 'retirement', 'income-tax', 'savings-goal', 'fire-number'],
  examples: [
    // limit 24500, room 24500-15000 = 9500, 9500/6 = 1583.3333; gross/paycheck 85000/26 = 3269.2308; 1583.3333/3269.2308 = 0.484314
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 15000, left: 6, age: 'under50', current: null },
      expect: { room: 9500, limit: 24500, perPaycheck: 1583.333333, pctNeeded: 0.484314, reachable: 'Yes', badge: 'Doable, but tight', tone: 'warn' },
    },
    // 2027, salary 85000, ytd 0, 26 paychecks: room 25500; 25500/26 = 980.769231; gross 3269.2308; share 25500/85000 = 0.30
    {
      values: { year: '2027', salary: 85000, frequency: 'biweekly', ytd: 0, left: 26, age: 'under50', current: null },
      expect: { limit: 25500, room: 25500, perPaycheck: 980.769231, pctNeeded: 0.3 },
    },
    // 2027 age 60-63: 25500 + 11750 = 37250; /26 = 1432.692308
    {
      values: { year: '2027', salary: 85000, frequency: 'biweekly', ytd: 0, left: 26, age: '60to63', current: null },
      expect: { limit: 37250, room: 37250, perPaycheck: 1432.692308 },
    },
    // 2027 age 50+: 25500 + 8500 = 34000
    {
      values: { year: '2027', salary: 85000, frequency: 'biweekly', ytd: 0, left: 26, age: '50plus', current: null },
      expect: { limit: 34000 },
    },
    // 2026 age 60-63: 24500 + 11250 = 35750; room 35750-15000 = 20750
    {
      values: { year: '2026', salary: 85000, frequency: 'biweekly', ytd: 15000, left: 6, age: '60to63', current: null },
      expect: { limit: 35750, room: 20750 },
    },
    // limit 24500+8000 = 32500, room 7500, /6 = 1250, 1250/3269.2308 = 0.382353
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 25000, left: 6, age: '50plus', current: null },
      expect: { limit: 32500, room: 7500, perPaycheck: 1250, pctNeeded: 0.382353 },
    },
    // ytd 26000 > 24500: room 0, per paycheck 0
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 26000, left: 6, age: 'under50', current: null },
      expect: { room: 0, perPaycheck: 0, tone: 'good', badge: 'Already maxed out' },
    },
    // room 24500 / 2 = 12250; gross/paycheck 60000/12 = 5000; 12250/5000 = 2.45
    {
      values: { salary: 60000, frequency: 'monthly', ytd: 0, left: 2, age: 'under50', current: null },
      expect: { perPaycheck: 12250, pctNeeded: 2.45, reachable: 'No', badge: "Can't get there", tone: 'bad' },
    },
    // projected 15000 + 0.10 * 3269.2308 * 6 = 16961.538; gap 24500 - 16961.538 = 7538.462
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 15000, left: 6, age: 'under50', current: 10 },
      expect: { projected: 16961.538, gap: 7538.462 },
    },
    // 2026 age 60-63, catch-up 11250, wages 200000 > 150000: rothCatchup 11250; taxNow 11250 x 24 / 100 = 2700
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 15000, left: 6, age: '60to63', current: null, ficaWages: 200000, rothThreshold: 150000, rate: 24 },
      expect: { rothCatchup: 11250, taxNow: 2700 },
    },
    // age 50+, catch-up 8000: 8000 x 24 / 100 = 1920
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 15000, left: 6, age: '50plus', current: null, ficaWages: 200000, rothThreshold: 150000, rate: 24 },
      expect: { rothCatchup: 8000, taxNow: 1920 },
    },
    // wages 120000 <= 150000: no Roth requirement
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 15000, left: 6, age: '50plus', current: null, ficaWages: 120000, rothThreshold: 150000, rate: 24 },
      expect: { rothCatchup: 0, taxNow: 0 },
    },
    // under 50: no catch-up, so nothing to make Roth
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 15000, left: 6, age: 'under50', current: null, ficaWages: 200000, rothThreshold: 150000, rate: 24 },
      expect: { rothCatchup: 0, taxNow: 0 },
    },
    // no paychecks left but room remains: no divide by zero
    {
      values: { salary: 85000, frequency: 'biweekly', ytd: 15000, left: 0, age: 'under50', current: null },
      expect: { room: 9500, reachable: 'No', badge: 'Out of paychecks', tone: 'bad' },
    },
  ],
});
