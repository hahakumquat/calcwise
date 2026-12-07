import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, moneyDonut } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

/** Monthly rate i (fraction) so that payment = L·i / (1 − (1+i)^−n), by bisection on 0 to 100% a year. */
function monthlyRate(L: number, pmt: number, n: number): number | null {
  const pay = (i: number) => (i === 0 ? L / n : (L * i) / (1 - (1 + i) ** -n));
  let lo = 0;
  let hi = 1 / 12;
  if (pmt > pay(hi)) return null;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (pay(mid) < pmt) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export default defineCalculator({
  slug: 'loan-rate-from-payment',
  title: 'Interest Rate From Loan Payment',
  seoTitle: 'Interest Rate From Loan Amount and Payment',
  metaDescription: 'Find the interest rate hidden in a monthly payment quote. Enter the loan amount, payment and term to see the rate, total interest and cost per dollar.',
  category: 'finance',
  description: 'Work backwards from a quoted monthly payment to the annual interest rate you are really paying on a car, furniture or personal loan.',
  keywords: ['interest rate from payment', 'what interest rate am I paying', 'implied interest rate loan', 'find loan rate from monthly payment', 'car loan rate calculator'],
  updated: '2026-11-30',
  popular: false,
  inputs: [
    { id: 'amount', label: 'Loan amount', type: 'number', prefix: '$', default: 20000, min: 0, step: 500, info: 'The amount financed: the price minus any down payment or trade-in, plus anything rolled into the loan.' },
    { id: 'payment', label: 'Monthly payment', type: 'number', prefix: '$', default: 396.02, min: 0, step: 5, info: 'The fixed amount you are quoted each month, not counting insurance or escrow.' },
    { id: 'term', label: 'Loan term', type: 'number', unit: 'time', units: ['mo', 'yr'], defaultUnit: 'mo', default: 60, info: 'The number of monthly payments. 60 months is 5 years.' },
  ],
  outputs: [
    { id: 'rate', label: 'Interest rate (nominal APR)', format: 'percent', precision: 3, primary: true, info: 'The yearly rate that makes this payment repay the loan exactly: 12 times the monthly rate. Fees can make the official APR higher.' },
    { id: 'total', label: 'Total of all payments', format: 'currency', info: 'Monthly payment times the number of payments.' },
    { id: 'interest', label: 'Total interest', format: 'currency', info: 'Total payments minus the amount borrowed.' },
    { id: 'perDollar', label: 'Interest per $1 borrowed', format: 'currency', precision: 2, info: 'Total interest divided by the loan amount: what each borrowed dollar costs you in interest.' },
  ],
  compute: (v) => {
    const none = { rate: null };
    const L = num(v.amount);
    const pmt = num(v.payment);
    const termS = num(v.term);
    if (L === null || pmt === null || !termS) return none;
    const n = Math.round(termS / 2629746);
    if (L <= 0 || pmt <= 0 || n <= 0) return none;
    if (pmt * n < L) return { ...none, error: `${money(pmt)} a month over ${n} months adds up to ${money(pmt * n)}, which is less than the ${money(L)} borrowed. The payment is too low to cover the loan, so check the numbers.` };
    const i = monthlyRate(L, pmt, n);
    if (i === null) return { ...none, error: 'That payment implies a rate above 100% a year. Check the amount, payment and term.' };
    const rate = i * 12;
    const total = pmt * n;
    const interest = total - L;
    const perDollar = interest / L;
    const tone = rate <= 0.08 ? 'good' : rate <= 0.15 ? 'ok' : rate <= 0.25 ? 'warn' : 'bad';
    return {
      rate,
      total,
      interest,
      perDollar,
      tone,
      badge: `${fmt(rate * 100, 2)}% a year`,
      note: `A ${money(pmt)} payment for ${n} months on ${money(L)} works out to ${fmt(rate * 100, 3)}% a year and ${money(interest)} of interest, or ${fmt(perDollar * 100, 1)} cents per dollar borrowed. Fees, add-ons and rolled-in negative equity can make the real APR different.`,
      chart: moneyDonut('Where your payments go', [{ label: 'Principal', value: L }, { label: 'Interest', value: interest }], money(total, 0), 'total paid'),
      steps: [
        `Payments: ${n} × ${money(pmt)} = ${money(total)}`,
        `Interest = ${money(total)} − ${money(L)} = ${money(interest)}`,
        `Solve payment = L × i ÷ (1 − (1 + i)^−${n}) for the monthly rate i by bisection: i = ${fmt(i * 100, 4)}%`,
        `Annual rate = 12 × ${fmt(i * 100, 4)}% = ${fmt(rate * 100, 3)}%`,
      ],
    };
  },
  content: {
    formula: [
      'Payment = L × i ÷ (1 − (1 + i)^−n), where i is the monthly rate and n the number of payments',
      'Solved for i by bisection (the payment always rises with the rate)',
      'Nominal annual rate = 12 × i; total interest = payment × n − L',
    ],
    body: [
      'Many car, furniture and appliance deals only quote a monthly payment. The rate is in there, but you have to work backwards for it. This calculator does that: give it the amount financed, the payment and the number of months, and it finds the interest rate that makes those payments repay the loan exactly.',
      'Example: $20,000 financed over 60 months at $396.02 a month. The payments add up to $23,761.20, so the interest is $3,761.20, and the rate that produces that payment is 7.0% a year. For $30,000 over 72 months at $600, the rate is 12.86%, the interest is $13,200 and each borrowed dollar costs 44 cents.',
      'The result is a nominal annual rate (12 times the monthly rate), the same way most lenders state it. Origination fees, add-on products and negative equity rolled into the loan change the real cost, so the APR on your contract may be higher. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do I find the interest rate from a monthly payment?', a: 'Solve the loan payment formula for the rate. There is no neat closed form, so this calculator searches for it. For $20,000 over 60 months at $396.02 a month, the answer is about 7.0% a year.' },
      { q: 'Is this the same as the APR?', a: 'Not always. It is the nominal rate implied by the amount financed and the payment. If the lender adds fees or the financed amount includes extras, the official APR can be higher.' },
      { q: 'What does it say for $30,000, 72 months, $600 a month?', a: 'About 12.86% a year. You would pay $43,200 in total, which is $13,200 of interest or 44 cents for every dollar borrowed.' },
      { q: 'Why does it say my payment is too low?', a: 'If the payment times the number of months is less than the amount borrowed, the rate would have to be negative. That usually means a typo, or the quote assumes a down payment or a longer term.' },
      { q: 'What if the payment includes insurance or taxes?', a: 'Remove them first. Use only the part of the payment that goes to the loan, or the rate shown will be too high.' },
    ],
    sources: [
      { label: 'CFPB: What is an APR?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-loans-interest-rate-and-the-apr-en-1759/' },
    ],
  },
  related: ['loan', 'apr', 'auto-loan', 'loan-comparison', 'rate-change-payment-shift'],
  examples: [
    // 20,000, 60 months, 396.02: python bisection -> 6.99958%; total 23,761.20; interest 3,761.20; 0.18806 per dollar
    { values: { amount: 20000, payment: 396.02, term: 5 * 31556952 }, expect: { rate: 0.0699958, total: 23761.2, interest: 3761.2, perDollar: 0.18806 }, tolerance: 0.001 },
    // 30,000, 72 months, 600: 12.8594%; total 43,200; interest 13,200; 0.44 per dollar
    { values: { amount: 30000, payment: 600, term: 6 * 31556952 }, expect: { rate: 0.128594, total: 43200, interest: 13200, perDollar: 0.44 }, tolerance: 0.001 },
    // 10,000, 24 months, 500: 18.157%; interest 2,000; 0.2 per dollar
    { values: { amount: 10000, payment: 500, term: 2 * 31556952 }, expect: { rate: 0.18157, total: 12000, interest: 2000, perDollar: 0.2 }, tolerance: 0.001 },
  ],
});
