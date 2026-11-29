import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const pct = (x: number) => `${(x * 100).toFixed(2)}%`;

export default defineCalculator({
  slug: 'bank-bonus-apy',
  title: 'Bank Sign-Up Bonus Return Calculator',
  category: 'finance',
  description: 'Turn a bank sign-up bonus into a yearly return. Enter the deposit, bonus and months the money must stay to see if a $300 checking bonus is worth it.',
  keywords: ['bank bonus calculator', 'is a checking bonus worth it', 'bank sign up bonus apy', 'bank bonus effective return', 'new account bonus return', '$300 checking bonus'],
  updated: '2026-11-29',
  popular: false,
  inputs: [
    { id: 'deposit', label: 'Deposit required', type: 'number', prefix: '$', default: 10000, min: 0, step: 500, info: 'The amount you must move into the account to earn the bonus.' },
    { id: 'bonus', label: 'Bonus', type: 'number', prefix: '$', default: 300, min: 0, step: 25, info: 'The cash bonus the bank pays once you meet the terms.' },
    { id: 'months', label: 'Months the money must stay', type: 'number', default: 3, min: 1, max: 60, step: 1, info: 'How long the deposit has to remain in the account before you can withdraw it without losing the bonus.' },
    { id: 'apy', label: 'Base APY while parked', type: 'number', suffix: '%', default: 0, min: 0, max: 100, step: 0.05, info: 'The interest rate the account pays on its own. Use 0 for a checking account that pays nothing.' },
    { id: 'fee', label: 'Monthly fee', type: 'number', prefix: '$', default: 0, min: 0, step: 1, optional: true, info: 'Any monthly maintenance fee you cannot avoid. Leave blank for none.' },
  ],
  outputs: [
    { id: 'effective', label: 'Effective annual return', format: 'percent', precision: 2, primary: true, info: '(1 + period return)^(12 ÷ months) − 1. The bonus return if you could repeat it all year, compounded.' },
    { id: 'simple', label: 'Annualised simple return', format: 'percent', precision: 2, info: 'Period return × 12 ÷ months. No compounding.' },
    { id: 'period', label: 'Return over the holding period', format: 'percent', precision: 2, info: 'Total gain ÷ deposit.' },
    { id: 'gain', label: 'Total gain', format: 'currency', precision: 2, info: 'Interest + bonus − fees.' },
    { id: 'interest', label: 'Base interest', format: 'currency', precision: 2, info: 'Deposit × ((1 + APY)^(months ÷ 12) − 1).' },
    { id: 'fees', label: 'Total fees', format: 'currency', precision: 2, info: 'Monthly fee × months.' },
  ],
  compute: (v) => {
    const d = num(v.deposit);
    const b = num(v.bonus);
    const m = num(v.months);
    const apy = num(v.apy);
    const feeRaw = v.fee === null || v.fee === undefined || v.fee === '' ? 0 : num(v.fee);
    if (d === null || b === null || m === null || apy === null || feeRaw === null) return { effective: null };
    if (d <= 0 || m <= 0 || b < 0 || apy < 0 || apy > 100 || feeRaw < 0) return { effective: null };
    const interest = d * (Math.pow(1 + apy / 100, m / 12) - 1);
    const fees = feeRaw * m;
    const gain = interest + b - fees;
    const period = gain / d;
    const simple = (period * 12) / m;
    const effective = period > -1 ? Math.pow(1 + period, 12 / m) - 1 : null;
    return {
      effective,
      simple,
      period,
      gain,
      interest,
      fees,
      tone: gain > 0 ? 'good' : gain < 0 ? 'bad' : 'ok',
      badge: gain > 0 ? `${pct(simple)} a year` : 'Not worth it',
      chart: {
        type: 'bar',
        title: 'Where the gain comes from',
        categories: ['Bonus', 'Base interest', 'Fees'],
        series: [{ name: 'Dollars', values: [b, interest, -fees] }],
        format: { format: 'currency' },
      },
      steps: [
        `Base interest = ${money(d)} × ((1 + ${apy}%)^(${m} ÷ 12) − 1) = ${money(interest)}`,
        `Total gain = ${money(interest)} + ${money(b)} − ${money(fees)} = ${money(gain)}`,
        `Period return = ${money(gain)} ÷ ${money(d)} = ${pct(period)}`,
        `Annualised simple = ${pct(period)} × 12 ÷ ${m} = ${pct(simple)}`,
      ],
      note: `Over ${m} month${m === 1 ? '' : 's'} you would gain ${money(gain)}, or ${pct(period)} of the deposit. That equals ${pct(simple)} a year on a simple basis. This ignores tax, and a bonus is usually a one-off.`,
    };
  },
  content: {
    formula: [
      'Base interest = deposit × ((1 + APY)^(months ÷ 12) − 1)',
      'Total gain = interest + bonus − fees',
      'Period return = gain ÷ deposit',
      'Annualised simple = period return × 12 ÷ months',
      'Effective annual = (1 + period return)^(12 ÷ months) − 1',
    ],
    body: [
      'A bank sign-up bonus looks small next to the deposit it requires, but the money is only tied up for a few months. Dividing the bonus by the deposit and scaling it to a year shows what the offer is really paying, so you can compare it with a plain savings account.',
      'Take 10,000 dollars, a 300 dollar bonus, 3 months, and a 4.00% base APY. The base interest is 10,000 × (1.04^0.25 − 1) = 98.53 dollars, so the total gain is 398.53 dollars, a 3.99% return over the period. Scaled to a year that is 15.94% simple, or 16.92% effective with compounding. With 0% base APY, the same bonus is 3% over 3 months: 12% simple and 12.55% effective.',
      'Two cautions. The bonus is a one-off, so the effective annual figure is a way to compare offers, not income you can repeat all year with the same bank. And a bonus is generally taxable interest income, which this calculator ignores, as it does any rules about early closing, direct deposit minimums or fees beyond the monthly fee you enter.',
    ],
    faq: [
      { q: 'Is a $300 checking bonus worth it?', a: 'On a 10,000 dollar deposit held 3 months at 0% APY, 300 dollars is 3% in 3 months, which is 12% simple and 12.55% effective per year. A smaller deposit or a longer hold lowers that quickly.' },
      { q: 'What is the effective annual return?', a: 'It compounds the period return over a full year: (1 + period return)^(12 ÷ months) − 1. With a 3.985% return over 3 months at 4.00% APY, that is 16.92%.' },
      { q: 'Does the base APY matter?', a: 'Yes. Your deposit also earns interest while parked. At 4.00% APY for 3 months, 10,000 dollars earns 98.53 dollars, lifting the total gain from 300 dollars to 398.53 dollars.' },
      { q: 'Are bank bonuses taxed?', a: 'Generally yes, as interest income. This calculator ignores tax, so your after-tax return will be lower. Check the bank\'s terms and your local rules.' },
      { q: 'Can I repeat it all year?', a: 'Usually not. Banks typically offer a bonus once per customer, so the annual figure is for comparing offers, not a guaranteed yearly yield.' },
    ],
  },
  related: ['savings-account-switch', 'apy-calculator', 'cd', 'compound-interest', 'signup-bonus-pace'],
  examples: [
    {
      // interest = 10000 × (1.04^0.25 − 1) = 98.53; gain 398.53; period 3.9853%; simple ×4 = 15.941%; (1.039853)^4 − 1 = 16.92%
      values: { deposit: 10000, bonus: 300, months: 3, apy: 4, fee: 0 },
      expect: { interest: 98.53, gain: 398.53, period: 0.039853, simple: 0.159412, effective: 0.1692 },
      tolerance: 0.0005,
    },
    {
      // 0% APY: 300 / 10000 = 3% per 3 months; simple 12%; 1.03^4 − 1 = 12.5509%
      values: { deposit: 10000, bonus: 300, months: 3, apy: 0, fee: 0 },
      expect: { gain: 300, period: 0.03, simple: 0.12, effective: 0.125509 },
      tolerance: 1e-5,
    },
    {
      // fee 5 × 6 months = 30; gain 500 − 30 = 470; period 470 / 5000 = 9.4%; simple 9.4% × 2 = 18.8%; 1.094^2 − 1 = 19.6836%
      values: { deposit: 5000, bonus: 500, months: 6, apy: 0, fee: 5 },
      expect: { fees: 30, gain: 470, period: 0.094, simple: 0.188, effective: 0.196836 },
      tolerance: 1e-5,
    },
  ],
});
