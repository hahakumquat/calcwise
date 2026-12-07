import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'late-fee-true-cost',
  title: 'Late Fee True Cost Calculator',
  category: 'finance',
  description: 'See a late fee as a share of the bill, as a simple annual rate and as a cost per day late, so you can judge whether paying late is ever worth it.',
  keywords: ['late fee calculator', 'late fee apr', 'is a late fee worth paying', 'late payment fee as annual rate', 'cost per day late'],
  updated: '2026-12-04',
  inputs: [
    { id: 'bill', label: 'Bill amount', type: 'number', prefix: '$', default: 120, min: 0, step: 1, info: 'The amount that was due.' },
    { id: 'fee', label: 'Late fee', type: 'number', prefix: '$', default: 29, min: 0, step: 1, info: 'The one-off fee charged for paying late.' },
    { id: 'days', label: 'Days late', type: 'number', default: 5, min: 1, step: 1, suffix: 'days', info: 'How many days past the due date you paid.' },
  ],
  outputs: [
    { id: 'rate', label: 'Simple annual rate', format: 'percent', precision: 1, primary: true, info: 'Fee ÷ bill × 365 ÷ days late. Shows scale only.' },
    { id: 'share', label: 'Fee as share of the bill', format: 'percent', precision: 2, info: 'The late fee divided by the bill amount, as a percentage.' },
    { id: 'perDay', label: 'Fee per day late', format: 'currency', info: 'The late fee divided by the number of days you were late.' },
  ],
  compute: (v) => {
    const b = num(v.bill), f = num(v.fee), d = num(v.days);
    if ([b, f, d].some((x) => x === null)) return { rate: null };
    if ((b as number) <= 0 || (f as number) < 0 || (d as number) <= 0) return { rate: null, error: 'Bill and days late must be above zero, and the fee cannot be negative.' };
    const B = b as number, F = f as number, D = d as number;
    const share = F / B;
    const rate = share * 365 / D;
    const perDay = F / D;
    return {
      rate,
      share,
      perDay,
      tone: share > 0.1 ? 'warn' : 'ok',
      badge: `${fmt(share * 100, 1)}% of the bill for ${fmt(D, 0)} days`,
      note: `A $${fmt(F)} fee on a $${fmt(B)} bill works out to about ${fmt(rate * 100, 1)}% a year if you read it as interest. A one-off fee is not a loan, so use the number only to see the scale.`,
      chart: {
        type: 'bar' as const,
        title: 'Fee per day late by days late',
        categories: ['1 day', `${fmt(D, 0)} days`, '30 days'],
        series: [{ name: 'Fee per day', values: [F, perDay, F / 30] }],
        format: { format: 'currency' as const },
        highlight: 1,
      },
      steps: [
        `Share of bill = $${fmt(F)} ÷ $${fmt(B)} = ${fmt(share * 100, 2)}%`,
        `Annual rate = ${fmt(share * 100, 2)}% × 365 ÷ ${fmt(D, 0)} = ${fmt(rate * 100, 1)}%`,
        `Per day late = $${fmt(F)} ÷ ${fmt(D, 0)} = $${fmt(perDay)}`,
      ],
    };
  },
  content: {
    formula: [
      'Share of bill = fee ÷ bill',
      'Simple annual rate = fee ÷ bill × 365 ÷ days late',
      'Fee per day late = fee ÷ days late',
    ],
    body: [
      'A late fee feels small next to the bill, but it is charged for a very short stretch of time. Turning it into an annual rate shows how expensive that short delay is compared with ordinary borrowing.',
      'The rate here is a simple, non-compounding figure. A late fee is a one-off charge, not a loan, so treat the percentage as a measure of scale rather than an official APR.',
      'Check your own agreement: some providers waive a first late fee, and some charge the fee once however late you are. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does a $29 late fee on a $120 bill work out to?', a: 'It is 24.17% of the bill. Paid 5 days late, that is a simple annual rate of 1,764.2% and $5.80 for each day late.' },
      { q: 'Is a late fee the same as interest?', a: 'No. It is a flat charge, not interest on a loan. The annual rate only shows how large the fee is compared with the time it covers.' },
      { q: 'Does paying later make the fee worse?', a: 'Usually the fee is charged once, so the cost per day falls the later you pay, but the fee itself stays the same.' },
      { q: 'Can I ask for the fee to be waived?', a: 'Often, yes, especially for a first slip. Calling the provider is free and the savings are the full fee.' },
    ],
  },
  related: ['payday-loan-apr', 'overdraft-fee-cost', 'late-payment-cost', 'bill-negotiation-savings', 'hotel-resort-fee-true-cost'],
  examples: [
    // share 29/120 = 0.241667; rate 0.241667*365/5 = 17.6417; perDay 5.8
    { values: { bill: 120, fee: 29, days: 5 }, expect: { share: 0.241667, rate: 17.641667, perDay: 5.8 }, tolerance: 1e-3 },
  ],
});
