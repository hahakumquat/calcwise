import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'prime-rib-size',
  title: 'Prime Rib Size Calculator',
  category: 'food',
  description: 'Work out how many pounds of prime rib to buy for your guests, how many ribs that is for a bone-in roast, and the cost at your price per pound.',
  keywords: ['prime rib size calculator', 'how much prime rib per person', 'how many ribs for prime rib', 'prime rib per person bone in', 'standing rib roast size'],
  updated: '2026-11-30',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 8, min: 1, step: 1, suffix: 'people', info: 'Adults eating the roast. Count a child as half if you like.' },
    { id: 'perPerson', label: 'Raw weight per person', type: 'number', default: 1, min: 0.1, step: 0.05, suffix: 'lb', info: 'Bone-in roasts are often planned at about 1 lb raw per person. Boneless is often planned at about 0.5 to 0.75 lb. This is your own choice.' },
    { id: 'ribWeight', label: 'Weight of one rib', type: 'number', default: 2.5, min: 0.5, step: 0.25, suffix: 'lb', info: 'Ask your butcher; a bone-in rib is often 2 to 3 lb. Used only to count ribs.' },
    { id: 'price', label: 'Price per pound (optional)', type: 'number', prefix: '$', default: 14, min: 0, step: 0.25, info: 'Leave at 0 to skip the cost.' },
  ],
  outputs: [
    { id: 'pounds', label: 'Roast to buy', format: 'number', precision: 1, suffix: 'lb', primary: true, info: 'Guests × raw weight per person.' },
    { id: 'ribs', label: 'Ribs', format: 'integer', info: 'Pounds ÷ weight of one rib, rounded up.' },
    { id: 'ribsLb', label: 'Weight of those ribs', format: 'number', precision: 1, suffix: 'lb', info: 'Ribs × weight of one rib. Buying whole ribs may give more than you need.' },
    { id: 'cost', label: 'Cost', format: 'currency', info: 'Weight of the ribs × price per pound.' },
  ],
  compute: (v) => {
    const g = num(v.guests), pp = num(v.perPerson), rw = num(v.ribWeight), pr = num(v.price) ?? 0;
    if (g === null || pp === null || rw === null) return { pounds: null };
    if (g <= 0 || pp <= 0 || rw <= 0 || pr < 0) return { pounds: null, error: 'Guests, weight per person and rib weight must be above 0, and price cannot be negative.' };
    const pounds = g * pp;
    const ribs = Math.ceil(pounds / rw - 1e-9);
    const ribsLb = ribs * rw;
    const cost = ribsLb * pr;
    return {
      pounds, ribs, ribsLb, cost,
      tone: 'ok',
      badge: `${ribs} ribs`,
      note: `${fmt(g, 0)} guests at ${fmt(pp, 2)} lb each need ${fmt(pounds)} lb raw. At ${fmt(rw, 2)} lb a rib that is ${ribs} ribs (${fmt(ribsLb)} lb)${pr > 0 ? `, about ${money(cost)}` : ''}.`,
      chart: {
        type: 'bar',
        title: 'Pounds',
        categories: ['Needed', 'Whole ribs'],
        series: [{ name: 'Pounds', values: [pounds, ribsLb] }],
        format: { format: 'number', precision: 1, suffix: ' lb' },
        highlight: 0,
      },
      steps: [
        `Roast = ${fmt(g, 0)} × ${fmt(pp, 2)} lb = ${fmt(pounds)} lb`,
        `Ribs = ${fmt(pounds)} ÷ ${fmt(rw, 2)} = ${fmt(pounds / rw, 2)}, rounded up to ${ribs}`,
        ...(pr > 0 ? [`Cost = ${fmt(ribsLb)} lb × ${money(pr)} = ${money(cost)}`] : []),
      ],
    };
  },
  content: {
    formula: [
      'Roast weight = guests × raw weight per person',
      'Ribs = roast weight ÷ weight of one rib, rounded up',
      'Cost = ribs × rib weight × price per pound',
    ],
    body: [
      'Prime rib is sold by the rib and priced by the pound, so it helps to know both numbers before you order. Enter your guest count and how much raw meat you want per person, and you get the pounds and the number of ribs to ask for.',
      'Example: 8 guests at 1 lb each need 8 lb. With ribs of 2.5 lb that is 3.2, so you buy 4 ribs, which weighs 10 lb. At $14 a pound the cost is $140.',
      'The weight per person is your choice: bone-in roasts lose weight to bone and fat, so they are usually planned higher than boneless. Round up if you want leftovers. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much prime rib per person?', a: 'A common plan for a bone-in roast is about 1 lb raw per person. Boneless is often planned at about 0.5 to 0.75 lb. Set the value to match your own appetite and sides.' },
      { q: 'How many ribs for 8 people?', a: 'At 1 lb each you need 8 lb. With 2.5 lb ribs that is 3.2, so 4 ribs (10 lb).' },
      { q: 'What would it cost?', a: '10 lb of ribs at $14 a pound is $140.' },
    ],
  },
  related: ['holiday-ham-size', 'roast-cooking-time', 'turkey-size', 'party-food-quantity'],
  examples: [
    // 8*1 = 8; 8/2.5 = 3.2 -> 4 ribs; 4*2.5 = 10; 10*14 = 140
    { values: { guests: 8, perPerson: 1, ribWeight: 2.5, price: 14 }, expect: { pounds: 8, ribs: 4, ribsLb: 10, cost: 140 }, tolerance: 1e-9 },
    // 6*0.75 = 4.5; 4.5/3 = 1.5 -> 2 ribs; 6 lb; 6*10 = 60
    { values: { guests: 6, perPerson: 0.75, ribWeight: 3, price: 10 }, expect: { pounds: 4.5, ribs: 2, ribsLb: 6, cost: 60 }, tolerance: 1e-9 },
  ],
});
