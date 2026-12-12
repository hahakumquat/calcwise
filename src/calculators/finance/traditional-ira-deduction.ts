import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { money, TAX_YEAR } from '../../lib/helpers/finance';

/** 2026 IRA limits (IRS Notice 2025-67; same figures as the roth-ira calculator). */
const IRA_LIMIT = 7500;
const IRA_CATCHUP = 1100;

/** 2026 traditional IRA deduction phase-out ranges by MAGI (IRS Notice 2025-67, Pub. 590-A). */
const RANGES = {
  single: { lower: 81000, upper: 91000, name: 'Single or head of household, covered by a workplace plan' },
  mfjYou: { lower: 129000, upper: 149000, name: 'Married filing jointly, you are covered by a workplace plan' },
  mfjSpouse: { lower: 242000, upper: 252000, name: 'Married filing jointly, only your spouse is covered' },
  mfs: { lower: 0, upper: 10000, name: 'Married filing separately, you or your spouse covered (lived together)' },
} as const;

/** Deduction limit after the phase-out (IRS Pub 590-A worksheet rule). */
function deductLimit(base: number, magi: number, lower: number, upper: number) {
  if (magi <= lower) return base;
  if (magi >= upper) return 0;
  const reduced = base - (base * (magi - lower)) / (upper - lower);
  const rounded = Math.ceil(reduced / 10 - 1e-9) * 10; // round UP to the next $10
  return Math.max(rounded, 200); // a limit above $0 is never below $200
}

