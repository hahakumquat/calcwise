import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const lengthText = (months: number) => {
  const y = Math.floor(months / 12), m = months % 12;
  const parts = [];
  if (y > 0) parts.push(`${y} ${y === 1 ? 'year' : 'years'}`);
  if (m > 0) parts.push(`${m} ${m === 1 ? 'month' : 'months'}`);
  return parts.join(' ');
};

export default defineCalculator({
  slug: 'loan-term-from-payment',
  title: 'Loan Payoff Time From Monthly Payment',
  seoTitle: 'Loan Payoff Time Calculator',
  metaDescription: 'Find how many months it takes to pay off a loan at a fixed monthly payment, plus the final payment, total paid and total interest.',
  updated: '2026-11-30',
  category: 'finance',
  description: 'Enter your balance, interest rate and monthly payment to see how many payments it takes to clear the loan and what it costs in interest.',
  keywords: ['loan payoff time calculator', 'how long to pay off a loan', 'months to pay off loan', 'payoff date calculator', 'loan term from payment', 'car loan payoff time'],
  popular: false,
  inputs: [
    { id: 'balance', label: 'Loan balance', type: 'number', prefix: '$', default: 20000, min: 1, step: 500, info: 'What you owe today.' },
    { id: 'rate', label: 'Interest rate (APR)', type: 'number', suffix: '%', default: 7, min: 0, max: 100, step: 0.125, info: 'The annual rate on the loan. Enter 0 for an interest-free loan.' },
    { id: 'payment', label: 'Monthly payment', type: 'number', prefix: '$', default: 450, min: 0.01, step: 10, info: 'What you pay each month towards the loan, not counting insurance or other add-ons.' },
  ],
  outputs: [
    { id: 'payments', label: 'Number of payments', format: 'integer', primary: true, info: 'Monthly payments needed to clear the balance, counting the smaller final one.' },
    { id: 'length', label: 'Time to pay off', format: 'text', info: 'The same count in years and months.' },
    { id: 'last', label: 'Final payment', format: 'currency', info: 'The last payment is usually smaller than the others.' },
    { id: 'total', label: 'Total paid', format: 'currency', info: 'All payments added up.' },
    { id: 'interest', label: 'Total interest', format: 'currency', info: 'Total paid minus the starting balance.' },
  ],
  compute: (v) => {
    const b = num(v.balance), r = num(v.rate), p = num(v.payment);
    if (b === null || r === null || p === null) return { payments: null };
    if (b <= 0 || p <= 0 || r < 0) return { payments: null, error: 'Enter a balance and payment above zero, and a rate of zero or more.' };
    const i = r / 1200;
    const minimum = b * i;
    if (p <= minimum) {
      return { payments: null, error: `A payment of ${money(p)} only covers the monthly interest, so this loan never pays off. Pay at least ${money(minimum + 0.01)} a month.` };
    }
    const exact = i === 0 ? b / p : -Math.log(1 - (b * i) / p) / Math.log(1 + i);
    const N = Math.ceil(exact - 1e-9);
    if (N > 1200) return { payments: null, error: 'At this payment the loan would take more than 100 years. Try a larger payment.' };
    const g = (1 + i) ** (N - 1);
    const last = i === 0 ? b - p * (N - 1) : (b * g - (p * (g - 1)) / i) * (1 + i);
    const total = p * (N - 1) + last;
    const interest = total - b;
    // Balance after each year, plus the payoff point.
    const x: (number | string)[] = [], bal: number[] = [];
    let cur = b;
    x.push(0); bal.push(b);
    for (let m = 1; m <= N; m++) {
      cur = m === N ? 0 : cur * (1 + i) - p;
      if (m % 12 === 0 || m === N) { x.push(+(m / 12).toFixed(2)); bal.push(Math.max(0, cur)); }
    }
    const chart: ChartSpec = {
      type: 'area',
      title: 'Balance over time',
      x, xLabel: 'Years', xFormat: { format: 'number' },
      series: [{ name: 'Balance', values: bal }],
      yFormat: { format: 'currency' },
    };
    return {
      payments: N,
      length: lengthText(N),
      last, total, interest,
      tone: interest > b * 0.5 ? 'warn' : 'good',
      badge: `Paid off in ${lengthText(N)}`,
      chart,
      steps: [
        i === 0
          ? `Payments = ${money(b)} ÷ ${money(p)} = ${exact.toFixed(2)}, rounded up to ${N}`
          : `Payments = −ln(1 − ${money(b, 0)} × ${+(i * 100).toFixed(4)}% ÷ ${money(p)}) ÷ ln(1 + ${+(i * 100).toFixed(4)}%) = ${exact.toFixed(2)}, rounded up to ${N}`,
        `Final payment = ${money(last)}`,
        `Total paid = ${money(p)} × ${N - 1} + ${money(last)} = ${money(total)}`,
        `Interest = ${money(total)} − ${money(b)} = ${money(interest)}`,
      ],
      note: 'Assumes monthly compounding and a payment that never changes. Fees, daily-interest loans and payment dates can shift the result slightly, so check your lender\'s payoff quote.',
    };
  },
  content: {
    formula: [
      'Monthly rate i = APR ÷ 12 ÷ 100',
      'Payments n = −ln(1 − balance × i ÷ payment) ÷ ln(1 + i)  (balance ÷ payment if i = 0)',
      'Round n up; the last payment is the leftover balance plus its interest',
    ],
    body: [
      'If you know what you can pay each month, the number of payments follows from the balance and the rate. Each payment first covers that month\'s interest and the rest cuts the balance, so a bigger payment shortens the loan by more than you might expect.',
      'Enter the balance, the APR and your monthly payment. The calculator rounds up to whole payments and works out the smaller final payment, the total you will pay and the interest. If the payment is no more than one month of interest, the balance never falls, and the calculator tells you the least you would need to pay.',
      'This is arithmetic for a standard fixed-rate loan with monthly compounding. Fees and daily-interest loans differ slightly. Nothing here is financial advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A $20,000 balance at 7% APR with a $450 payment needs 51.6 payments, which rounds up to 52 (4 years 4 months). The final payment is $268.70, the total paid is $23,218.70 and the interest is $3,218.70.',
        ],
      },
    ],
    faq: [
      { q: 'How many months to pay off a loan at a given payment?', a: 'Divide the interest-adjusted balance using n = −ln(1 − balance × i ÷ payment) ÷ ln(1 + i) and round up. For $20,000 at 7% with $450 a month that is 52 payments.' },
      { q: 'Why is the last payment smaller?', a: 'Because the count is rounded up to whole payments. In the example the 52nd payment only needs to clear what is left, $268.70.' },
      { q: 'Why does it say the loan never pays off?', a: 'If your payment is no more than the monthly interest (balance × APR ÷ 12), the balance does not fall. For $15,000 at 24%, interest is $300 a month, so $300 never pays it off but $300.01 does, very slowly.' },
      { q: 'What if my rate is 0%?', a: 'Then the payments are just balance ÷ payment, rounded up. $8,000 at $250 a month is 32 payments with no interest.' },
    ],
    sources: [],
  },
  related: ['loan', 'loan-rate-from-payment', 'balloon-loan', 'long-term-gain-wait'],
  examples: [
    // i = 0.07/12; n = -ln(1 - 20000*i/450)/ln(1+i) = 51.5964 -> 52; last 268.70; total 450*51 + 268.70 = 23218.70; interest 3218.70
    { values: { balance: 20000, rate: 7, payment: 450 }, expect: { payments: 52, length: '4 years 4 months', last: 268.6987, total: 23218.6987, interest: 3218.6987 }, tolerance: 0.01 },
    // 0%: 8000 / 250 = 32 exactly
    { values: { balance: 8000, rate: 0, payment: 250 }, expect: { payments: 32, last: 250, interest: 0 }, tolerance: 0.01 },
    // i = 0.02; n = 70.0056 -> 71; last 2.2531; total 400*70 + 2.2531 = 28002.25; interest 13002.25
    { values: { balance: 15000, rate: 24, payment: 400 }, expect: { payments: 71, last: 2.2531, total: 28002.2531, interest: 13002.2531 }, tolerance: 0.01 },
  ],
});
