import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'bridge-loan-cost',
  title: 'Bridge Loan Cost Calculator',
  category: 'finance',
  description: 'Work out what a bridge loan really costs: monthly interest-only payment, points, fees, total cost and the yearly rate once you add everything up.',
  keywords: ['bridge loan calculator', 'bridge loan cost', 'bridge loan interest only', 'bridge loan points and fees', 'bridging loan cost'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'loan', label: 'Loan amount', type: 'number', prefix: '$', default: 200000, min: 1, step: 5000, info: 'The amount you borrow to bridge the gap.' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', suffix: '%', default: 9, min: 0.1, max: 40, step: 0.25, info: 'The stated yearly rate. Bridge loans are usually interest-only.' },
    { id: 'months', label: 'Months outstanding', type: 'number', default: 6, min: 1, max: 60, step: 1, info: 'How long until you repay it, usually when your old home sells.' },
    { id: 'points', label: 'Origination points', type: 'number', suffix: '%', default: 1, min: 0, max: 10, step: 0.25, info: 'A fee charged as a percent of the loan. One point is 1%.' },
    { id: 'fees', label: 'Fixed fees', type: 'number', prefix: '$', default: 1500, min: 0, step: 100, info: 'Appraisal, legal, title and other flat costs.' },
  ],
  outputs: [
    { id: 'total', label: 'Total cost of the bridge loan', format: 'currency', precision: 0, primary: true, info: 'Interest plus points plus fixed fees.' },
    { id: 'monthly', label: 'Monthly interest-only payment', format: 'currency', precision: 2, info: 'Loan × yearly rate ÷ 12. No principal is repaid until the end.' },
    { id: 'interest', label: 'Total interest', format: 'currency', precision: 0, info: 'Monthly payment times months outstanding.' },
    { id: 'pointsCost', label: 'Points cost', format: 'currency', precision: 0, info: 'Loan × points ÷ 100.' },
    { id: 'pctOfLoan', label: 'Total cost as a share of the loan', format: 'percent', precision: 2, info: 'Total cost ÷ loan amount.' },
    { id: 'annualised', label: 'Effective yearly rate', format: 'percent', precision: 2, info: 'Total cost as a share of the loan, scaled to 12 months. A simple measure, not a legal APR.' },
  ],
  compute: (v) => {
    const loan = num(v.loan);
    const rate = num(v.rate);
    const months = num(v.months);
    const points = num(v.points);
    const fees = num(v.fees);
    if ([loan, rate, months, points, fees].some((x) => x === null)) return { total: null };
    if (loan! <= 0 || rate! <= 0 || months! < 1 || points! < 0 || fees! < 0) return { total: null };
    const monthly = (loan! * rate!) / 1200;
    const interest = monthly * months!;
    const pointsCost = (loan! * points!) / 100;
    const total = interest + pointsCost + fees!;
    const pctOfLoan = total / loan!;
    const annualised = (pctOfLoan * 12) / months!;
    return {
      total,
      monthly,
      interest,
      pointsCost,
      pctOfLoan,
      annualised,
      chart: {
        type: 'donut',
        title: 'Where the cost goes',
        format: { format: 'currency', precision: 0 },
        slices: [
          { label: 'Interest', value: interest },
          { label: 'Points', value: pointsCost },
          { label: 'Fixed fees', value: fees! },
        ].filter((s) => s.value > 0),
        centerValue: money(total, 0),
        centerLabel: 'Total cost',
      },
      steps: [
        `Monthly payment = ${money(loan!, 0)} × ${rate}% ÷ 12 = ${money(monthly)}`,
        `Interest = ${money(monthly)} × ${months} = ${money(interest, 0)}`,
        `Points = ${money(loan!, 0)} × ${points}% = ${money(pointsCost, 0)}`,
        `Total = ${money(interest, 0)} + ${money(pointsCost, 0)} + ${money(fees!, 0)} = ${money(total, 0)}`,
      ],
      note: 'Every extra month adds one more interest payment. A delayed sale makes a bridge loan cost more than planned.',
    };
  },
  content: {
    formula: [
      'Monthly interest = loan × yearly rate ÷ 12',
      'Total cost = monthly interest × months + loan × points ÷ 100 + fixed fees',
      'Effective yearly rate = (total cost ÷ loan) × 12 ÷ months',
    ],
    body: [
      'A bridge loan covers the gap between buying a new home and selling your old one. Lenders usually charge interest only, plus points and fees, and expect repayment when the old home sells. Because the loan is short, the up-front costs matter a lot.',
      'For a $200,000 loan at 9% for 6 months with 1 point and $1,500 of fees, the payment is $1,500 a month. Interest is $9,000, points are $2,000 and fees are $1,500, so the total is $12,500. That is 6.25% of the loan, an effective 12.5% a year, well above the 9% stated rate.',
      'Compare it with other ways to bridge the gap, such as a home equity line of credit, using the HELOC borrowing power calculator. If the sale could slip, run the numbers with extra months.',
    ],
    faq: [
      { q: 'Why is the effective rate higher than the stated rate?', a: 'Points and fixed fees are spread over only a few months. The shorter the loan, the more they add to the yearly cost.' },
      { q: 'Do bridge loans require monthly payments?', a: 'Often interest-only payments, sometimes rolled into the loan. Terms differ, so check the quote.' },
      { q: 'Is the effective rate the same as APR?', a: 'No. This is a simple measure that spreads total cost over the loan amount and time. A lender’s APR follows legal rules and may differ.' },
      { q: 'What if my old home takes longer to sell?', a: 'Each extra month adds another interest payment, and some loans have extension fees. Try a longer term here to see the effect.' },
      { q: 'Are there alternatives?', a: 'A HELOC on your current home, a home equity loan, or a contingent offer can sometimes cost less. Ask for quotes on each.' },
    ],
    sources: [
      { label: 'CFPB: What is a home equity line of credit?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-home-equity-line-of-credit-heloc-en-1853/' },
    ],
  },
  related: ['heloc-borrowing-power', 'mortgage', 'refinance', 'mortgage-points'],
  examples: [
    {
      // python: monthly 1500; interest 9000; points 2000; total 12500; 6.25%; annualised 12.5%
      values: { loan: 200000, rate: 9, months: 6, points: 1, fees: 1500 },
      expect: { monthly: 1500, interest: 9000, pointsCost: 2000, total: 12500, pctOfLoan: 0.0625, annualised: 0.125 },
      tolerance: 1e-6,
    },
    {
      // 350000 @10.5% 4 months 2 pts 2500: monthly 3062.5; interest 12250; points 7000; total 21750; 6.2143%; 18.643%
      values: { loan: 350000, rate: 10.5, months: 4, points: 2, fees: 2500 },
      expect: { monthly: 3062.5, interest: 12250, pointsCost: 7000, total: 21750, pctOfLoan: 0.062143, annualised: 0.186429 },
      tolerance: 1e-5,
    },
    {
      values: { loan: 120000, rate: 8, months: 12, points: 0, fees: 0 },
      expect: { monthly: 800, interest: 9600, pointsCost: 0, total: 9600, pctOfLoan: 0.08, annualised: 0.08 },
      tolerance: 1e-6,
    },
  ],
});
