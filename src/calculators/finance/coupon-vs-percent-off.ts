import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'coupon-vs-percent-off',
  title: 'Coupon vs Percent Off: Which Order Saves More?',
  category: 'finance',
  description: 'Does a dollar coupon come off before or after a percent-off sale? Compare both orders, see which price is lower and how much more you save.',
  keywords: ['percent off then coupon or coupon first', 'coupon before or after discount', 'dollar off and percent off order', 'stack coupon with sale', 'which discount first', 'coupon vs percent off'],
  updated: '2026-12-11',
  popular: false,
  inputs: [
    { id: 'price', label: 'Original price', type: 'number', prefix: '$', default: 100, min: 0, step: 5, info: 'The price before any discount.' },
    { id: 'pctOff', label: 'Percent off', type: 'number', suffix: '% off', default: 30, min: 0, max: 100, step: 1, info: 'The percentage sale or promo code, e.g. 30 for 30% off.' },
    { id: 'coupon', label: 'Dollar coupon', type: 'number', prefix: '$', default: 20, min: 0, step: 1, info: 'A fixed amount off, such as $20 off your order.' },
    { id: 'tax', label: 'Sales tax', type: 'number', suffix: '%', min: 0, step: 0.025, optional: true, placeholder: '0', info: 'Optional. Applied to the price after both discounts. Leave blank to ignore tax.' },
  ],
  outputs: [
    { id: 'best', label: 'Lower price', format: 'currency', primary: true, info: 'The cheaper of the two orders.' },
    { id: 'percentFirst', label: 'Percent off first, then coupon', format: 'currency', info: 'Price × (1 − percent) − coupon, never below $0.' },
    { id: 'couponFirst', label: 'Coupon first, then percent off', format: 'currency', info: '(Price − coupon) × (1 − percent), never below $0.' },
    { id: 'difference', label: 'Extra saved by the better order', format: 'currency', info: 'The gap between the two prices.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const p = num(v.pctOff);
    const c = num(v.coupon);
    const tax = num(v.tax) ?? 0;
    if (price === null || p === null || c === null) return { best: null };
    if (price < 0 || p < 0 || p > 100 || c < 0 || tax < 0) return { best: null };
    const k = 1 + tax / 100;
    const pf = Math.max(0, price * (1 - p / 100) - c) * k;
    const cf = Math.max(0, (price - c) * (1 - p / 100)) * k;
    const best = Math.min(pf, cf);
    const difference = Math.abs(pf - cf);
    const winner = Math.abs(pf - cf) < 0.005 ? 'Both orders cost the same' : pf < cf ? 'Percent off first is cheaper' : 'Coupon first is cheaper';
    return {
      best,
      percentFirst: pf,
      couponFirst: cf,
      difference,
      tone: difference < 0.005 ? 'ok' : 'good',
      badge: winner,
      chart: {
        type: 'bar',
        title: 'Price by order',
        categories: ['Percent off first', 'Coupon first'],
        series: [{ name: 'You pay', values: [pf, cf] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Percent first = ${money(price)} × (1 − ${p}%) − ${money(c)} = ${money(pf / k)}`,
        `Coupon first = (${money(price)} − ${money(c)}) × (1 − ${p}%) = ${money(cf / k)}`,
        ...(tax ? [`With ${tax}% tax: ${money(pf)} vs ${money(cf)}`] : []),
        `Difference = ${money(difference)}`,
      ],
      note: 'Percent off first is cheaper whenever the coupon is a fixed dollar amount and the percentage is above 0%, because the coupon is not shrunk by the percentage. Check the store terms: many only allow one order.',
    };
  },
  content: {
    formula: [
      'Percent first = price × (1 − percent off) − coupon',
      'Coupon first = (price − coupon) × (1 − percent off)',
      'Both are floored at $0; tax, if any, is applied to the result',
    ],
    body: [
      'When a sale gives a percentage off and you also hold a dollar coupon, the order they are applied in changes the price. Take 30% off $100 with a $20 coupon. Percent first: $100 × 0.70 = $70, then $20 off leaves $50.00. Coupon first: $100 − $20 = $80, then 30% off leaves $56.00.',
      'The dollar coupon is worth its full face value when it comes off last, but only (1 − percent) of its value when it comes off first. That is why taking the percentage first saves more: here it saves $6.00, which is 30% of the $20 coupon.',
      'You usually cannot choose the order. The store sets it, and many do not allow stacking at all. Use this to know which deal is better, or to decide whether a code is worth chasing. If a coupon is a percentage rather than dollars, the order does not matter, since percentages multiply.',
    ],
    faq: [
      { q: 'Should the coupon or the percent off come first?', a: 'The percent off first saves more. On $100 with 30% off and a $20 coupon you pay $50.00 with the percentage first and $56.00 with the coupon first.' },
      { q: 'Why does the order matter?', a: 'A percentage discount shrinks whatever it is applied to. If the dollar coupon comes off first, the percentage then also takes 30% off the coupon amount, so you lose $6.00 of its value.' },
      { q: 'Does the order matter for two percentage discounts?', a: 'No. Percentages multiply, so 30% then 20% equals 20% then 30%. Only a fixed dollar amount makes order matter.' },
      { q: 'What if the coupon is bigger than the price?', a: 'The price is floored at $0. The calculator never returns a negative price.' },
      { q: 'Does tax change which order is cheaper?', a: 'No. Tax multiplies both prices by the same factor, so the better order stays the same and the gap grows slightly.' },
    ],
    sources: [
      { label: 'Federal Trade Commission: Consumer advice', url: 'https://consumer.ftc.gov/' },
      { label: 'Wikipedia: Coupon', url: 'https://en.wikipedia.org/wiki/Coupon' },
      { label: 'Wikipedia: Discounts and allowances', url: 'https://en.wikipedia.org/wiki/Discounts_and_allowances' },
    ],
  },
  related: ['discount', 'black-friday-deal-check', 'successive-percent-change', 'sales-tax', 'percentage'],
  examples: [
    // 100 × 0.7 − 20 = 50; (100 − 20) × 0.7 = 56; difference 6
    { values: { price: 100, pctOff: 30, coupon: 20, tax: null }, expect: { percentFirst: 50, couponFirst: 56, best: 50, difference: 6 } },
    // 10% tax: 55 vs 61.6; difference 6.6
    { values: { price: 100, pctOff: 30, coupon: 20, tax: 10 }, expect: { percentFirst: 55, couponFirst: 61.6, best: 55, difference: 6.6 }, tolerance: 0.0001 },
  ],
});
