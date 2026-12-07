import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'paper-statement-fees',
  title: 'Paper Statement Fee Cost Calculator',
  category: 'finance',
  description: 'Add up what paper statement fees and mailing bills by post cost you in a year, and see how much going paperless could save on fees, stamps and envelopes.',
  keywords: ['paper statement fee', 'paperless billing savings', 'cost of mailing bills', 'paper bill fee per year', 'stamp cost for paying bills'],
  updated: '2026-12-02',
  inputs: [
    { id: 'accounts', label: 'Accounts charging a paper fee', type: 'number', default: 3, min: 0, max: 1000, step: 1, info: 'Bills or statements where you pay extra to receive paper.' },
    { id: 'fee', label: 'Paper fee per account per month', type: 'number', default: 2, min: 0, step: 0.25, prefix: '$', info: 'Check your latest statement for the exact charge.' },
    { id: 'mailed', label: 'Bills you mail per month', type: 'number', default: 4, min: 0, max: 1000, step: 1, info: 'Payments you send by post each month.' },
    { id: 'stamp', label: 'Postage per letter', type: 'number', default: 0.78, min: 0, step: 0.01, prefix: '$', info: 'Use the current stamp price where you live.' },
    { id: 'supplies', label: 'Envelope and check cost per letter', type: 'number', default: 0.05, min: 0, step: 0.01, prefix: '$', info: 'A rough cost of the envelope and check or return slip.' },
  ],
  outputs: [
    { id: 'total', label: 'Paper cost per year', format: 'currency', primary: true, info: 'Paper fees plus mailing costs over 12 months.' },
    { id: 'feeYear', label: 'Paper fees per year', format: 'currency', info: 'Accounts × fee × 12.' },
    { id: 'mailYear', label: 'Mailing cost per year', format: 'currency', info: 'Bills mailed × (postage + supplies) × 12.' },
    { id: 'month', label: 'Paper cost per month', format: 'currency', info: 'Paper cost per year ÷ 12.' },
  ],
  compute: (v) => {
    const a = num(v.accounts), f = num(v.fee), m = num(v.mailed), s = num(v.stamp), u = num(v.supplies);
    if (a === null || f === null || m === null || s === null || u === null) return { total: null, note: 'Fill in every field.' };
    if (a < 0 || f < 0 || m < 0 || s < 0 || u < 0) return { total: null, error: 'Values cannot be negative.' };
    const feeYear = a * f * 12;
    const mailYear = m * (s + u) * 12;
    const total = feeYear + mailYear;
    const month = total / 12;
    return {
      total, feeYear, mailYear, month,
      tone: total === 0 ? 'good' : 'warn',
      badge: total === 0 ? 'Nothing to save' : `${money(month)} a month`,
      note: `Paper fees come to ${money(feeYear)} a year and mailing adds ${money(mailYear)}, so staying on paper costs ${money(total)} a year. Many providers waive the fee if you switch to online statements.`,
      chart: { type: 'bar', title: 'Paper cost per year', categories: ['Paper fees', 'Mailing'], series: [{ name: 'Cost per year', values: [+feeYear.toFixed(2), +mailYear.toFixed(2)] }], format: { format: 'currency' }, highlight: 0 },
      steps: [
        `Fees = ${a} × ${money(f)} × 12 = ${money(feeYear)}`,
        `Mailing = ${m} × (${money(s)} + ${money(u)}) × 12 = ${money(mailYear)}`,
        `Total = ${money(feeYear)} + ${money(mailYear)} = ${money(total)}`,
      ],
    };
  },
  content: {
    formula: ['Fees per year = accounts × monthly fee × 12', 'Mailing per year = bills mailed per month × (postage + supplies) × 12', 'Paper cost per year = fees + mailing'],
    body: [
      'Paper statements and mailed payments are small costs that repeat every month. Enter the accounts that charge a paper fee and the bills you send by post, and the calculator adds up the yearly total.',
      'With three accounts charging $2.00 a month, you pay $72.00 a year in fees. Mailing four bills a month at $0.78 postage plus $0.05 for supplies adds $39.84. The total is $111.84 a year, or $9.32 a month.',
      'Fees and postage change, so use the figures on your own statements. Whether an online option is free depends on each provider. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much do paper statement fees cost per year?', a: 'Three accounts at $2.00 a month cost $72.00 a year (3 × 2 × 12).' },
      { q: 'What does mailing four bills a month cost?', a: 'At $0.78 postage plus $0.05 for the envelope and check, each letter costs $0.83, so four a month is $39.84 a year.' },
      { q: 'What is the total at the default numbers?', a: 'Fees of $72.00 plus mailing of $39.84 make $111.84 a year, or $9.32 a month.' },
    ],
    sources: [],
  },
  related: ['atm-fee-annual-cost', 'subscription-cost', 'penny-doubling'],
  examples: [
    // fees 3*2*12 = 72; mail 4*(0.78+0.05)*12 = 39.84; total 111.84; month 9.32
    { values: { accounts: 3, fee: 2, mailed: 4, stamp: 0.78, supplies: 0.05 }, expect: { total: 111.84, feeYear: 72, mailYear: 39.84, month: 9.32 }, tolerance: 1e-9 },
    // fees 2*1.5*12 = 36; no mailing
    { values: { accounts: 2, fee: 1.5, mailed: 0, stamp: 0.78, supplies: 0.05 }, expect: { total: 36, feeYear: 36, mailYear: 0, month: 3 }, tolerance: 1e-9 },
  ],
});
