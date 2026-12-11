import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'brunch-quantity',
  title: 'Brunch Quantity Calculator',
  category: 'food',
  description: 'Plan brunch for a crowd: how many eggs, bacon slices, potatoes, pancakes, fruit, coffee and juice to buy for your guests, with a buffer and pack counts.',
  keywords: ['brunch quantity calculator', 'how many eggs for 10 people', 'brunch food per person', 'how much bacon for brunch', 'brunch for a crowd'],
  updated: '2026-12-11',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 10, min: 1, max: 200, step: 1, info: 'Everyone eating, including you.' },
    { id: 'eggs', label: 'Eggs each', type: 'number', default: 2, min: 0, step: 0.5, info: 'A planning figure. Lower it if you serve many other dishes.' },
    { id: 'bacon', label: 'Bacon slices each', type: 'number', default: 3, min: 0, step: 0.5, info: 'Use 0 to skip.' },
    { id: 'potatoes', label: 'Potatoes each', type: 'number', suffix: 'g', default: 150, min: 0, step: 10, info: 'Raw weight of potatoes for hash browns or roast potatoes.' },
    { id: 'pancakes', label: 'Pancakes or waffles each', type: 'number', default: 2, min: 0, step: 0.5, info: 'Use 0 to skip.' },
    { id: 'fruit', label: 'Fruit each', type: 'number', suffix: 'g', default: 100, min: 0, step: 10, info: 'Prepared fruit weight.' },
    { id: 'coffee', label: 'Coffee cups each', type: 'number', default: 2, min: 0, step: 0.5, info: 'Cups of coffee or tea per guest.' },
    { id: 'juice', label: 'Juice each', type: 'number', suffix: 'ml', default: 150, min: 0, step: 10, info: 'Millilitres of juice per guest.' },
    { id: 'buffer', label: 'Buffer', type: 'number', suffix: '%', default: 10, min: 0, max: 50, step: 5, info: 'Extra to cover seconds and unexpected guests. Use 0 for none.' },
    { id: 'perCarton', label: 'Eggs per carton', type: 'number', default: 12, min: 1, step: 1, info: 'Usually 6, 12 or 18.' },
    { id: 'perPack', label: 'Bacon slices per pack', type: 'number', default: 16, min: 1, step: 1, info: 'Check the pack label.' },
  ],
  outputs: [
    { id: 'eggsTotal', label: 'Eggs to buy', format: 'integer', primary: true, info: 'Guests × eggs each × buffer, rounded up.' },
    { id: 'cartons', label: 'Egg cartons', format: 'integer', info: 'Eggs ÷ eggs per carton, rounded up.' },
    { id: 'baconTotal', label: 'Bacon slices', format: 'integer', info: 'Guests × slices each × buffer, rounded up.' },
    { id: 'packs', label: 'Bacon packs', format: 'integer', info: 'Slices ÷ slices per pack, rounded up.' },
    { id: 'potatoesTotal', label: 'Potatoes', format: 'number', precision: 0, suffix: 'g', info: 'Guests × grams each × buffer.' },
    { id: 'pancakesTotal', label: 'Pancakes or waffles', format: 'integer', info: 'Guests × each × buffer, rounded up.' },
    { id: 'fruitTotal', label: 'Fruit', format: 'number', precision: 0, suffix: 'g', info: 'Guests × grams each × buffer.' },
    { id: 'coffeeTotal', label: 'Coffee cups', format: 'integer', info: 'Guests × cups each × buffer, rounded up.' },
    { id: 'juiceTotal', label: 'Juice', format: 'number', precision: 0, suffix: 'ml', info: 'Guests × ml each × buffer.' },
  ],
  compute: (v) => {
    const a = [v.guests, v.eggs, v.bacon, v.potatoes, v.pancakes, v.fruit, v.coffee, v.juice, v.buffer, v.perCarton, v.perPack].map(num);
    if (a.some((x) => x === null)) return { eggsTotal: null };
    const [guests, eggsEach, baconEach, potEach, panEach, fruitEach, coffeeEach, juiceEach, buffer, perCarton, perPack] = a as number[];
    if (guests < 1 || guests > 200 || buffer < 0 || buffer > 50 || perCarton < 1 || perPack < 1 || [eggsEach, baconEach, potEach, panEach, fruitEach, coffeeEach, juiceEach].some((x) => x < 0)) {
      return { eggsTotal: null, error: 'Enter 1 to 200 guests, a buffer from 0 to 50%, pack sizes of 1 or more and amounts of 0 or more.' };
    }
    const f = 1 + buffer / 100;
    // Round to 9 decimals first so 22.000000000000004 does not round up to 23.
    const cnt = (each: number) => ceilSafe(Math.round(guests * each * f * 1e9) / 1e9);
    const amt = (each: number) => Math.round(guests * each * f * 10) / 10;
    const eggs = cnt(eggsEach);
    const bacon = cnt(baconEach);
    const cartons = ceilSafe(eggs / perCarton);
    const packs = ceilSafe(bacon / perPack);
    const pancakes = cnt(panEach);
    const coffee = cnt(coffeeEach);
    const potatoes = amt(potEach);
    const fruit = amt(fruitEach);
    const juice = amt(juiceEach);
    return {
      eggsTotal: eggs, cartons, baconTotal: bacon, packs, potatoesTotal: potatoes, pancakesTotal: pancakes, fruitTotal: fruit, coffeeTotal: coffee, juiceTotal: juice,
      tone: 'ok',
      badge: `${fmt(eggs)} eggs, ${fmt(cartons)} ${cartons === 1 ? 'carton' : 'cartons'}`,
      chart: {
        type: 'bar',
        title: 'Items to buy (count)',
        categories: ['Eggs', 'Bacon slices', 'Pancakes', 'Coffee cups'],
        series: [{ name: 'Count', values: [eggs, bacon, pancakes, coffee] }],
        format: { format: 'integer' },
      },
      steps: [
        `Buffer factor = 1 + ${fmt(buffer)}% = ${+f.toFixed(2)}`,
        `Eggs = ${fmt(guests)} × ${fmt(eggsEach, 1)} × ${+f.toFixed(2)} = ${fmt(eggs)}, so ${fmt(cartons)} cartons of ${fmt(perCarton)}`,
        `Bacon = ${fmt(guests)} × ${fmt(baconEach, 1)} × ${+f.toFixed(2)} = ${fmt(bacon)} slices, so ${fmt(packs)} packs of ${fmt(perPack)}`,
        `Potatoes = ${fmt(guests)} × ${fmt(potEach)} g × ${+f.toFixed(2)} = ${fmt(potatoes)} g`,
        `Fruit = ${fmt(fruit)} g, juice = ${fmt(juice)} ml, pancakes = ${fmt(pancakes)}, coffee = ${fmt(coffee)} cups`,
      ],
      note: 'Amounts are planning figures and cover food only, not cooking time. Adjust per-guest numbers for your menu, for example fewer bacon slices if some guests are vegetarian.',
    };
  },
  content: {
    formula: [
      'Item = guests × amount each × (1 + buffer ÷ 100)',
      'Counts (eggs, bacon, pancakes, cups) are rounded up',
      'Cartons = eggs ÷ eggs per carton, rounded up',
      'Packs = bacon slices ÷ slices per pack, rounded up',
    ],
    body: [
      'Brunch is easy to under-buy because it has so many small dishes. Enter your guest count and a per-person amount for each dish, and this calculator gives the shopping totals with a buffer for seconds.',
      'Eggs and bacon are also converted into cartons and packs, so you know how many to put in the basket. Weights and volumes are shown to the nearest gram or millilitre.',
      'Everything runs in your browser and nothing is stored.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For 10 guests with a 10% buffer, 2 eggs each is 22 eggs, which is 2 cartons of 12. Three bacon slices each is 33 slices, which is 3 packs of 16 (48 slices).',
          'Potatoes at 150 g each come to 1,650 g, fruit at 100 g each is 1,100 g, juice at 150 ml each is 1,650 ml, and you need 22 pancakes and 22 cups of coffee.',
        ],
      },
    ],
    faq: [
      { q: 'Is 2 eggs each right?', a: 'It is a planning figure. With 10 guests and a 10% buffer it gives 22 eggs, so change the eggs each if your menu has other main dishes.' },
      { q: 'What about vegetarian guests?', a: 'Lower the bacon slices each and raise fruit or pancakes. The totals update straight away.' },
      { q: 'Can I set the buffer to zero?', a: 'Yes. With no buffer, 10 guests at 2 eggs each need exactly 20 eggs, which is 2 cartons of 12.' },
      { q: 'Does it include cooking time?', a: 'No. It only covers how much to buy.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'pancake-batter-scale', 'hot-drinks-crowd', 'pizza-party-order'],
  examples: [
    // f = 1.1; eggs 10*2*1.1 = 22 -> 2 cartons; bacon 33 -> 3 packs; potatoes 1650; pancakes 22; fruit 1100; coffee 22; juice 1650
    { values: { guests: 10, eggs: 2, bacon: 3, potatoes: 150, pancakes: 2, fruit: 100, coffee: 2, juice: 150, buffer: 10, perCarton: 12, perPack: 16 }, expect: { eggsTotal: 22, cartons: 2, baconTotal: 33, packs: 3, potatoesTotal: 1650, pancakesTotal: 22, fruitTotal: 1100, coffeeTotal: 22, juiceTotal: 1650 }, tolerance: 0.001 },
    // buffer 0, 6 guests: eggs 12 -> 1 carton; bacon 18 -> 2 packs; potatoes 900; pancakes 12; fruit 600; coffee 12; juice 900
    { values: { guests: 6, eggs: 2, bacon: 3, potatoes: 150, pancakes: 2, fruit: 100, coffee: 2, juice: 150, buffer: 0, perCarton: 12, perPack: 16 }, expect: { eggsTotal: 12, cartons: 1, baconTotal: 18, packs: 2, potatoesTotal: 900, pancakesTotal: 12, fruitTotal: 600, coffeeTotal: 12, juiceTotal: 900 }, tolerance: 0.001 },
  ],
});
