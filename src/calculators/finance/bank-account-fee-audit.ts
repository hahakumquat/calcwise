import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'bank-account-fee-audit',
  title: 'Bank Account Fee Audit Calculator',
  category: 'finance',
  description: 'Add up what a monthly bank fee really costs you in a year, including the interest you give up by not using a free, higher-rate account.',
  keywords: ['bank account fee calculator', 'monthly maintenance fee cost', 'should i switch banks', 'bank fee audit', 'interest forgone'],
  updated: '2026-12-04',
  inputs: [
    { id: 'fee', label: 'Monthly maintenance fee', type: 'number', prefix: '$', default: 12, min: 0, step: 1, info: 'The fee your bank charges each month.' },
    { id: 'balance', label: 'Average balance', type: 'number', prefix: '$', default: 1500, min: 0, step: 50, info: 'What you typically keep in the account.' },
    { id: 'apy', label: 'Your account APY', type: 'number', default: 0, min: 0, step: 0.1, suffix: '%', info: 'The interest rate you earn now.' },
    { id: 'altApy', label: 'Free account APY', type: 'number', default: 4, min: 0, step: 0.1, suffix: '%', info: 'The rate a free alternative pays (type the rate you were quoted).' },
  ],
  outputs: [
    { id: 'total', label: 'Total cost per year', format: 'currency', primary: true, info: 'Fees plus interest forgone over one year.' },
    { id: 'fees', label: 'Fees per year', format: 'currency', info: '12 × the monthly fee.' },
    { id: 'forgone', label: 'Interest forgone', format: 'currency', info: 'Balance × the rate gap, simple interest for one year.' },
  ],
  compute: (v) => {
    const f = num(v.fee), b = num(v.balance), a = num(v.apy), c = num(v.altApy);
    if ([f, b, a, c].some((x) => x === null)) return { total: null };
    if ((f as number) < 0 || (b as number) < 0 || (a as number) < 0 || (c as number) < 0) return { total: null, error: 'Values cannot be negative.' };
    const fees = 12 * (f as number);
    const forgone = (b as number) * Math.max(0, (c as number) - (a as number)) / 100;
    const total = fees + forgone;
    return {
      total,
      fees,
      forgone,
      tone: total > 0 ? 'warn' : 'ok',
      badge: `$${fmt(total / 12)} a month`,
      note: `Staying costs about $${fmt(total)} a year: $${fmt(fees)} in fees plus $${fmt(forgone)} of interest you could earn elsewhere. Interest is simple, one year, no compounding.`,
      chart: {
        type: 'bar' as const,
        title: 'Yearly cost of staying',
        categories: ['Fees', 'Interest forgone', 'Total'],
        series: [{ name: 'Per year', values: [fees, forgone, total] }],
        format: { format: 'currency' as const },
        highlight: 2,
      },
      steps: [
        `Fees = 12 × $${fmt(f as number)} = $${fmt(fees)}`,
        `Interest forgone = $${fmt(b as number)} × (${fmt(c as number, 1)}% − ${fmt(a as number, 1)}%) = $${fmt(forgone)}`,
        `Total = $${fmt(fees)} + $${fmt(forgone)} = $${fmt(total)}`,
      ],
    };
  },
  content: {
    formula: [
      'Fees per year = 12 × monthly fee',
      'Interest forgone = balance × (free account APY − your APY)',
      'Total cost = fees + interest forgone',
    ],
    body: [
      'A small monthly fee is easy to ignore, but it repeats twelve times a year. On top of it, money sitting in a low-rate account earns less than it could somewhere else.',
      'This calculator adds both. The interest figure is simple interest over one year with no compounding, and the free account rate is whatever you type in, so use a rate you have actually been quoted.',
      'Some fees can be waived with a minimum balance or direct deposit, so check that before switching. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does a $12 monthly fee cost over a year?', a: 'It is $144 a year in fees. With $1,500 earning 0% instead of 4%, you also give up $60.00, for $204.00 in total.' },
      { q: 'Is the interest figure exact?', a: 'It is a simple one-year estimate: balance × rate gap. Compounding and changing rates are not included.' },
      { q: 'Can I get the fee waived?', a: 'Often. Many banks waive it for a minimum balance or direct deposit, so ask before you switch.' },
      { q: 'What if my rate is higher than the alternative?', a: 'Then no interest is forgone and the total is just the fees.' },
    ],
  },
  related: ['overdraft-fee-cost', 'atm-fee-annual-cost', 'paper-statement-fees', 'savings-account-switch'],
  examples: [
    // fees 12*12=144; forgone 1500*0.04=60; total 204
    { values: { fee: 12, balance: 1500, apy: 0, altApy: 4 }, expect: { fees: 144, forgone: 60, total: 204 }, tolerance: 1e-6 },
  ],
});
