import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'tax-refund-advance-cost',
  title: 'Tax Refund Advance Cost Calculator',
  category: 'finance',
  description: 'See the true cost of a tax refund advance loan as a percent of your refund, an APR and a cost per day, from the fee and how many days early you get paid.',
  keywords: ['tax refund advance cost', 'refund advance loan apr', 'tax refund anticipation loan cost', 'is a refund advance worth it', 'tax refund loan fee'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'refund', label: 'Expected refund', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'The refund the advance is based on.' },
    { id: 'fee', label: 'Advance fee', type: 'number', prefix: '$', default: 40, min: 0, step: 5, info: 'The flat fee the provider charges, including any add-on fees.' },
    { id: 'days', label: 'Days you get the money early', type: 'number', default: 14, min: 1, step: 1, info: 'How many days sooner the advance pays than your refund would arrive.' },
  ],
  outputs: [
    { id: 'apr', label: 'Cost as an APR (simple)', format: 'percent', precision: 1, primary: true, info: 'Fee ÷ refund × 365 ÷ days. A flat fee over a short time is a high annual rate.' },
    { id: 'feePct', label: 'Fee as % of refund', format: 'percent', precision: 2, info: 'The fee divided by the refund, before annualizing.' },
    { id: 'perDay', label: 'Cost per day early', format: 'currency', precision: 2, info: 'The fee divided by the days you get the money early.' },
  ],
  compute: (v) => {
    const refund = num(v.refund);
    const fee = num(v.fee);
    const days = num(v.days);
    if (refund === null || fee === null || days === null) return { apr: null };
    if (refund <= 0 || fee < 0 || days < 1) return { apr: null };
    const feePct = fee / refund;
    const apr = feePct * (365 / days);
    const perDay = fee / days;
    const high = apr > 0.36;
    return {
      apr,
      feePct,
      perDay,
      tone: high ? ('warn' as const) : ('ok' as const),
      badge: high ? 'High cost for the speed' : 'Modest cost',
      note: `A ${money(fee)} fee on a ${money(refund, 0)} refund is ${fmt(feePct * 100, 2)}% of the refund, but because you only get the money ${fmt(days, 0)} days early it equals a simple APR of ${fmt(apr * 100, 1)}%, or ${money(perDay)} per day. E-file with direct deposit is usually paid in 21 days or fewer with no fee, so compare against simply waiting.`,
      chart: {
        type: 'bar' as const,
        title: 'Refund you keep vs fee',
        categories: ['Refund you keep', 'Advance fee'],
        series: [{ name: 'Amount', values: [+(refund - fee).toFixed(2), +fee.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 1,
      },
      steps: [
        `Fee % = ${money(fee)} ÷ ${money(refund)} = ${fmt(feePct * 100, 3)}%`,
        `APR = ${fmt(feePct * 100, 3)}% × 365 ÷ ${fmt(days, 0)} = ${fmt(apr * 100, 2)}%`,
        `Per day = ${money(fee)} ÷ ${fmt(days, 0)} = ${money(perDay)}`,
      ],
    };
  },
  content: {
    formula: [
      'Fee % = fee ÷ refund',
      'APR (simple) = fee ÷ refund × 365 ÷ days early',
      'Cost per day = fee ÷ days early',
    ],
    body: [
      'A tax refund advance gives you money before the IRS pays your refund, for a fee. The fee looks small next to the refund, but it buys only a few days or weeks, so the annualized rate is high. This calculator shows the fee as a percent, as an APR and as a cost per day.',
      'Example: a $40 fee on a $3,000 refund is 1.333% of the refund. If you get the money 14 days early, the simple APR is 1.333% × 365 ÷ 14 = 34.76%, or $2.86 per day.',
      'The APR here is simple and flat, not compounded, and is a comparison tool rather than the legal APR on an offer. E-file with direct deposit is usually paid in 21 days or fewer with no fee, and some providers offer zero-fee advances, so the right fee for you may be $0. Everything runs in your browser and nothing is saved. This is not financial advice.',
    ],
    faq: [
      { q: 'Why is a flat fee such a high APR?', a: 'APR scales a fee up to a full year. A $40 fee for 14 days of early access repeats about 26 times in a year, so 1.333% becomes 34.76%.' },
      { q: 'How is the APR worked out here?', a: 'Fee ÷ refund × 365 ÷ days. In the example, 40 ÷ 3,000 × 365 ÷ 14 = 34.76%. It is simple, not compounded.' },
      { q: 'How fast is a normal refund?', a: 'E-file with direct deposit is usually 21 days or fewer. Paper returns, errors and some credits can take longer, which makes an advance more valuable.' },
      { q: 'What should I count as the fee?', a: 'Add every charge tied to the advance, including filing, account or add-on fees. A higher fee raises the APR.' },
      { q: 'Is the refund guaranteed?', a: 'No. The amount can change if the IRS adjusts your return. Check the terms for what happens if the refund is smaller than the advance.' },
    ],
    sources: [],
  },
  related: ['tax-refund-estimator', 'tax-refund-splitter', 'payday-loan-apr', 'apr'],
  examples: [
    // feePct 40/3000 = 0.013333; apr 0.013333*365/14 = 0.347619; perDay 40/14 = 2.857143
    { values: { refund: 3000, fee: 40, days: 14 }, expect: { apr: 0.347619, feePct: 0.013333, perDay: 2.857143 }, tolerance: 0.001 },
  ],
});
