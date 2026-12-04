import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'car-payment-redirect-growth',
  title: 'Paid-Off Car Payment Growth Calculator',
  category: 'finance',
  description: 'Car paid off? See what that monthly payment grows to if you invest it instead, with what you put in and the growth on top. The return is your assumption.',
  keywords: ['car paid off now what', 'invest car payment', 'what if I invest my car payment', 'redirect car payment', 'paid off car savings'],
  updated: '2026-12-04',
  inputs: [
    { id: 'payment', label: 'Monthly payment redirected', type: 'number', prefix: '$', default: 450, min: 0, step: 25, info: 'The amount you used to pay each month and now invest instead.' },
    { id: 'rate', label: 'Assumed annual return', type: 'number', default: 7, min: 0, max: 30, step: 0.5, suffix: '%', info: 'Your own assumption. Returns are not guaranteed and can be negative in any given year.' },
    { id: 'years', label: 'Years', type: 'number', default: 5, min: 1, max: 60, step: 1, suffix: 'years', info: 'How long you keep investing the payment.' },
  ],
  outputs: [
    { id: 'fv', label: 'Value after the years', format: 'currency', primary: true, info: 'Payment × ((1 + r)^n − 1) ÷ r, with deposits at the end of each month.' },
    { id: 'contributed', label: 'Total you put in', format: 'currency', info: 'Payment × number of months.' },
    { id: 'growth', label: 'Growth', format: 'currency', info: 'Value minus what you put in.' },
  ],
  compute: (v) => {
    const p = num(v.payment), r = num(v.rate), y = num(v.years);
    if (p === null || r === null || y === null) return { fv: null };
    if (p < 0 || r < 0 || y <= 0) return { fv: null, error: 'Payment and return cannot be negative, and years must be above zero.' };
    const n = Math.round(y * 12);
    const m = r / 100 / 12;
    const fv = m === 0 ? p * n : p * ((1 + m) ** n - 1) / m;
    const contributed = p * n;
    const growth = fv - contributed;
    return {
      fv, contributed, growth,
      tone: 'good',
      badge: `$${fmt(p, 0)} a month becomes $${fmt(fv, 0)}`,
      note: `You put in $${fmt(contributed)} over ${n} months and the assumed ${fmt(r, 1)}% return adds $${fmt(growth)}. Returns are not guaranteed.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the money comes from',
        categories: ['You put in', 'Growth'],
        series: [{ name: 'Amount', values: [contributed, growth] }],
        format: { format: 'currency' as const },
        highlight: 1,
      },
      steps: [
        `Months n = ${fmt(y, 0)} × 12 = ${n}; monthly rate = ${fmt(r, 2)}% ÷ 12 = ${(m * 100).toFixed(4)}%`,
        `Value = $${fmt(p)} × ((1 + ${m.toFixed(6)})^${n} − 1) ÷ ${m.toFixed(6)} = $${fmt(fv)}`,
        `Put in = $${fmt(p)} × ${n} = $${fmt(contributed)}; growth = $${fmt(growth)}`,
      ],
    };
  },
  content: {
    formula: [
      'Monthly rate r = annual return ÷ 12',
      'Months n = years × 12',
      'Value = payment × ((1 + r)^n − 1) ÷ r (deposits at month end)',
      'Growth = value − payment × n',
    ],
    body: [
      'When a car loan ends, the monthly payment does not have to disappear into the budget. This calculator shows what that same amount grows to if you invest it each month for a set number of years.',
      'The return is your assumption, not a promise. Markets go up and down, so try a lower rate as well as a higher one. Fees and taxes are not included.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does a $450 car payment grow to?', a: 'At an assumed 7% a year for 5 years, $450 a month grows to $32,216.81. You put in $27,000 and the growth is $5,216.81.' },
      { q: 'How is it calculated?', a: 'The monthly rate is 7% ÷ 12 = 0.5833% over 60 months. Value = 450 × ((1.005833)^60 − 1) ÷ 0.005833 = $32,216.81, with deposits at the end of each month.' },
      { q: 'Is the return guaranteed?', a: 'No. It is an assumption you choose. Real returns vary year to year and can be negative, and this calculator ignores fees and taxes.' },
      { q: 'What if the return is 0%?', a: 'Then you simply keep what you put in: $450 × 60 = $27,000.' },
    ],
  },
  related: ['compound-interest', 'savings-goal', 'purchase-opportunity-cost', 'keep-vs-replace-car', 'car-affordability'],
  examples: [
    // m=0.07/12=0.0058333; (1+m)^60=1.417625; FV=450*(0.417625/0.0058333)=32216.81; contributed 27000; growth 5216.81
    { values: { payment: 450, rate: 7, years: 5 }, expect: { fv: 32216.81, contributed: 27000, growth: 5216.81 }, tolerance: 1e-3 },
    { values: { payment: 450, rate: 0, years: 5 }, expect: { fv: 27000, contributed: 27000, growth: 0 }, tolerance: 1e-6 },
  ],
});
