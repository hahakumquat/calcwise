import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'hoa-special-assessment-cost',
  title: 'HOA Special Assessment Cost Calculator',
  category: 'finance',
  description: 'Split an HOA special assessment across units, then see your share, the monthly payment on a payment plan, the interest, and your new monthly housing outlay.',
  keywords: ['hoa special assessment calculator', 'hoa special assessment how much', 'special assessment payment plan', 'pay special assessment lump sum or loan', 'condo special assessment cost'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'total', label: 'Total special assessment', type: 'number', prefix: '$', default: 480000, min: 0, step: 5000, info: 'The full amount the association is billing across all owners.' },
    { id: 'units', label: 'Number of units', type: 'number', default: 60, min: 1, step: 1, info: 'Units sharing the cost equally. Some associations split by ownership share instead, so check your bylaws.' },
    { id: 'years', label: 'Years to pay', type: 'number', suffix: 'years', default: 5, min: 0.25, max: 40, step: 0.25, info: 'Length of the payment plan or loan.' },
    { id: 'apr', label: 'Loan or plan APR', type: 'number', suffix: '%', default: 8, min: 0, max: 40, step: 0.1, info: 'Interest rate on the payment plan or a personal loan. Terms differ by association; use 0 for an interest-free plan.' },
    { id: 'dues', label: 'Current monthly dues', type: 'number', prefix: '$', default: 350, min: 0, step: 10, info: 'What you already pay the association each month.' },
  ],
  outputs: [
    { id: 'share', label: 'Your share of the assessment', format: 'currency', precision: 2, primary: true, info: 'Total assessment divided by the number of units.' },
    { id: 'payment', label: 'Monthly payment on the plan', format: 'currency', precision: 2, info: 'Level payment that repays your share over the term.' },
    { id: 'totalPaid', label: 'Total paid over the term', format: 'currency', precision: 2, info: 'Monthly payment times the number of months.' },
    { id: 'interest', label: 'Interest cost', format: 'currency', precision: 2, info: 'Total paid minus your share.' },
    { id: 'outlay', label: 'New monthly dues plus payment', format: 'currency', precision: 2, info: 'Current dues plus the monthly payment, while the plan runs.' },
  ],
  compute: (v) => {
    const total = num(v.total);
    const units = num(v.units);
    const years = num(v.years);
    const apr = num(v.apr);
    const dues = num(v.dues);
    if (total === null || units === null || years === null || apr === null || dues === null) return { share: null };
    if (total < 0 || units < 1 || years <= 0 || apr < 0 || dues < 0) return { share: null };
    const share = total / units;
    const n = Math.round(years * 12);
    if (n < 1) return { share: null };
    const r = apr / 100 / 12;
    const payment = r === 0 ? share / n : (share * r) / (1 - Math.pow(1 + r, -n));
    const totalPaid = payment * n;
    const interest = totalPaid - share;
    const outlay = dues + payment;
    const interestShare = totalPaid > 0 ? interest / totalPaid : 0;
    return {
      share,
      payment,
      totalPaid,
      interest,
      outlay,
      tone: interestShare > 0.2 ? 'bad' : interestShare > 0.05 ? 'warn' : 'good',
      badge: interest <= 0.005 ? 'No interest' : `${money(interest, 0)} in interest`,
      chart: {
        type: 'bar',
        title: 'Lump sum versus payment plan',
        categories: ['Pay in full now', 'Total on the plan', 'Interest only'],
        series: [{ name: 'Cost', values: [share, totalPaid, interest] }],
        format: { format: 'currency', precision: 0 },
        highlight: 1,
      },
      steps: [
        `Your share = ${money(total, 0)} ÷ ${+units.toFixed(3)} units = ${money(share, 2)}`,
        r === 0
          ? `Payment = ${money(share, 2)} ÷ ${n} months = ${money(payment, 2)}`
          : `Payment = ${money(share, 2)} × r ÷ (1 − (1 + r)^−${n}) with r = ${+apr.toFixed(3)}% ÷ 12 = ${money(payment, 2)}`,
        `Total paid = ${money(payment, 2)} × ${n} = ${money(totalPaid, 2)}`,
        `Interest = ${money(totalPaid, 2)} − ${money(share, 2)} = ${money(interest, 2)}`,
        `Dues plus payment = ${money(dues, 2)} + ${money(payment, 2)} = ${money(outlay, 2)} a month`,
      ],
      note: `Paying your ${money(share, 2)} share up front avoids ${money(interest, 2)} in interest. Payment-plan terms differ by association, and the APR is your input. This is an estimate, not legal or financial advice.`,
    };
  },
  content: {
    formula: [
      'Your share = total assessment ÷ number of units',
      'r = APR ÷ 12 and n = years × 12',
      'Monthly payment = share × r ÷ (1 − (1 + r)^−n); if APR is 0, share ÷ n',
      'Total paid = payment × n, and interest = total paid − share',
      'New monthly outlay = current dues + monthly payment',
    ],
    body: [
      'A special assessment is a one-off bill an HOA sends owners when reserves do not cover a big cost, such as a roof, elevator or structural repair. When the cost is split equally, your share is simply the total divided by the number of units: $480,000 across 60 units is $8,000 each.',
      'If you cannot pay $8,000 at once, an association payment plan or a personal loan spreads it out. At 8% APR over 5 years the payment is $162.21 a month, you pay $9,732.67 in total, and $1,732.67 of that is interest. Add your $350 monthly dues and the housing outlay is $512.21 a month while the plan runs.',
      'Compare the interest cost with what your savings earn. Terms vary by association, and some split costs by ownership percentage rather than equally, so read your governing documents. This is general arithmetic, not legal or financial advice.',
    ],
    faq: [
      { q: 'How much is my share of an HOA special assessment?', a: 'With equal shares it is the total divided by the number of units. In the example, $480,000 across 60 units is $8,000 per unit.' },
      { q: 'What is the monthly payment on a payment plan?', a: 'At 8% APR over 5 years, an $8,000 share costs $162.21 a month. A lower rate or a longer plan changes this; the calculator updates as you edit the inputs.' },
      { q: 'How much interest will I pay?', a: 'In the example you pay $9,732.67 in total, so interest is $1,732.67. Paying the $8,000 up front avoids all of it.' },
      { q: 'What if the plan has no interest?', a: 'Set the APR to 0. The payment is then your share divided by the number of months.' },
      { q: 'Does my monthly HOA bill go up?', a: 'Only while you repay. Dues of $350 plus the $162.21 payment make $512.21 a month in the example. Your regular dues are unchanged once the plan ends.' },
      { q: 'Is this legal or financial advice?', a: 'No. It is an estimate. Your association sets how shares are split and whether a payment plan exists, so check your bylaws and notice.' },
    ],
    sources: [],
  },
  related: ['mortgage', 'loan', 'closing-costs-estimator', 'home-maintenance-budget'],
  examples: [
    {
      // share 480000/60 = 8000; r = 0.08/12, n = 60; payment 8000*r/(1-(1+r)^-60) = 162.2112 (python 162.21115430731084)
      // total paid 9732.669258; interest 1732.669258; dues + payment 512.211154
      values: { total: 480000, units: 60, years: 5, apr: 8, dues: 350 },
      expect: { share: 8000, payment: 162.21115430731084, totalPaid: 9732.669258438651, interest: 1732.669258438651, outlay: 512.2111543073108 },
      tolerance: 0.005,
    },
    {
      // APR 0: share 12000/10 = 1200; n = 24; payment 1200/24 = 50; total 1200; interest 0; outlay 300+50 = 350
      values: { total: 12000, units: 10, years: 2, apr: 0, dues: 300 },
      expect: { share: 1200, payment: 50, totalPaid: 1200, interest: 0, outlay: 350 },
      tolerance: 1e-6,
    },
  ],
});
