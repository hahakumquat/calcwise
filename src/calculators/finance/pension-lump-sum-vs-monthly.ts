import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

/** Present value of `n` monthly payments of `pmt` at monthly rate i (i may be 0 or negative). */
function pv(pmt: number, i: number, n: number): number {
  if (Math.abs(i) < 1e-12) return pmt * n;
  return (pmt * (1 - Math.pow(1 + i, -n))) / i;
}

/** Monthly rate at which the payments are worth exactly the lump sum (bisection). */
function impliedMonthlyRate(lump: number, pmt: number, n: number): number {
  let lo = -0.05;
  let hi = 1;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    // PV falls as the rate rises: too high a PV means the rate is too low.
    if (pv(pmt, mid, n) > lump) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export default defineCalculator({
  slug: 'pension-lump-sum-vs-monthly',
  title: 'Pension Lump Sum vs Monthly Payments Calculator',
  seoTitle: 'Pension Lump Sum vs Monthly Calculator',
  metaDescription: 'Compare a pension lump sum with monthly payments: see the break-even years, total payments and the annual return the lump sum would have to earn to match.',
  updated: '2026-12-11',
  category: 'finance',
  description: 'Enter the lump sum, the monthly pension and how many years you expect it to be paid to see the break-even point and the return the lump sum must earn.',
  keywords: ['pension lump sum vs monthly', 'pension buyout calculator', 'take lump sum or monthly pension', 'pension break-even', 'pension implied return'],
  popular: false,
  inputs: [
    { id: 'lump', label: 'Lump sum offered', type: 'number', prefix: '$', default: 250000, min: 0, step: 1000, info: 'The one-time amount the plan would pay you instead of a monthly pension.' },
    { id: 'monthly', label: 'Monthly pension offered', type: 'number', prefix: '$', default: 1600, min: 0, step: 50, info: 'The fixed monthly payment if you choose the pension.' },
    { id: 'years', label: 'Years of payments', type: 'number', suffix: 'years', default: 20, min: 1, max: 60, step: 1, info: 'How long you expect to collect. Use a life-expectancy guess, and test several values.' },
  ],
  outputs: [
    { id: 'breakEven', label: 'Break-even', format: 'number', precision: 1, suffix: 'years', primary: true, info: 'Years of monthly payments needed to add up to the lump sum, ignoring investment growth.' },
    { id: 'total', label: 'Total of monthly payments', format: 'currency', precision: 0, info: 'Monthly pension × 12 × years of payments.' },
    { id: 'rate', label: 'Return the lump sum must earn', format: 'percent', precision: 2, info: 'The annual return at which the lump sum, invested and drawn down monthly, would pay the same amount for the same years and run out at the end.' },
  ],
  compute: (v) => {
    const lump = num(v.lump);
    const monthly = num(v.monthly);
    const years = num(v.years);
    if (lump === null || monthly === null || years === null) return { breakEven: null };
    if (lump <= 0 || monthly <= 0 || years <= 0) return { breakEven: null, error: 'Lump sum, monthly pension and years must all be above zero.' };

    const n = Math.round(years * 12);
    const breakEven = lump / (12 * monthly);
    const total = monthly * 12 * years;
    const i = impliedMonthlyRate(lump, monthly, n);
    const rate = Math.pow(1 + i, 12) - 1;

    const tone = rate >= 0.07 ? 'good' : rate >= 0.04 ? 'ok' : rate >= 0 ? 'warn' : 'bad';
    const verdict =
      years > breakEven
        ? `Over ${years} years the payments add up to more than the lump sum.`
        : `Over ${years} years the payments add up to less than the lump sum.`;
    return {
      breakEven,
      total,
      rate,
      tone,
      badge: `Break-even ${breakEven.toFixed(1)} yrs`,
      chart: {
        type: 'bar',
        title: 'Lump sum against total monthly payments',
        categories: ['Lump sum', 'Monthly payments'],
        series: [{ name: 'Amount', values: [lump, total] }],
        format: { format: 'currency', precision: 0 },
        highlight: total >= lump ? 1 : 0,
      },
      steps: [
        `Break-even = ${money(lump, 0)} ÷ (12 × ${money(monthly, 0)}) = ${breakEven.toFixed(2)} years`,
        `Total payments = ${money(monthly, 0)} × 12 × ${years} = ${money(total, 0)}`,
        `Monthly rate i solves ${money(lump, 0)} = ${money(monthly, 0)} × (1 − (1 + i)^−${n}) ÷ i, found by bisection: i = ${(i * 100).toFixed(4)}%`,
        `Annual return = (1 + i)^12 − 1 = ${(rate * 100).toFixed(2)}%`,
      ],
      note: `${money(monthly, 0)} a month adds up to the ${money(lump, 0)} lump sum after ${breakEven.toFixed(1)} years. ${verdict} To match the pension for ${years} years, the lump sum would need to earn about ${(rate * 100).toFixed(2)}% a year after you start withdrawing. This ignores taxes, inflation adjustments and survivor benefits.`,
    };
  },
  content: {
    formula: [
      'Break-even years = lump sum ÷ (12 × monthly pension)',
      'Total payments = monthly pension × 12 × years',
      'Implied return: solve lump = monthly × (1 − (1 + i)^−n) ÷ i for the monthly rate i, with n = 12 × years, then annual return = (1 + i)^12 − 1',
    ],
    body: [
      'A pension plan may offer a one-time lump sum or a monthly payment for life. This calculator compares the two with simple arithmetic and one extra number: the annual return the lump sum would need to earn to pay out the same monthly amount for the years you choose.',
      'With a $250,000 lump sum or $1,600 a month for 20 years, the payments reach the lump sum after 13.02 years and total $384,000 over 20 years. To pay $1,600 a month for 20 years and run out at the end, $250,000 would need to earn about 4.74% a year.',
    ],
    sections: [
      {
        heading: 'How to read the implied return',
        paragraphs: [
          'If you believe you can reliably earn more than the implied return while withdrawing, the lump sum can look better on paper. If not, the monthly pension looks better. Investment returns are not guaranteed, while a pension is a fixed promise from the plan.',
          'A higher implied return means the pension is the stronger offer. A low or negative one means the lump sum is large compared with the payments.',
        ],
      },
      {
        heading: 'What this does not cover',
        paragraphs: [
          'The tool uses a fixed payment for a fixed number of years. It ignores taxes, cost-of-living adjustments, survivor or spousal benefits, payments that continue for life past your chosen years, and the risk that you outlive or underperform a withdrawal plan. Ask your plan administrator for the exact terms, and consider talking to a qualified adviser before deciding.',
        ],
      },
    ],
    faq: [
      { q: 'How is the break-even point calculated?', a: 'Divide the lump sum by a year of payments: $250,000 ÷ ($1,600 × 12) = 13.02 years. After that point the total of the monthly payments is above the lump sum, before any investment growth.' },
      { q: 'What does the return the lump sum must earn mean?', a: 'It is the annual return at which the lump sum, invested and drawn down by the monthly pension amount, would last exactly the years you entered. For $250,000, $1,600 a month and 20 years it is about 4.74% a year.' },
      { q: 'How much do the payments total?', a: 'Monthly pension × 12 × years. For $1,600 a month over 20 years, that is $384,000.' },
      { q: 'Does this include taxes or inflation?', a: 'No. Both sides are shown before tax and without cost-of-living changes. Taxes on a lump sum and on pension income can differ, so check your own situation.' },
      { q: 'What if I live longer than the years I entered?', a: 'A lifetime pension keeps paying, while the lump sum here is assumed to run out at the end of your chosen years. Try a longer number of years to see how the implied return changes.' },
    ],
    sources: [
      { label: 'IRS: Retirement plans', url: 'https://www.irs.gov/retirement-plans' },
      { label: 'U.S. Department of Labor: Retirement plans, benefits and savings', url: 'https://www.dol.gov/general/topic/retirement' },
    ],
  },
  related: ['lump-sum-vs-payments', 'annuity-calculator', 'retirement', 'social-security-breakeven', 'rule-of-72'],
  examples: [
    // 250000 / (12 * 1600) = 250000 / 19200 = 13.0208; total 1600 * 12 * 20 = 384000
    // monthly rate i solves 250000 = 1600 * (1 - (1+i)^-240) / i -> i = 0.0038631; (1+i)^12 - 1 = 0.047355
    { values: { lump: 250000, monthly: 1600, years: 20 }, expect: { breakEven: 13.0208333, total: 384000, rate: 0.047355 }, tolerance: 1e-4 },
    // 120000 / (12 * 1000) = 10 years; total 120000; payments equal lump sum, so implied return is 0
    { values: { lump: 120000, monthly: 1000, years: 10 }, expect: { breakEven: 10, total: 120000, rate: 0 }, tolerance: 1e-6 },
  ],
});
