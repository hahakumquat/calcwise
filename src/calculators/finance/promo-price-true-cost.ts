import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'promo-price-true-cost',
  title: 'Promo Price True Cost Calculator',
  category: 'finance',
  description: 'See what an introductory deal really averages per month once the regular price kicks in, and how much the price jumps after the promo period ends.',
  keywords: ['promo price true cost', 'introductory price calculator', 'first 12 months deal', 'average monthly cost promo', 'what does the price go up to'],
  updated: '2026-12-04',
  inputs: [
    { id: 'promo', label: 'Promo price per month', type: 'number', prefix: '$', default: 30, min: 0, step: 1, info: 'The introductory monthly price.' },
    { id: 'promoMonths', label: 'Promo months', type: 'number', default: 12, min: 0, step: 1, suffix: 'months', info: 'How long the promo price lasts.' },
    { id: 'regular', label: 'Regular price per month', type: 'number', prefix: '$', default: 70, min: 0, step: 1, info: 'The price after the promo ends. It is in the fine print.' },
    { id: 'kept', label: 'Months you keep it', type: 'number', default: 24, min: 1, step: 1, suffix: 'months', info: 'How long you expect to stay subscribed.' },
  ],
  outputs: [
    { id: 'average', label: 'True average per month', format: 'currency', primary: true, info: 'Total paid ÷ months kept.' },
    { id: 'total', label: 'Total paid', format: 'currency', info: 'Promo price × promo months used + regular price × remaining months.' },
    { id: 'jump', label: 'Price jump after the promo', format: 'percent', precision: 1, info: '(Regular − promo) ÷ promo. Empty if the promo price is zero.' },
    { id: 'premium', label: 'Average above the promo price', format: 'currency', info: 'True average minus the promo price.' },
    { id: 'saved', label: 'Saved vs regular price all along', format: 'currency', info: 'Months kept × regular price minus total paid. Negative means the promo costs more.' },
  ],
  compute: (v) => {
    const p = num(v.promo), pm = num(v.promoMonths), r = num(v.regular), k = num(v.kept);
    if ([p, pm, r, k].some((x) => x === null)) return { average: null };
    if ((p as number) < 0 || (pm as number) < 0 || (r as number) < 0 || (k as number) <= 0) return { average: null, error: 'Prices cannot be negative and months kept must be above zero.' };
    const P = p as number, PM = pm as number, R = r as number, K = k as number;
    const total = P * Math.min(K, PM) + R * Math.max(0, K - PM);
    const average = total / K;
    const jump = P > 0 ? (R - P) / P : null;
    const premium = average - P;
    const allRegular = R * K;
    const saved = allRegular - total;
    return {
      average,
      total,
      jump,
      premium,
      saved,
      tone: premium > P ? 'warn' : 'ok',
      badge: `$${fmt(average)} a month on average, not $${fmt(P)}`,
      note: `Over ${fmt(K, 0)} months you pay $${fmt(total)}. ${saved >= 0 ? `That is $${fmt(saved)} less than paying the regular price all along.` : `That is $${fmt(-saved)} more than paying the regular price all along.`}${jump !== null ? ` The price jumps ${fmt(jump * 100, 1)}% when the promo ends.` : ''}`,
      chart: {
        type: 'bar' as const,
        title: 'Price per month',
        categories: ['Promo', 'True average', 'Regular'],
        series: [{ name: 'Per month', values: [P, average, R] }],
        format: { format: 'currency' as const },
        highlight: 1,
      },
      steps: [
        `Total = $${fmt(P)} × ${fmt(Math.min(K, PM), 0)} + $${fmt(R)} × ${fmt(Math.max(0, K - PM), 0)} = $${fmt(total)}`,
        `Average = $${fmt(total)} ÷ ${fmt(K, 0)} = $${fmt(average)} a month`,
        `Regular all along = $${fmt(R)} × ${fmt(K, 0)} = $${fmt(allRegular)}`,
      ],
    };
  },
  content: {
    formula: [
      'Total = promo × min(months kept, promo months) + regular × max(0, months kept − promo months)',
      'Average = total ÷ months kept',
      'Price jump = (regular − promo) ÷ promo',
    ],
    body: [
      'Intro deals advertise the low price and bury the regular one. This calculator blends the two into the average you actually pay per month for as long as you keep the service.',
      'The longer you stay past the promo, the closer the average moves to the regular price. If you plan to cancel or renegotiate when the promo ends, set months kept equal to the promo months and the average is simply the promo price.',
      'Enter the regular price from the fine print. Taxes, fees and equipment charges are not included. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does a $30 promo that goes to $70 really cost?', a: 'Keep it 24 months with a 12-month promo and you pay $360 + $840 = $1,200, which averages $50.00 a month.' },
      { q: 'How big is the price jump?', a: 'From $30 to $70 is a 133.3% increase, calculated as ($70 − $30) ÷ $30.' },
      { q: 'Is the promo still a good deal?', a: 'Compared with paying $70 for 24 months, which is $1,680, you save $480. Compare the average with other providers\' regular prices too.' },
      { q: 'What if I cancel before the promo ends?', a: 'Set months kept at or below the promo months and the average equals the promo price, since you never reach the regular price.' },
    ],
  },
  related: ['subscription-cost', 'bill-negotiation-savings', 'balance-transfer', 'cost-per-use'],
  examples: [
    // total = 30*12 + 70*12 = 360 + 840 = 1200; average 1200/24 = 50; jump 40/30 = 1.33333; premium 20; regular all along 1680; saved 480
    { values: { promo: 30, promoMonths: 12, regular: 70, kept: 24 }, expect: { total: 1200, average: 50, jump: 1.33333, premium: 20, saved: 480 }, tolerance: 1e-3 },
  ],
});
