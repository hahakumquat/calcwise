import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'atm-fee-annual-cost',
  title: 'ATM Fee Annual Cost Calculator',
  category: 'finance',
  description: 'See what ATM withdrawal fees add up to in a year, the fee as a share of each withdrawal, and how much you save by taking cash out less often.',
  keywords: ['how much do atm fees cost', 'atm fees per year', 'out of network atm fee', 'atm withdrawal fee calculator', 'cost of cash withdrawals'],
  updated: '2026-12-01',
  inputs: [
    { id: 'withdrawals', label: 'Withdrawals per month', type: 'number', default: 4, min: 1, step: 1, info: 'How many times a month you take cash out of an ATM that charges a fee.' },
    { id: 'operatorFee', label: 'ATM operator fee', type: 'number', default: 3, min: 0, step: 0.25, prefix: '$', info: 'The surcharge shown on the ATM screen before you confirm.' },
    { id: 'bankFee', label: 'Your bank out-of-network fee', type: 'number', default: 2.5, min: 0, step: 0.25, prefix: '$', info: 'What your own bank charges for using another bank\'s ATM. Check your fee schedule.' },
    { id: 'average', label: 'Average withdrawal', type: 'number', default: 60, min: 1, step: 5, prefix: '$', info: 'The typical amount of cash you take out each time.' },
  ],
  outputs: [
    { id: 'annual', label: 'Fees per year', format: 'currency', primary: true, info: 'Withdrawals × 12 × (operator fee + bank fee).' },
    { id: 'feeEach', label: 'Fee per withdrawal', format: 'currency', info: 'Operator fee plus your bank\'s out-of-network fee.' },
    { id: 'feePct', label: 'Fee as share of cash', format: 'percent', precision: 2, info: 'Fee per withdrawal ÷ average withdrawal.' },
    { id: 'monthlyCash', label: 'Cash per month', format: 'currency', info: 'Withdrawals × average withdrawal.' },
    { id: 'oneAnnual', label: 'Fees with one withdrawal a month', format: 'currency', info: '12 × fee per withdrawal.' },
    { id: 'saving', label: 'Saved by withdrawing once a month', format: 'currency', info: 'Fees per year minus fees with one withdrawal a month.' },
  ],
  compute: (v) => {
    const w = num(v.withdrawals), o = num(v.operatorFee), b = num(v.bankFee), a = num(v.average);
    if (w === null || o === null || b === null || a === null || w <= 0 || o < 0 || b < 0 || a <= 0) return { annual: null };
    const feeEach = o + b;
    const annual = w * 12 * feeEach;
    const feePct = feeEach / a;
    const monthlyCash = w * a;
    const oneAnnual = 12 * feeEach;
    const saving = annual - oneAnnual;
    return {
      annual, feeEach, feePct, monthlyCash, oneAnnual, saving,
      tone: annual === 0 ? 'good' : feePct > 0.05 ? 'bad' : 'warn',
      badge: annual === 0 ? 'No fees' : `${(feePct * 100).toFixed(1)}% of each withdrawal`,
      note: 'In-network ATMs often cost nothing, so this is the cost of using the wrong machine.',
      chart: {
        type: 'bar',
        title: 'Yearly ATM fees',
        categories: ['As you withdraw', 'One withdrawal a month'],
        series: [{ name: 'Fees', values: [+annual.toFixed(2), +oneAnnual.toFixed(2)] }],
        format: { format: 'currency' },
        highlight: 0,
      },
      steps: [
        `Fee each = ${money(o)} + ${money(b)} = ${money(feeEach)}`,
        `Per year = ${w} × 12 × ${money(feeEach)} = ${money(annual)}`,
        `Share of cash = ${money(feeEach)} ÷ ${money(a)} = ${(feePct * 100).toFixed(2)}%`,
        `One withdrawal a month = 12 × ${money(feeEach)} = ${money(oneAnnual)}, saving ${money(saving)}`,
      ],
    };
  },
  content: {
    formula: ['Fee each = operator fee + your bank fee', 'Annual fees = withdrawals × 12 × fee each', 'Fee share = fee each ÷ average withdrawal'],
    body: [
      'Two charges can apply when you use an ATM that is not your bank\'s: a surcharge from the machine\'s owner and an out-of-network fee from your own bank. Added together they are the fee on every withdrawal.',
      'Example: $3.00 plus $2.50 is $5.50 a time. Four withdrawals a month for 12 months is $264.00 a year. On a $60 withdrawal the fee is 9.17% of the cash. Taking out the same $240 once a month would cost 12 × $5.50 = $66.00, a saving of $198.00.',
      'Fees vary by bank and account, and in-network ATMs often cost nothing. Check your own fee schedule. For cash abroad, see the travel cash needed and foreign transaction fee calculators.',
    ],
    faq: [
      { q: 'How much do ATM fees cost per year?', a: 'With the defaults, $3.00 plus $2.50 per withdrawal and 4 withdrawals a month, fees come to $264.00 a year.' },
      { q: 'What share of a $60 withdrawal is a $5.50 fee?', a: '$5.50 ÷ $60 is 9.17%.' },
      { q: 'How much do I save by withdrawing once a month?', a: 'One $5.50 fee a month costs $66.00 a year, so you save $198.00 compared with four withdrawals a month.' },
    ],
  },
  related: ['foreign-transaction-fee', 'travel-cash-needed', 'advent-calendar-cost', 'bank-account-fee-audit'],
  examples: [
    // fee 5.50; 4 x 12 x 5.50 = 264; 5.5/60 = 0.091667; cash 240; one = 66; save 198
    { values: { withdrawals: 4, operatorFee: 3, bankFee: 2.5, average: 60 }, expect: { feeEach: 5.5, annual: 264, feePct: 5.5 / 60, monthlyCash: 240, oneAnnual: 66, saving: 198 }, tolerance: 1e-9 },
  ],
});
