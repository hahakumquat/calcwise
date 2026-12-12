import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, amortizedPayment, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'car-loan-refinance',
  title: 'Car Loan Refinance Calculator',
  category: 'finance',
  description: 'Should you refinance your car loan? Compare your current payment with a new rate and term, then see net savings after fees and the break-even month.',
  keywords: ['car loan refinance calculator', 'should I refinance my car loan', 'auto loan refinance savings', 'car refinance break even', 'lower car payment'],
  updated: '2026-12-12',
  inputs: [
    { id: 'balance', label: 'Loan balance', type: 'number', prefix: '$', default: 18000, min: 0, step: 500, info: 'What you owe on the car now, from your lender.' },
    { id: 'currentRate', label: 'Current interest rate (APR)', type: 'number', suffix: '%', default: 9, min: 0, step: 0.125, info: 'The APR on your current loan.' },
    { id: 'monthsLeft', label: 'Months left on current loan', type: 'number', suffix: 'months', default: 48, min: 1, step: 1, info: 'Payments remaining on the loan you have now.' },
    { id: 'newRate', label: 'New interest rate (APR)', type: 'number', suffix: '%', default: 5.5, min: 0, step: 0.125, info: 'The APR on the refinance offer.' },
    { id: 'newTerm', label: 'New loan term', type: 'number', suffix: 'months', default: 48, min: 1, step: 1, info: 'Months on the new loan. A longer term lowers the payment but usually adds interest.' },
    { id: 'fees', label: 'Refinance fees', type: 'number', prefix: '$', default: 150, min: 0, step: 25, info: 'Title, registration and lender fees to set up the new loan. Enter 0 if none.' },
  ],
  outputs: [
    { id: 'savings', label: 'Net savings over the loan', format: 'currency', primary: true, help: 'Negative means refinancing costs more overall.', info: 'Old payment × months left − new payment × new term − fees.' },
    { id: 'currentPayment', label: 'Current monthly payment', format: 'currency', info: 'Worked out from the balance, APR and months left.' },
    { id: 'newPayment', label: 'New monthly payment', format: 'currency', info: 'The same balance at the new APR and term.' },
    { id: 'drop', label: 'Monthly payment change', format: 'currency', help: 'Positive means the new payment is lower.', info: 'Current payment minus new payment.' },
    { id: 'breakEven', label: 'Months to earn back the fees', format: 'number', precision: 1, suffix: 'months', info: 'Fees ÷ monthly payment drop. Blank if the payment does not fall.' },
  ],
  compute: (v) => {
    const B = num(v.balance), r1 = num(v.currentRate), n1 = num(v.monthsLeft), r2 = num(v.newRate), n2 = num(v.newTerm), fees = num(v.fees);
    if ([B, r1, n1, r2, n2, fees].some((x) => x === null)) return { savings: null };
    if (B! <= 0 || r1! < 0 || r2! < 0 || fees! < 0) return { savings: null, error: 'Enter a balance above 0 and rates and fees of 0 or more.' };
    const m1 = Math.round(n1!), m2 = Math.round(n2!);
    if (m1 < 1 || m2 < 1) return { savings: null, error: 'Loan terms must be at least one month.' };
    const p1 = amortizedPayment(B!, r1!, m1);
    const p2 = amortizedPayment(B!, r2!, m2);
    const drop = p1 - p2;
    const total1 = p1 * m1, total2 = p2 * m2 + fees!;
    const savings = total1 - total2;
    const breakEven = drop > 0 ? fees! / drop : null;
    return {
      savings, currentPayment: p1, newPayment: p2, drop, breakEven,
      tone: savings > 0 ? 'good' : savings < 0 ? 'warn' : 'ok',
      badge: savings > 0 ? `Saves ${money(savings, 0)} after fees` : savings < 0 ? `Costs ${money(-savings, 0)} more` : 'Break-even',
      chart: { type: 'bar', title: 'Total paid, fees included', categories: ['Keep current loan', 'Refinance'], series: [{ name: 'Total paid', values: [total1, total2] }], format: CURRENCY, highlight: 1 },
      steps: [
        `Current payment = ${money(B!, 0)} at ${r1}% over ${m1} months = ${money(p1)}`,
        `New payment = ${money(B!, 0)} at ${r2}% over ${m2} months = ${money(p2)}`,
        `Monthly change = ${money(p1)} − ${money(p2)} = ${money(drop)}`,
        `Net savings = ${money(p1)} × ${m1} − ${money(p2)} × ${m2} − ${money(fees!)} = ${money(savings)}`,
        breakEven === null ? 'The payment does not fall, so there is no monthly saving to earn back the fees.' : `Break-even = ${money(fees!)} ÷ ${money(drop)} = ${+breakEven.toFixed(1)} months`,
      ],
      note: 'Assumes a fixed rate with no prepayment penalty on the old loan. Check for one, and for any change in the loan balance from rolled-in fees. Not financial advice.',
    };
  },
  content: {
    formula: [
      'Payment = balance × i ÷ (1 − (1 + i)^−n), with i = APR ÷ 12 and n = months',
      'Net savings = old payment × months left − new payment × new term − fees',
      'Break-even months = fees ÷ (old payment − new payment)',
    ],
    body: [
      'Refinancing a car loan replaces it with a new one, ideally at a lower rate. This calculator runs your balance through both loans and shows the payment change, the net savings after fees and how long the fees take to earn back.',
      'The term matters as much as the rate. A lower rate over the same term saves interest. Stretching to a longer term lowers the payment but can leave you with less net savings, or a loss.',
      'Fees are included, and the new loan is assumed to cover the same balance. Everything runs in your browser and nothing is stored.',
    ],
    sections: [
      {
        heading: 'When refinancing tends to make sense',
        paragraphs: ['A lower rate than your current one, a credit score that has improved since you took the loan, and plenty of months left all help. If the loan is nearly paid off, there is little interest left to save.'],
      },
    ],
    faq: [
      { q: 'What does refinancing $18,000 from 9% to 5.5% over 48 months save?', a: 'The payment falls from $447.93 to $418.62, a drop of $29.31 a month. After a $150 fee, you save $1,257.08 over the loan.' },
      { q: 'How long until the fees pay for themselves?', a: 'With a $150 fee and a $29.31 monthly drop, about 5.1 months.' },
      { q: 'What if I stretch the new loan to 60 months?', a: 'At 5.5% over 60 months the payment is $343.82, much lower each month, but net savings shrink to $721.42 because you pay interest for 12 more months.' },
      { q: 'Does this include a prepayment penalty?', a: 'No. Check whether your current loan charges one and add it to the fees.' },
    ],
    sources: [
      { label: 'Consumer Financial Protection Bureau: auto loans', url: 'https://www.consumerfinance.gov/consumer-tools/auto-loans/' },
    ],
  },
  related: ['auto-loan', 'refinance', 'loan-comparison', 'car-negative-equity-rollover', 'car-loan-interest-deduction'],
  examples: [
    { // 18,000 at 9%/48: 447.9308; at 5.5%/48: 418.6166; drop 29.3142; 447.9308*48 - 418.6166*48 - 150 = 1,257.0820; 150/29.3142 = 5.117
      values: { balance: 18000, currentRate: 9, monthsLeft: 48, newRate: 5.5, newTerm: 48, fees: 150 },
      expect: { currentPayment: 447.9308, newPayment: 418.6166, drop: 29.3142, savings: 1257.082, breakEven: 5.117 },
      tolerance: 0.001,
    },
    { // 5.5%/60: 343.8209; 447.9308*48 = 21,500.68 - 343.8209*60 = 20,629.26 - 150 = 721.42
      values: { balance: 18000, currentRate: 9, monthsLeft: 48, newRate: 5.5, newTerm: 60, fees: 150 },
      expect: { newPayment: 343.8209, savings: 721.4215 },
      tolerance: 0.001,
    },
  ],
});