export default defineCalculator({
  slug: 'traditional-ira-deduction',
  title: 'Traditional IRA Deduction Calculator',
  seoTitle: 'Traditional IRA Deduction Phase-Out Calculator',
  category: 'finance',
  description: `See how much of your ${TAX_YEAR} traditional IRA contribution you can deduct when you or your spouse has a workplace plan, from MAGI and filing status.`,
  keywords: ['traditional ira deduction calculator', 'ira deduction phase out', 'is my ira contribution deductible', 'traditional ira income limits 2026', 'ira deduction limit with 401k', 'deductible ira contribution'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'status', label: 'Filing status', type: 'select', options: [{ value: 'single', label: 'Single or head of household' }, { value: 'mfj', label: 'Married filing jointly' }, { value: 'mfs', label: 'Married filing separately' }], default: 'single', info: 'Your tax filing status for the year. Head of household uses the same ranges as single.' },
    { id: 'cover', label: 'Covered by a workplace retirement plan?', type: 'select', options: [{ value: 'you', label: 'Yes, I am covered' }, { value: 'none', label: 'No, not covered' }], default: 'you', showWhen: { input: 'status', is: 'single' }, info: 'Covered means you took part in a 401(k), 403(b), pension or similar plan at work this year. Box 13 of your W-2 is ticked if so. If you are not covered, your IRA is fully deductible.' },
    { id: 'coverSep', label: 'Who is covered by a workplace plan?', type: 'select', options: [{ value: 'you', label: 'I am covered (spouse may be too)' }, { value: 'spouse', label: 'Only my spouse is covered' }, { value: 'none', label: 'Neither of us' }], default: 'you', showWhen: { input: 'status', is: 'mfs' }, info: 'If you are covered at work, the range applies even if your spouse is covered too.' },
    { id: 'apart', label: 'I lived apart from my spouse all year', type: 'toggle', default: false, showWhen: { input: 'status', is: 'mfs' }, info: 'If you and your spouse did not live together at any time during the year, you use the single filer rules instead of the $0 to $10,000 range.' },
    { id: 'coverJoint', label: 'Who is covered by a workplace plan?', type: 'select', options: [{ value: 'you', label: 'I am covered (spouse may be too)' }, { value: 'spouse', label: 'Only my spouse is covered' }, { value: 'none', label: 'Neither of us' }], default: 'you', showWhen: { input: 'status', is: 'mfj' }, info: 'If you are covered at work, the lower range applies even if your spouse is covered too. If only your spouse is covered, a much higher range applies.' },
    { id: 'magi', label: 'Modified adjusted gross income (MAGI)', type: 'number', prefix: '$', default: 86000, min: 0, step: 1000, info: 'For this test, your adjusted gross income with a few items added back, such as student loan interest and the IRA deduction itself. For most people it is close to AGI. For a joint return, use the combined income.' },
    { id: 'limit', label: 'IRA contribution limit', type: 'number', prefix: '$', default: IRA_LIMIT, min: 0, step: 100, info: `The most you contributed to your traditional IRA, up to the ${TAX_YEAR} limit of ${money(IRA_LIMIT, 0)}. Enter a smaller amount if that is all you put in; turn on the switch below to add the catch-up.` },
    { id: 'catchUp', label: `I am 50 or older (add ${money(IRA_CATCHUP, 0)} catch-up)`, type: 'toggle', default: false, info: `People aged 50 or over by the end of the year can contribute ${money(IRA_CATCHUP, 0)} more. It is added to the amount above.` },
  ],
  outputs: [
    { id: 'deductible', label: 'Deductible amount', format: 'currency', primary: true, info: 'The part of your traditional IRA contribution you can deduct from your taxable income.' },
    { id: 'nonDeductible', label: 'Non-deductible amount', format: 'currency', info: 'The rest of the contribution. It is still allowed, but you get no deduction. Track it on Form 8606 so it is not taxed again later.' },
    { id: 'share', label: 'Share deductible', format: 'percent', precision: 1, info: 'Deductible amount divided by your total contribution.' },
    { id: 'range', label: 'Phase-out range applied', format: 'text', info: 'The MAGI range used for your filing status and plan coverage. Below it you deduct everything; above it nothing.' },
  ],
  compute: (v) => {
    const magi = num(v.magi);
    const entered = num(v.limit);
    if (magi === null || entered === null) return { deductible: null };
    if (magi < 0 || entered < 0) return { deductible: null, error: 'Amounts cannot be negative.' };
    const status = v.status === 'mfj' ? 'mfj' : v.status === 'mfs' ? 'mfs' : 'single';
    const catchUp = v.catchUp === 'on';
    const contribution = entered + (catchUp ? IRA_CATCHUP : 0);

    let r: { lower: number; upper: number; name: string } | null;
    if (status === 'mfj') r = v.coverJoint === 'none' ? null : v.coverJoint === 'spouse' ? RANGES.mfjSpouse : RANGES.mfjYou;
    else if (status === 'mfs') {
      if (v.apart === 'on') r = v.coverSep === 'you' ? RANGES.single : null; // lived apart: single rules; a covered spouse alone does not limit you
      else r = v.coverSep === 'none' ? null : RANGES.mfs; // lived together: 0-10,000 if you or your spouse is covered
    } else r = v.cover === 'none' ? null : RANGES.single;

    const deductible = r ? Math.min(contribution, deductLimit(contribution, magi, r.lower, r.upper)) : contribution;
    const nonDeductible = contribution - deductible;
    const share = contribution > 0 ? deductible / contribution : 1;

    let tone: 'good' | 'ok' | 'bad';
    let badge: string;
    let incomeText: string;
    if (!r) { tone = 'good'; badge = 'Fully deductible'; incomeText = 'Neither you nor your spouse (if any) is covered by a workplace plan, so there is no income limit on the deduction.'; }
    else if (magi <= r.lower) { tone = 'good'; badge = 'Fully deductible'; incomeText = `Your MAGI is at or below ${money(r.lower, 0)}, the start of the range, so the full contribution is deductible.`; }
    else if (magi >= r.upper) { tone = 'bad'; badge = 'Not deductible'; incomeText = `Your MAGI is at or above ${money(r.upper, 0)}, the end of the range, so none of it is deductible.`; }
    else { tone = 'ok'; badge = 'Partly deductible'; incomeText = `Your MAGI is inside the ${money(r.lower, 0)} to ${money(r.upper, 0)} range, which cuts the deductible part to ${money(deductible, 0)}.`; }

    const charts: ChartSpec[] = [];
    if (r && contribution > 0) {
      const w = r.upper - r.lower;
      const x0 = Math.max(0, Math.min(r.lower - w / 2, magi));
      const x1 = Math.max(r.upper + w / 2, magi);
      const xs: number[] = [];
      for (let i = 0; i <= 60; i++) xs.push(Math.round(x0 + ((x1 - x0) * i) / 60));
      for (const k of [r.lower, r.upper, magi]) if (!xs.includes(k)) xs.push(k);
      xs.sort((a, b) => a - b);
      charts.push({
        type: 'line',
        title: 'Deductible amount by MAGI',
        x: xs,
        xLabel: 'MAGI',
        xFormat: { format: 'currency' },
        yFormat: { format: 'currency' },
        series: [{ name: 'Deductible', values: xs.map((m) => Math.min(contribution, deductLimit(contribution, m, r.lower, r.upper))) }],
        markers: [{ x: magi, label: 'You' }],
      });
    } else {
      charts.push({
        type: 'donut',
        title: 'Your contribution',
        slices: [{ label: 'Deductible', value: deductible }, { label: 'Non-deductible', value: nonDeductible }].filter((s) => s.value > 0),
        format: { format: 'currency' },
      });
    }

    const steps = r
      ? [
          `Contribution: ${money(entered, 0)}${catchUp ? ` + ${money(IRA_CATCHUP, 0)} catch-up = ${money(contribution, 0)}` : ''}`,
          `Range: ${r.name}, ${money(r.lower, 0)} to ${money(r.upper, 0)}`,
          magi <= r.lower || magi >= r.upper
            ? `MAGI ${money(magi, 0)} is outside the range, so the deductible limit is ${money(deductible, 0)}`
            : `${money(contribution, 0)} x (1 - (${money(magi, 0)} - ${money(r.lower, 0)}) / ${money(r.upper - r.lower, 0)}), rounded up to the next $10 (minimum $200) = ${money(deductible, 0)}`,
          `Non-deductible: ${money(contribution, 0)} - ${money(deductible, 0)} = ${money(nonDeductible, 0)}`,
        ]
      : [`No workplace plan coverage, so all ${money(contribution, 0)} is deductible.`];

    return {
      deductible,
      nonDeductible,
      share,
      range: r ? `${money(r.lower, 0)} to ${money(r.upper, 0)}` : 'None (no coverage)',
      tone,
      badge,
      note: `${incomeText} You can deduct ${money(deductible, 0)} of ${money(contribution, 0)} (${(share * 100).toFixed(1).replace(/\.0$/, '')}%). The rest, ${money(nonDeductible, 0)}, is a non-deductible contribution.`,
      steps,
      chart: charts,
    };
  },
  content: {
    formula: [
      'Deductible limit = L - L x (MAGI - lower) / (upper - lower), rounded up to the next $10, minimum $200 if above $0',
      'L = your contribution (limit plus any catch-up); at or below the lower bound the full L is deductible, at or above the upper bound nothing is',
      'Non-deductible amount = contribution - deductible amount',
    ],
    body: [
      'Anyone with earned income can contribute to a traditional IRA, but whether you can deduct it depends on two things: whether you (or your spouse) are covered by a workplace retirement plan, and your modified adjusted gross income (MAGI). This calculator shows the deductible and non-deductible parts of your contribution.',
      `If neither of you is covered by a plan at work, the whole contribution is deductible at any income. If you are covered, the deduction shrinks across an income range and disappears at the top. The ${TAX_YEAR} limit is ${money(IRA_LIMIT, 0)}, or ${money(IRA_LIMIT + IRA_CATCHUP, 0)} if you are 50 or older.`,
      'Worked example: a single filer covered at work with MAGI of $86,000 and a $7,500 contribution. The range is $81,000 to $91,000, so $86,000 is halfway through. The deductible limit is $7,500 x (1 - 0.5) = $3,750, and the other $3,750 is non-deductible.',
      'A second example: a married couple filing jointly, you covered at work, MAGI of $140,000. The range is $129,000 to $149,000, so you are 11,000 / 20,000 = 55% through. The reduction is $4,125, which leaves $3,375, rounded up to $3,380. The other $4,120 is non-deductible.',
      'Next step: if your deduction is small or zero, a Roth IRA may suit you better. Use the Roth IRA calculator to check your eligibility, or the IRA contribution pace tool to plan the payments. Non-deductible contributions are reported on Form 8606.',
    ],
    sections: [
      {
        heading: `${TAX_YEAR} traditional IRA deduction ranges`,
        paragraphs: [
          `For ${TAX_YEAR}, the deduction phases out between ${money(RANGES.single.lower, 0)} and ${money(RANGES.single.upper, 0)} of MAGI for single and head of household filers covered at work, and between ${money(RANGES.mfjYou.lower, 0)} and ${money(RANGES.mfjYou.upper, 0)} for married couples filing jointly when you are covered.`,
          `If you file jointly and only your spouse is covered, the range is ${money(RANGES.mfjSpouse.lower, 0)} to ${money(RANGES.mfjSpouse.upper, 0)}. For married filing separately, it is ${money(RANGES.mfs.lower, 0)} to ${money(RANGES.mfs.upper, 0)} if you or your spouse is covered and you lived together at any time during the year. If you lived apart all year, the single filer rules apply.`,
        ],
      },
      {
        heading: 'What this calculator leaves out',
        paragraphs: [
          'It assumes you have enough earned income to cover the contribution. Other IRAs, an existing non-deductible basis and state rules are not considered. Check the IRS Publication 590-A worksheets or ask a tax professional for your full return.',
        ],
      },
    ],
    faq: [
      { q: `What is the traditional IRA contribution limit for ${TAX_YEAR}?`, a: `${money(IRA_LIMIT, 0)}, or ${money(IRA_LIMIT + IRA_CATCHUP, 0)} if you are 50 or older, across all your IRAs. Tick the 50 or older switch to add the ${money(IRA_CATCHUP, 0)} catch-up.` },
      { q: 'Can I deduct my IRA if I have a 401(k) at work?', a: `Partly or fully, depending on income. A single filer covered at work deducts everything at or below ${money(RANGES.single.lower, 0)} of MAGI, a reduced amount up to ${money(RANGES.single.upper, 0)}, and nothing above that.` },
      { q: 'How much can a single filer deduct at $86,000 MAGI?', a: 'Half of a $7,500 contribution. The $86,000 MAGI is halfway through the $81,000 to $91,000 range, so $3,750 is deductible and $3,750 is not.' },
      { q: 'What about a married couple at $140,000 MAGI?', a: 'If you are covered at work and file jointly, you are 55% of the way through the $129,000 to $149,000 range. The reduction is $4,125, so $3,380 is deductible (rounded up from $3,375) and $4,120 is not.' },
      { q: 'What if only my spouse has a workplace plan?', a: `The deduction phases out between ${money(RANGES.mfjSpouse.lower, 0)} and ${money(RANGES.mfjSpouse.upper, 0)} of joint MAGI. At $247,000 you are halfway, so a $7,500 contribution is $3,750 deductible.` },
      { q: 'What if neither of us is covered at work?', a: 'The full contribution is deductible at any income, so with a $7,500 contribution the deductible amount is $7,500 and the non-deductible amount is $0.' },
      { q: 'Why does a small deduction jump to $200?', a: 'The IRS worksheet rounds the reduced limit up to the next $10, and if the result is above $0 but below $200 you may deduct $200. A single filer with $90,900 of MAGI and a $7,500 contribution works out to $75, so $200 is deductible and $7,300 is not.' },
      { q: 'What happens at or above the top of the range?', a: 'Nothing is deductible. For a single filer covered at work with $95,000 of MAGI and a $7,500 contribution, the deductible amount is $0 and all $7,500 is non-deductible, though the contribution is still allowed.' },
      { q: 'Does the 50+ catch-up change the result?', a: 'It raises the contribution the phase-out is applied to. A single filer with MAGI of $86,000 and the catch-up switch on has $8,600 to work with, so $4,300 is deductible.' },
      { q: 'What do I do with non-deductible contributions?', a: 'Report them on IRS Form 8606 so the money is not taxed a second time when you withdraw it. They also matter for the pro-rata rule if you later do a backdoor Roth conversion.' },
    ],
    sources: [
      { label: 'IRS: 401(k) limit increases to $24,500 for 2026, IRA limit increases to $7,500 (Notice 2025-67)', url: 'https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500' },
      { label: 'IRS Publication 590-A: Contributions to Individual Retirement Arrangements', url: 'https://www.irs.gov/publications/p590a' },
      { label: 'IRS: IRA deduction limits', url: 'https://www.irs.gov/retirement-plans/ira-deduction-limits' },
    ],
  },
  related: ['roth-ira', 'spousal-ira-contribution', 'ira-contribution-pace', 'backdoor-roth-pro-rata'],
  examples: [
    // A: 7500 x (1 - (86000-81000)/10000) = 3750
    {
      values: { status: 'single', cover: 'you', magi: 86000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 3750, nonDeductible: 3750, share: 0.5, range: '$81,000 to $91,000', badge: 'Partly deductible', tone: 'ok' },
    },
    // B: reduction 7500 x 11000/20000 = 4125; 7500 - 4125 = 3375 -> 3380; non-deductible 4120
    {
      values: { status: 'mfj', coverJoint: 'you', magi: 140000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 3380, nonDeductible: 4120 },
    },
    // Neither covered: fully deductible
    {
      values: { status: 'mfj', coverJoint: 'none', magi: 500000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 7500, nonDeductible: 0, share: 1, badge: 'Fully deductible', tone: 'good' },
    },
    // At/above the high end: 95000 >= 91000
    {
      values: { status: 'single', cover: 'you', magi: 95000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 0, nonDeductible: 7500, share: 0, badge: 'Not deductible', tone: 'bad' },
    },
    // Floor: 7500 x (1 - 9900/10000) = 75 -> 80 -> minimum 200
    {
      values: { status: 'single', cover: 'you', magi: 90900, limit: 7500, catchUp: 'off' },
      expect: { deductible: 200, nonDeductible: 7300 },
    },
    // Spouse only covered: 7500 x (1 - 5000/10000) = 3750
    {
      values: { status: 'mfj', coverJoint: 'spouse', magi: 247000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 3750, nonDeductible: 3750 },
    },
    // Catch-up: 8600 x 0.5 = 4300
    {
      values: { status: 'single', cover: 'you', magi: 86000, limit: 7500, catchUp: 'on' },
      expect: { deductible: 4300, nonDeductible: 4300 },
    },
    // MFS covered: 7500 x (1 - 4000/10000) = 4500
    {
      values: { status: 'mfs', coverSep: 'you', apart: 'off', magi: 4000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 4500, nonDeductible: 3000 },
    },
    // MFS, only spouse covered, lived together: same 0-10,000 range, 7500 x (1 - 4000/10000) = 4500
    {
      values: { status: 'mfs', coverSep: 'spouse', apart: 'off', magi: 4000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 4500, nonDeductible: 3000 },
    },
    // MFS lived apart, only spouse covered: not limited, full 7500 even at 150000
    {
      values: { status: 'mfs', coverSep: 'spouse', apart: 'on', magi: 150000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 7500, nonDeductible: 0 },
    },
    // MFS lived apart, you covered: single range, 7500 x (1 - 5000/10000) = 3750
    {
      values: { status: 'mfs', coverSep: 'you', apart: 'on', magi: 86000, limit: 7500, catchUp: 'off' },
      expect: { deductible: 3750, nonDeductible: 3750 },
    },
  ],
});
