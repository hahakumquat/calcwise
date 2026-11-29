import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY } from '../../lib/helpers/finance';
import { money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'roi',
  title: 'ROI Calculator',
  category: 'finance',
  description: 'Calculate return on investment, total gain and annualized ROI from what you put in and what you got back.',
  keywords: ['return on investment', 'annualized return', 'CAGR', 'investment gain', 'profit percentage'],
  inputs: [
    { id: 'invested', label: 'Amount invested', type: 'number', prefix: '$', default: 10000, min: 0, info: 'Everything you put in, including purchase costs such as commissions and fees.' },
    { id: 'returned', label: 'Amount returned (final value)', type: 'number', prefix: '$', default: 15000, min: 0, help: 'Sale proceeds plus any income received, minus costs.', info: 'What you got back: sale proceeds or current value plus any dividends, interest or rent received.' },
    { id: 'years', label: 'Holding period', type: 'number', suffix: 'years', default: 3, min: 0, step: 0.25, optional: true, help: 'Needed for annualized ROI.', info: 'How long you held the investment. Needed to turn the total return into a yearly rate.' },
    { id: 'inflation', label: 'Inflation over the period', type: 'number', suffix: '% a year', step: 0.1, optional: true, placeholder: '0', info: 'Optional. Average yearly inflation while you held the investment, to see your return in buying-power terms. Needs the holding period. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'roi', label: 'Return on investment', format: 'percent', precision: 2, primary: true, info: 'Total gain or loss as a percentage of what you invested, ignoring how long it took.' },
    { id: 'gain', label: 'Gain or loss', format: 'currency', info: 'The dollar profit or loss: amount returned minus amount invested.' },
    { id: 'realAnnualized', label: 'Annualized ROI after inflation', format: 'percent', precision: 2, info: '(1 + annualized ROI) ÷ (1 + inflation) − 1: your yearly return in buying-power terms. Shown when you enter inflation and a holding period.' },
    { id: 'recovery', label: 'Gain needed to get back to even', format: 'percent', precision: 2, info: 'Amount invested ÷ amount returned − 1: the percent the remaining money must grow to recover a loss. Shown only on a loss.' },
    { id: 'annualized', label: 'Annualized ROI', format: 'percent', precision: 2, info: 'The steady yearly compound rate that would produce the same total return — also called CAGR.' },
  ],
  compute: (v) => {
    const inv = num(v.invested);
    const ret = num(v.returned);
    const years = num(v.years);
    if (inv === null || ret === null || inv <= 0 || ret < 0) return { roi: null };
    const gain = ret - inv;
    const roi = gain / inv;
    const annualized = years !== null && years > 0 ? (ret / inv) ** (1 / years) - 1 : null;
    const infl = num(v.inflation);
    const real = annualized !== null && infl !== null && infl > -100 ? (1 + annualized) / (1 + infl / 100) - 1 : null;
    return {
      ...(real !== null ? { realAnnualized: real } : {}),
      ...(gain < 0 && ret > 0 ? { recovery: inv / ret - 1 } : {}),
      roi,
      gain,
      annualized,
      chart: { type: 'bar', title: 'Invested vs returned', categories: ['Invested', 'Returned', gain >= 0 ? 'Gain' : 'Loss'], series: [{ name: 'Amount', values: [inv, ret, Math.abs(gain)] }], format: CURRENCY, highlight: 1 },
      steps: [
        `Gain = ${money(ret)} − ${money(inv)} = ${money(gain)}`,
        `ROI = ${money(gain)} ÷ ${money(inv)} = ${pct(roi)}`,
        ...(annualized !== null ? [`Annualized = (${money(ret)} ÷ ${money(inv)})^(1/${years}) − 1 = ${pct(annualized)}`] : []),
      ],
      note: annualized !== null ? `A total return of ${pct(roi)} over ${years} years is equivalent to ${pct(annualized)} a year, compounded.` : undefined,
    };
  },
  content: {
    formula: ['ROI = (final value − amount invested) ÷ amount invested', 'Annualized ROI = (final value ÷ amount invested)^(1/years) − 1'],
    body: [
      'Return on investment expresses a profit or loss as a percentage of what you put in, so investments of different sizes can be compared. A $500 gain on $1,000 (50%) is far better than a $500 gain on $10,000 (5%).',
      'Plain ROI ignores time. A 50% return over two years is excellent; over twenty years it is poor. Annualized ROI (also called compound annual growth rate, or CAGR) fixes this by finding the steady yearly rate that would turn the starting amount into the final amount over the holding period.',
      'For an honest number, include every cost — purchase fees, commissions, repairs, taxes paid — in the amount invested or subtract it from the final value, and include income such as dividends, interest or rent in the amount returned.',
    ],
    faq: [
      { q: 'Why is annualized ROI lower than total ROI divided by years?', a: 'Because returns compound. A 50% total return over 3 years is not 16.7% a year: 14.47% a year, compounded, gets you there. Dividing the total by the years overstates the yearly rate.' },
      { q: 'What is a good ROI?', a: 'It depends on risk. Broad stock index funds have historically returned roughly 7% a year after inflation over long periods. Riskier investments should promise more to be worth it; safe ones like savings accounts return less.' },
      { q: 'What is the difference between nominal and real return?', a: 'Nominal return ignores inflation. Real return adjusts for it: (1 + return) ÷ (1 + inflation) − 1. A 14.47% annualized return with 3% inflation is 1.1447 ÷ 1.03 − 1 = 11.14% in real terms.' },
      { q: 'Why does a 25% loss need a 33% gain to recover?', a: 'The gain applies to a smaller base. If $2,000 falls to $1,500 (a 25% loss), you need $500 on $1,500, which is 33.33%, the same as 1 ÷ 0.75 − 1. See the loss recovery and CAGR calculators.' },
      { q: 'Can ROI be negative?', a: 'Yes. If you get back less than you invested, the gain is negative and so is the ROI. The worst case is −100%, meaning everything was lost.' },
    ],
  },
  related: ['loss-recovery', 'real-rate-of-return', 'cagr-calculator', 'investment', 'compound-interest', 'profit-margin', 'break-even'],
  examples: [
    { values: { invested: 10000, returned: 15000, years: 3 }, expect: { roi: 0.5, gain: 5000, annualized: 0.1447142426 } },
    { values: { invested: 2000, returned: 1500, years: null }, expect: { roi: -0.25, gain: -500 } },
    // 10,000 -> 15,000 over 3 years: annualized 1.5^(1/3) - 1 = 0.144714; at 3% inflation 1.144714 / 1.03 - 1 = 0.111373
    { values: { invested: 10000, returned: 15000, years: 3, inflation: 3 }, expect: { annualized: 0.144714, realAnnualized: 0.111373 }, tolerance: 1e-5 },
    // 2,000 -> 1,500: recovery 2,000 / 1,500 - 1 = 0.333333
    { values: { invested: 2000, returned: 1500, years: null, inflation: null }, expect: { recovery: 0.333333 }, tolerance: 1e-5 },
  ],
});
