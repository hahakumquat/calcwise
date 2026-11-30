import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'loan-amount-from-payment',
  title: 'How Much Can I Borrow From a Monthly Payment',
  seoTitle: 'Loan Amount From Monthly Payment',
  metaDescription: 'Find how much you can borrow for a monthly payment you can afford. Enter the payment, rate and term to see the loan amount, total paid and interest.',
  updated: '2026-11-30',
  category: 'finance',
  description: 'Start from the monthly payment you can afford and work backwards to the loan amount, with the total you will pay and the interest share.',
  keywords: ['loan amount from monthly payment', 'how much can i borrow', 'what loan can i afford', 'max loan for payment', 'present value of loan payments', 'reverse loan calculator'],
  popular: false,
  inputs: [
    { id: 'payment', label: 'Monthly payment', type: 'number', prefix: '$', default: 500, min: 0.01, step: 10, info: 'What you can pay each month towards the loan, not counting insurance, tax or other add-ons.' },
    { id: 'rate', label: 'Interest rate (APR)', type: 'number', suffix: '%', default: 7, min: 0, max: 100, step: 0.125, info: 'The annual rate on the loan. Enter 0 for an interest-free loan.' },
    { id: 'term', label: 'Loan term', type: 'number', unit: 'time', units: ['mo', 'yr'], defaultUnit: 'mo', default: 60, info: 'The number of monthly payments. 60 months is 5 years.' },
  ],
  outputs: [
    { id: 'principal', label: 'Loan amount you can afford', format: 'currency', primary: true, info: 'The most you can borrow so that the monthly payment equals what you entered.' },
    { id: 'total', label: 'Total paid', format: 'currency', info: 'Monthly payment times the number of payments.' },
    { id: 'interest', label: 'Total interest', format: 'currency', info: 'Total paid minus the loan amount.' },
    { id: 'share', label: 'Interest share of payments', format: 'percent', precision: 1, info: 'The part of everything you pay that is interest rather than loan.' },
  ],
  compute: (v) => {
    const p = num(v.payment), r = num(v.rate), termS = num(v.term);
    if (p === null || r === null || !termS) return { principal: null };
    if (p <= 0 || r < 0) return { principal: null, error: 'Enter a payment above zero and a rate of zero or more.' };
    const n = Math.round(termS / 2629746); // seconds → months
    if (n < 1) return { principal: null, error: 'Enter a term of at least one month.' };
    if (n > 1200) return { principal: null, error: 'Enter a term of 100 years or less.' };
    const i = r / 1200;
    const principal = i === 0 ? p * n : (p * (1 - (1 + i) ** -n)) / i;
    const total = p * n;
    const interest = total - principal;
    const share = interest / total;
    return {
      principal, total, interest, share,
      tone: share > 0.4 ? 'warn' : 'good',
      badge: `Borrow up to ${money(principal, 0)}`,
      chart: {
        type: 'donut',
        title: 'Where your payments go',
        slices: [{ label: 'Loan amount', value: principal }, { label: 'Interest', value: Math.max(0, interest) }],
        format: { format: 'currency' },
        centerLabel: 'Total paid',
        centerValue: money(total, 0),
      },
      steps: [
        i === 0
          ? `Loan amount = ${money(p)} × ${n} = ${money(principal)}`
          : `Loan amount = ${money(p)} × (1 − (1 + ${+(i * 100).toFixed(4)}%)^−${n}) ÷ ${+(i * 100).toFixed(4)}% = ${money(principal)}`,
        `Total paid = ${money(p)} × ${n} = ${money(total)}`,
        `Interest = ${money(total)} − ${money(principal)} = ${money(interest)}`,
      ],
      note: 'Assumes a fixed rate, monthly compounding and equal payments from the end of the first month. This is arithmetic, not a lender offer: fees, insurance and your credit decide what you are actually approved for.',
    };
  },
  content: {
    formula: [
      'Monthly rate i = APR ÷ 12 ÷ 100',
      'Loan amount = payment × (1 − (1 + i)^−n) ÷ i  (payment × n if i = 0)',
      'Total paid = payment × n; interest = total paid − loan amount',
    ],
    body: [
      'Most loan calculators start from the amount and give you a payment. This one runs the other way: it starts from the monthly payment you can actually afford and tells you how large a loan that payment supports at a given rate and term.',
      'Each payment is worth a little less than its face value, because you pay it in the future. Adding up the present value of every payment gives the loan amount. A lower rate or a longer term both raise it.',
      'The payment here is only the loan payment. Insurance, tax and fees come on top, so leave room for them. Nothing here is financial advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A $500 monthly payment at 7% APR over 60 months supports a loan of $25,251. You pay $30,000 in total, so the interest is $4,749, or 15.8% of everything paid.',
        ],
      },
    ],
    faq: [
      { q: 'How much can I borrow with a $500 monthly payment?', a: 'It depends on the rate and term. At 7% over 60 months it is $25,251. Over 72 months at the same rate it would be higher, but you would pay more interest.' },
      { q: 'Does a longer term let me borrow more?', a: 'Yes, a longer term raises the loan amount a given payment supports, but it also raises the interest. A $1,500 payment at 6.5% over 360 months supports $237,316 but costs $302,684 in interest.' },
      { q: 'What if the rate is 0%?', a: 'Then the loan amount is just payment × months. $300 a month for 48 months is $14,400 with no interest.' },
      { q: 'Is this the amount a lender will approve?', a: 'No. Lenders look at your income, debts and credit, and the payment may need to cover insurance or tax too. Treat this as the arithmetic ceiling for your payment, not an offer.' },
    ],
    sources: [],
  },
  related: ['loan', 'loan-rate-from-payment', 'loan-term-from-payment', 'car-affordability'],
  examples: [
    // i = 0.07/12; 500*(1-(1+i)^-60)/i = 25250.9968; total 30000; interest 4749.0032; share 0.158300
    { values: { payment: 500, rate: 7, term: 5 * 31556952 }, expect: { principal: 25250.9968, total: 30000, interest: 4749.0032, share: 0.15830 }, tolerance: 0.01 },
    // i = 0.069/12 = 0.00575; 72 payments -> 23527.9882; interest 28800 - 23527.9882 = 5272.0118
    { values: { payment: 400, rate: 6.9, term: 6 * 31556952 }, expect: { principal: 23527.9882, interest: 5272.0118 }, tolerance: 0.01 },
    // 30 years at 6.5%: 237316.2293; total 540000; interest 302683.7707
    { values: { payment: 1500, rate: 6.5, term: 30 * 31556952 }, expect: { principal: 237316.2293, interest: 302683.7707 }, tolerance: 0.01 },
    // 0%: 300 * 48 = 14400
    { values: { payment: 300, rate: 0, term: 4 * 31556952 }, expect: { principal: 14400, total: 14400, interest: 0, share: 0 }, tolerance: 0.01 },
  ],
});
