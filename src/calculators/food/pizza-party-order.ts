import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'pizza-party-order',
  title: 'Pizza Party Order Calculator',
  category: 'food',
  description: 'How many pizzas to order for a party from adults, kids, slices per person and a safety buffer, with total cost and slices left over.',
  keywords: ['how many pizzas for 20 people', 'pizza party calculator', 'how many pizzas to order', 'pizza per person', 'pizza order calculator'],
  updated: '2026-12-11',
  inputs: [
    { id: 'adults', label: 'Adults', type: 'number', default: 10, min: 0, max: 500, step: 1, info: 'Adults and teens who eat a full portion.' },
    { id: 'kids', label: 'Kids', type: 'number', default: 4, min: 0, max: 500, step: 1, info: 'Younger children who eat less.' },
    { id: 'adultSlices', label: 'Slices per adult', type: 'number', default: 3, min: 0, step: 0.5, info: 'A common planning figure is 3. Raise it for big eaters.' },
    { id: 'kidSlices', label: 'Slices per kid', type: 'number', default: 2, min: 0, step: 0.5, info: 'A common planning figure is 2.' },
    { id: 'perPizza', label: 'Slices per pizza', type: 'number', default: 8, min: 4, max: 16, step: 1, info: 'A large pizza is often cut into 8. Use the count your shop cuts.' },
    { id: 'price', label: 'Price per pizza', type: 'number', prefix: '$', default: 14, min: 0, step: 0.5, info: 'Include tax. Delivery and tip are not added.' },
    { id: 'buffer', label: 'Extra buffer', type: 'number', suffix: '%', default: 10, min: 0, max: 50, step: 5, info: 'Extra slices on top of the estimate in case people want seconds.' },
  ],
  outputs: [
    { id: 'pizzas', label: 'Pizzas to order', format: 'integer', primary: true, info: 'Slices with buffer ÷ slices per pizza, rounded up.' },
    { id: 'cost', label: 'Total cost', format: 'currency', info: 'Pizzas × price per pizza.' },
    { id: 'base', label: 'Slices needed before the buffer', format: 'number', precision: 1, info: 'Adults × slices per adult + kids × slices per kid.' },
    { id: 'leftover', label: 'Slices left over', format: 'number', precision: 1, info: 'Slices in the order − slices needed before the buffer.' },
    { id: 'perGuest', label: 'Slices per guest across the order', format: 'number', precision: 2, info: 'Total slices ordered ÷ guests.' },
  ],
  compute: (v) => {
    const adults = num(v.adults), kids = num(v.kids), aS = num(v.adultSlices), kS = num(v.kidSlices), pp = num(v.perPizza), price = num(v.price), buf = num(v.buffer);
    if ([adults, kids, aS, kS, pp, price, buf].some((x) => x === null)) return { pizzas: null };
    const A = adults as number, K = kids as number, AS = aS as number, KS = kS as number, PP = pp as number, PR = price as number, B = buf as number;
    if (A < 0 || K < 0 || AS < 0 || KS < 0 || PR < 0 || B < 0) return { pizzas: null, error: 'Enter amounts of zero or more.' };
    if (A + K < 1) return { pizzas: null, error: 'Enter at least one guest.' };
    if (PP < 1) return { pizzas: null, error: 'Slices per pizza must be at least 1.' };
    const base = A * AS + K * KS;
    const withBuf = base * (1 + B / 100);
    const pizzas = ceilSafe(withBuf / PP);
    const cost = pizzas * PR;
    const leftover = pizzas * PP - base;
    const perGuest = (pizzas * PP) / (A + K);
    return {
      pizzas, cost, base, leftover, perGuest,
      tone: 'good' as const,
      badge: `Order ${pizzas} ${pizzas === 1 ? 'pizza' : 'pizzas'}`,
      chart: { type: 'bar' as const, title: 'Slices', categories: ['Needed', 'With buffer', 'Ordered'], series: [{ name: 'Slices', values: [+base.toFixed(2), +withBuf.toFixed(2), pizzas * PP] }], format: { format: 'number' as const } },
      note: 'Order a mix of toppings, with one plain and one veggie pizza as a safe default. Delivery and tip are not included.',
      steps: [
        `Slices needed = ${fmt(A)} × ${fmt(AS, 1)} + ${fmt(K)} × ${fmt(KS, 1)} = ${fmt(base, 1)}`,
        `With ${fmt(B)}% buffer = ${fmt(withBuf, 2)}`,
        `Pizzas = ${fmt(withBuf, 2)} ÷ ${fmt(PP)} = ${fmt(withBuf / PP, 2)}, rounded up to ${pizzas}`,
        `Cost = ${pizzas} × $${fmt(PR, 2)} = $${fmt(cost, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Slices needed = adults × slices per adult + kids × slices per kid',
      'With buffer = slices needed × (1 + buffer %)',
      'Pizzas = with buffer ÷ slices per pizza, rounded up; cost = pizzas × price',
    ],
    body: [
      'Enter how many adults and kids are coming and how many slices each usually eats. The calculator adds a buffer for seconds, divides by the slices in a pizza and rounds up, so you never run short by a fraction of a pie.',
      'The slice counts are planning figures, not rules. Raise them for big eaters or a long game day. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How many slices does a person eat?', a: 'About 3 for an adult and 2 for a kid are common planning figures. For 10 adults and 4 kids that is 38 slices; with a 10% buffer, 41.8 slices, so 6 pizzas at 8 slices each.' },
      { q: 'How many pizzas for 20 adults?', a: 'At 3 slices each and no buffer, that is 60 slices, which is 7.5 pizzas of 8 slices, so order 8. At $12 each that is $96.00, with 4 slices left over.' },
      { q: 'Should I order a variety?', a: 'Mixing toppings helps. One plain cheese and one veggie pizza is a safe default.' },
      { q: 'What about big eaters?', a: 'Raise the slices per adult or the buffer. Both raise the pizza count.' },
      { q: 'Does it include delivery or tip?', a: 'No. Add them to the price per pizza if you want them counted.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'pizza-size-comparison', 'chicken-wings-needed', 'party-drinks'],
  examples: [
    // base 10x3+4x2=38; x1.1=41.8; /8=5.225 -> 6; cost 84; leftover 48-38=10; 48/14=3.4286
    { values: { adults: 10, kids: 4, adultSlices: 3, kidSlices: 2, perPizza: 8, price: 14, buffer: 10 }, expect: { base: 38, pizzas: 6, cost: 84, leftover: 10, perGuest: 48 / 14 }, tolerance: 1e-6 },
    // base 60; 60/8=7.5 -> 8; cost 96; leftover 64-60=4
    { values: { adults: 20, kids: 0, adultSlices: 3, kidSlices: 2, perPizza: 8, price: 12, buffer: 0 }, expect: { base: 60, pizzas: 8, cost: 96, leftover: 4 }, tolerance: 1e-9 },
  ],
});
