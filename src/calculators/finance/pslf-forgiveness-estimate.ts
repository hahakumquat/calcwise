import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'pslf-forgiveness-estimate',
  title: 'PSLF Forgiveness Calculator',
  metaDescription: 'Estimate how much student loan balance Public Service Loan Forgiveness (PSLF) could wipe out after 120 qualifying payments, and what you pay until then.',
  updated: '2026-12-12',
  category: 'finance',
  description: 'Estimate the balance forgiven under PSLF, what you still pay before then, and how much that saves versus paying the loan off in full.',
  keywords: ['pslf calculator', 'public service loan forgiveness calculator', 'pslf forgiveness estimate', '120 qualifying payments', 'how much will pslf forgive'],
  inputs: [
    { id: 'balance', label: 'Loan balance', type: 'number', prefix: '$', default: 80000, min: 0, step: 1000, info: 'Your current balance on eligible federal Direct Loans.' },
    { id: 'rate', label: 'Interest rate', type: 'number', suffix: '%', default: 6, min: 0, max: 40, step: 0.1, info: 'Your average annual interest rate.' },
    { id: 'payment', label: 'Monthly payment', type: 'number', prefix: '$', default: 500, min: 0, step: 10, info: 'Your current required monthly payment. This estimate holds it fixed; recertified income can change it.' },
    { id: 'made', label: 'Qualifying payments already made', type: 'number', default: 36, min: 0, step: 1, info: 'Count only payments studentaid.gov credits as qualifying. Check your PSLF tracker.' },
    { id: 'needed', label: 'Payments needed', type: 'number', default: 120, min: 1, step: 1, info: 'PSLF requires 120 qualifying payments. Check studentaid.gov in case the rule changes.' },
  ],
  outputs: [
    { id: 'forgiven', label: 'Balance forgiven', format: 'currency', precision: 2, primary: true, info: 'What is left on the loan after the remaining qualifying payments.' },
    { id: 'left', label: 'Payments left', format: 'integer', info: 'Payments needed minus payments already made, never below zero.' },
    { id: 'years', label: 'Years left', format: 'number', precision: 2, suffix: 'years', info: 'Payments left divided by 12.' },
    { id: 'paid', label: 'You still pay before forgiveness', format: 'currency', precision: 2, info: 'The sum of the remaining payments until forgiveness (or until the loan is paid off, if sooner).' },
    { id: 'fullMonths', label: 'Months to pay off in full', format: 'text', info: 'How long the same payment would take to clear the whole loan with no forgiveness.' },
    { id: 'fullTotal', label: 'Total to pay off in full', format: 'currency', precision: 2, info: 'Everything you would pay at the same payment with no forgiveness.' },
    { id: 'saving', label: 'What PSLF saves you', format: 'currency', precision: 2, info: 'Total to pay off in full minus what you still pay before forgiveness.' },
  ],
  compute: (v) => {
    const B = num(v.balance), r = num(v.rate), P = num(v.payment), made = num(v.made), need = num(v.needed);
    if (B === null || r === null || P === null || made === null || need === null) return { forgiven: null };
    if (B < 0 || r < 0 || P < 0 || made < 0 || need < 1) return { forgiven: null, error: 'Enter amounts of zero or more, and at least 1 payment needed.' };
    if (r > 40) return { forgiven: null, error: 'Enter an interest rate of 40% or less.' };

    const n = Math.max(0, Math.round(need) - Math.round(made));
    const mr = r / 1200;
    let bal = B, paid = 0, payoffAt = 0;
    const bals: number[] = [B];
    for (let k = 1; k <= n; k++) {
      bal *= 1 + mr;
      const pay = Math.min(P, bal);
      bal -= pay;
      paid += pay;
      if (bal < 0.005) { bal = 0; if (!payoffAt) payoffAt = k; }
      bals.push(bal);
      if (bal === 0) break;
    }
    const forgiven = bal;

    // Full payoff at the same payment
    let f = B, total = 0, months = 0, never = false;
    if (B > 0) {
      while (f >= 0.005) {
        f *= 1 + mr;
        if (months >= 1200 || P <= 0) { never = true; break; }
        const pay = Math.min(P, f);
        f -= pay; total += pay; months++;
        if (months > 12 && P <= B * mr) { never = true; break; }
      }
    }
    const saving = never ? null : total - paid;
    const years = n / 12;
    const yrs = Math.floor(months / 12), mo = months % 12;

    const xs = bals.map((_, i) => i);
    return {
      forgiven,
      left: n,
      years,
      paid,
      fullMonths: never ? 'Never at this payment' : `${months} months (${yrs} y ${mo} m)`,
      fullTotal: never ? null : total,
      saving,
      tone: forgiven > 0 ? 'good' : 'ok',
      badge: forgiven > 0 ? `${money(forgiven, 0)} forgiven after ${n} more payments` : 'Paid off before forgiveness',
      chart: {
        type: 'area',
        title: 'Loan balance until forgiveness',
        x: xs,
        xLabel: 'Payments from now',
        yFormat: CURRENCY,
        series: [{ name: 'Balance', values: bals }],
      },
      steps: [
        `Payments left = ${Math.round(need)} − ${Math.round(made)} = ${n} (${years.toFixed(2)} years)`,
        `Each month: balance × (1 + ${r}% ÷ 12), then subtract the payment of ${money(P, 2)}`,
        `After ${n} payments you paid ${money(paid, 2)} and ${money(forgiven, 2)} is left to forgive`,
      ],
      note: 'General information, not financial advice. Only qualifying payments on eligible loans, while working full time for a qualifying employer, count. Check studentaid.gov for the rules and for how forgiven amounts are taxed.',
    };
  },
  content: {
    formula: [
      'Payments left = payments needed − qualifying payments made',
      'Each month: balance = balance × (1 + annual rate ÷ 12) − payment',
      'Forgiven = balance after the payments left; paid = sum of those payments',
    ],
    body: [
      'Public Service Loan Forgiveness (PSLF) cancels the remaining balance on eligible federal Direct Loans after 120 qualifying monthly payments made while working full time for a qualifying employer, such as a government or non-profit organization.',
      'This calculator takes your balance, rate and current payment, runs the remaining payments month by month, and shows what is left to forgive. Example: $80,000 at 6% with a $500 payment and 36 payments made leaves 84 payments (7 years). You pay $42,000 more, and $69,592.61 is forgiven.',
      'For comparison it also shows paying the same loan off in full at the same payment: 323 months and $161,346.08 in total, so PSLF saves $119,346.08 in that case. Everything runs in your browser and nothing is saved.',
    ],
    sections: [
      {
        heading: 'What the estimate leaves out',
        paragraphs: [
          'The payment is held fixed. On an income-driven plan your payment changes when you recertify income, so update the payment as it does. Only payments studentaid.gov credits as qualifying count, so use the number from your PSLF tracker rather than your own count of months.',
        ],
      },
    ],
    faq: [
      { q: 'How many payments does PSLF need?', a: '120 qualifying payments. The calculator uses 120 by default and lets you edit it. Check studentaid.gov for the current rule.' },
      { q: 'What do I get with $80,000 at 6%, $500 a month and 36 payments made?', a: 'There are 84 payments (7.00 years) left. You pay $42,000.00 more and $69,592.61 is forgiven. Paying it off in full instead takes 323 months and $161,346.08, so PSLF saves $119,346.08.' },
      { q: 'What if my loan is paid off before 120 payments?', a: 'Then nothing is forgiven. For $30,000 at 5%, $500 a month and 60 payments made, you would pay $30,000.00 before forgiveness and $4,497.72 would still be forgiven. A larger payment can clear the loan first, and then the forgiven amount shows $0.' },
      { q: 'Which payments count?', a: 'Only qualifying payments on eligible loans, made while working full time for a qualifying employer. Check your count on studentaid.gov.' },
      { q: 'Is the forgiven amount taxed?', a: 'PSLF forgiveness is not treated as federal taxable income under current rules, but check studentaid.gov and the IRS for your situation. This is not tax or financial advice.' },
      { q: 'Does the calculator handle payment changes?', a: 'No. It holds your payment fixed, so enter your current payment and rerun it if your payment changes after recertification.' },
    ],
    sources: [
      { label: 'Federal Student Aid: Public Service Loan Forgiveness', url: 'https://studentaid.gov/manage-loans/forgiveness-cancellation/public-service' },
      { label: '34 CFR 685.219: Public Service Loan Forgiveness Program', url: 'https://www.ecfr.gov/current/title-34/section-685.219' },
    ],
  },
  related: ['idr-student-loan-payment', 'student-loan-payoff', 'student-loan-refinance'],
  examples: [
    // 84 payments at 6%/12 on 80,000 with 500 paid: balance left 69,592.61; paid 84*500 = 42,000
    { values: { balance: 80000, rate: 6, payment: 500, made: 36, needed: 120 }, expect: { forgiven: 69592.61, left: 84, years: 7, paid: 42000, fullTotal: 161346.08, saving: 119346.08 }, tolerance: 0.01 },
    // 30,000 at 5%, 500, 60 made: 60 left; balance 4,497.72; paid 30,000
    { values: { balance: 30000, rate: 5, payment: 500, made: 60, needed: 120 }, expect: { forgiven: 4497.72, left: 60, paid: 30000 }, tolerance: 0.01 },
  ],
});
