import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const G_PER_OZ = 28.3495;
// Rules of thumb per guest, in ounces.
const COURSES: Record<string, { cheese: number; bread: number; dippers: number }> = {
  starter: { cheese: 3, bread: 2, dippers: 2 },
  main: { cheese: 6, bread: 4, dippers: 4 },
};

export default defineCalculator({
  slug: 'fondue-portions',
  title: 'Cheese Fondue Portions Calculator',
  category: 'food',
  description: 'How much cheese, bread and vegetables or fruit to buy for a cheese fondue night, in ounces and grams, whether fondue is the starter or the whole meal.',
  keywords: ['cheese fondue portions', 'how much cheese per person fondue', 'fondue for 6 people', 'how much bread for fondue', 'fondue party quantity'],
  updated: '2026-11-30',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 6, min: 1, step: 1, info: 'Number of people eating fondue.' },
    { id: 'course', label: 'Fondue is the', type: 'select', default: 'main', segmented: true, options: [
      { value: 'starter', label: 'Starter' },
      { value: 'main', label: 'Main meal' },
    ], info: 'Starter plans 3 oz cheese, 2 oz bread and 2 oz dippers per guest. Main meal plans 6 oz cheese, 4 oz bread and 4 oz dippers.' },
  ],
  outputs: [
    { id: 'cheeseOz', label: 'Cheese', precision: 1, suffix: 'oz', primary: true, info: 'Guests × cheese ounces per guest.' },
    { id: 'breadOz', label: 'Bread cubes', precision: 1, suffix: 'oz', info: 'Guests × bread ounces per guest.' },
    { id: 'dippersOz', label: 'Vegetables and fruit', precision: 1, suffix: 'oz', info: 'Guests × ounces of dippers per guest, such as apples, broccoli and baby potatoes.' },
    { id: 'cheeseG', label: 'Cheese in grams', precision: 0, suffix: 'g', info: 'Cheese ounces × 28.3495.' },
    { id: 'totalLb', label: 'Total food', precision: 2, suffix: 'lb', info: 'Cheese + bread + dippers, in pounds (16 oz per pound).' },
  ],
  compute: (v) => {
    const g = num(v.guests);
    const c = COURSES[String(v.course)];
    if (g === null || g < 1 || !c) return { cheeseOz: null };
    const cheeseOz = g * c.cheese, breadOz = g * c.bread, dippersOz = g * c.dippers;
    const totalLb = (cheeseOz + breadOz + dippersOz) / 16;
    return {
      cheeseOz, breadOz, dippersOz, totalLb,
      cheeseG: cheeseOz * G_PER_OZ,
      tone: 'ok',
      badge: 'Rule of thumb',
      note: `For ${fmt(g, 0)} guests, plan about ${fmt(cheeseOz)} oz of cheese, ${fmt(breadOz)} oz of bread and ${fmt(dippersOz)} oz of vegetables and fruit, ${fmt(totalLb, 2)} lb in all. Amounts are rules of thumb.`,
      chart: {
        type: 'bar',
        title: 'Fondue shopping list (oz)',
        categories: ['Cheese', 'Bread', 'Dippers'],
        series: [{ name: 'Ounces', values: [cheeseOz, breadOz, dippersOz] }],
        format: { format: 'number', precision: 1, suffix: ' oz' },
      },
      steps: [
        `Cheese: ${fmt(g, 0)} × ${c.cheese} oz = ${fmt(cheeseOz)} oz = ${fmt(cheeseOz * G_PER_OZ, 0)} g`,
        `Bread: ${fmt(g, 0)} × ${c.bread} oz = ${fmt(breadOz)} oz`,
        `Dippers: ${fmt(g, 0)} × ${c.dippers} oz = ${fmt(dippersOz)} oz`,
        `Total = (${fmt(cheeseOz)} + ${fmt(breadOz)} + ${fmt(dippersOz)}) ÷ 16 = ${fmt(totalLb, 2)} lb`,
      ],
    };
  },
  content: {
    formula: [
      'Cheese = guests × 3 oz (starter) or 6 oz (main)',
      'Bread = guests × 2 oz (starter) or 4 oz (main)',
      'Vegetables and fruit = guests × 2 oz (starter) or 4 oz (main)',
      'Grams = ounces × 28.3495; pounds = ounces ÷ 16',
    ],
    body: [
      'A pot of melted cheese goes a long way, but it is easy to run short of dippers. The figures here are common hosting rules of thumb, not a standard: about 6 oz of cheese per guest when fondue is dinner, and half that as a starter, with bread and vegetables or fruit alongside.',
      'Example: 6 guests with fondue as the main meal need 36 oz of cheese (about 1,021 g), 24 oz of bread and 24 oz of vegetables and fruit, which is 5.25 lb of food in total.',
      'Go lower if you serve a salad, dessert or other dishes, and higher for hungry guests. Weigh cheese without the rind. For other gatherings see the party food quantity and charcuterie board calculators. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much cheese per person for fondue?', a: 'This calculator plans 6 oz for a main meal and 3 oz for a starter. For 6 main-meal guests that is 36 oz, about 1,021 g.' },
      { q: 'How much bread do I need?', a: 'It plans 4 oz per guest as a main meal and 2 oz as a starter. For 6 guests as a main that is 24 oz.' },
      { q: 'How much food in total for 6 guests?', a: '36 oz of cheese, 24 oz of bread and 24 oz of dippers is 84 oz, or 5.25 lb.' },
    ],
  },
  related: ['charcuterie-board-quantity', 'party-food-quantity', 'holiday-sides-portions', 'hot-drinks-crowd'],
  examples: [
    // 6*6 = 36; 6*4 = 24; 6*4 = 24; 36*28.3495 = 1020.582; (36+24+24)/16 = 5.25
    { values: { guests: 6, course: 'main' }, expect: { cheeseOz: 36, breadOz: 24, dippersOz: 24, cheeseG: 1020.582, totalLb: 5.25 }, tolerance: 1e-6 },
    // 10*3 = 30; 10*2 = 20; 20; (30+20+20)/16 = 4.375
    { values: { guests: 10, course: 'starter' }, expect: { cheeseOz: 30, breadOz: 20, dippersOz: 20, totalLb: 4.375 }, tolerance: 1e-9 },
  ],
});
