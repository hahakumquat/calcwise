import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const r1 = (x: number) => Math.round(x * 10) / 10;

export default defineCalculator({
  slug: 'pizza-dough-quantity',
  title: 'Pizza Dough Calculator: Flour and Water',
  category: 'food',
  description: 'How much pizza dough for a pizza night: enter pizzas, dough ball weight and hydration to get flour, water, salt and yeast in grams for the whole batch.',
  keywords: ['how much dough for 6 pizzas', 'pizza dough calculator', 'pizza dough recipe for a crowd', 'flour and water for pizza dough', 'pizza dough hydration calculator', 'dough ball weight'],
  updated: '2026-11-29',
  inputs: [
    { id: 'pizzas', label: 'Pizzas', type: 'number', default: 6, min: 0, step: 1, info: 'How many dough balls you will make.' },
    { id: 'ball', label: 'Dough per pizza (editable)', type: 'number', default: 250, min: 1, step: 10, suffix: 'g', info: 'About 250 g makes a 10 to 12 inch pizza. A rule of thumb.' },
    { id: 'hydration', label: 'Hydration (editable)', type: 'number', default: 65, min: 0, step: 1, suffix: '%', info: 'Water as a percent of flour weight. 60 to 70% is common for home ovens.' },
    { id: 'salt', label: 'Salt (editable)', type: 'number', default: 2, min: 0, step: 0.1, suffix: '%', info: 'Percent of flour weight.' },
    { id: 'yeast', label: 'Instant yeast (editable)', type: 'number', default: 0.5, min: 0, step: 0.1, suffix: '%', info: 'Percent of flour weight. Less is fine for a long, cold rise.' },
  ],
  outputs: [
    { id: 'flour', label: 'Flour', format: 'number', precision: 1, suffix: 'g', primary: true, info: 'Total dough ÷ (1 + hydration + salt + yeast), all as fractions of flour.' },
    { id: 'water', label: 'Water', format: 'number', precision: 1, suffix: 'g', info: 'Flour × hydration.' },
    { id: 'saltG', label: 'Salt', format: 'number', precision: 1, suffix: 'g', info: 'Flour × salt percent.' },
    { id: 'yeastG', label: 'Instant yeast', format: 'number', precision: 1, suffix: 'g', info: 'Flour × yeast percent.' },
    { id: 'total', label: 'Total dough', format: 'number', precision: 1, suffix: 'g', info: 'Pizzas × dough per pizza.' },
  ],
  compute: (v) => {
    const pizzas = num(v.pizzas);
    const ball = num(v.ball);
    const hyd = num(v.hydration);
    const salt = num(v.salt);
    const yeast = num(v.yeast);
    if (pizzas === null || ball === null || hyd === null || salt === null || yeast === null) return { flour: null };
    if (pizzas < 0 || hyd < 0 || salt < 0 || yeast < 0) return { flour: null, error: 'Values cannot be negative.' };
    if (ball <= 0) return { flour: null, error: 'Enter a dough weight above 0 g.' };

    const total = pizzas * ball;
    const sum = 1 + hyd / 100 + salt / 100 + yeast / 100;
    const flour = total / sum;
    const water = flour * hyd / 100;
    const saltG = flour * salt / 100;
    const yeastG = flour * yeast / 100;
    return {
      flour,
      water,
      saltG,
      yeastG,
      total,
      tone: 'good',
      badge: `${Math.round(flour)} g flour`,
      chart: {
        type: 'bar',
        title: 'Ingredients (g)',
        categories: ['Flour', 'Water', 'Salt', 'Yeast'],
        series: [{ name: 'Grams', values: [flour, water, saltG, yeastG] }],
        format: { format: 'number' },
      },
      steps: [
        `Total dough = ${pizzas} × ${ball} g = ${r1(total)} g`,
        `Baker sum = 1 + ${hyd / 100} + ${salt / 100} + ${yeast / 100} = ${Math.round(sum * 10000) / 10000}`,
        `Flour = ${r1(total)} ÷ ${Math.round(sum * 10000) / 10000} = ${r1(flour)} g`,
        `Water = ${r1(water)} g, salt = ${r1(saltG)} g, yeast = ${r1(yeastG)} g`,
      ],
      note: 'The ball weight and percentages are common starting points, not rules. Weigh ingredients on a scale rather than using cups.',
    };
  },
  content: {
    formula: [
      'Total dough = pizzas × dough per pizza',
      'Baker sum = 1 + hydration + salt + yeast (as fractions of flour)',
      'Flour = total dough ÷ baker sum',
      'Water, salt, yeast = flour × their percent',
    ],
    body: [
      'Pizza dough recipes are written in baker percentages: every ingredient is a percent of the flour weight. That makes them easy to scale. Decide how many pizzas and how heavy each dough ball is, and the flour follows.',
      'Because flour is 100% and the other ingredients add to it, the flour is the total dough divided by the sum of all the fractions. Water, salt and yeast are then each a percent of that flour.',
      'The defaults (250 g balls, 65% hydration, 2% salt, 0.5% yeast) are common starting points. To work from a flour weight instead, use the baker\'s percentage calculator.',
    ],
    faq: [
      { q: 'How much dough for 6 pizzas?', a: '6 balls of 250 g is 1,500 g of dough. At 65% hydration, 2% salt and 0.5% yeast that is 895.5 g flour, 582.1 g water, 17.9 g salt and 4.5 g yeast.' },
      { q: 'Why divide by 1.675?', a: 'Flour is 1, water 0.65, salt 0.02 and yeast 0.005, which sums to 1.675. Dividing the total dough by it gives the flour weight.' },
      { q: 'What is hydration?', a: 'Water weight as a percent of flour weight. 65% means 65 g of water per 100 g of flour.' },
      { q: 'Do the ingredients add back up?', a: 'Yes. The four weights add up to the total dough, within rounding.' },
    ],
  },
  related: ['bakers-percentage', 'pizza-size-comparison', 'recipe-scaler'],
  examples: [
    // total 1500; sum 1.675; flour 1500/1.675 = 895.522; water x0.65 = 582.090; salt 17.910; yeast 4.478.
    { values: { pizzas: 6, ball: 250, hydration: 65, salt: 2, yeast: 0.5 }, expect: { total: 1500, flour: 1500 / 1.675, water: (1500 / 1.675) * 0.65, saltG: (1500 / 1.675) * 0.02, yeastG: (1500 / 1.675) * 0.005 } },
    // 4 x 200 = 800; sum 1.6 (60% + 0 + 0); flour 500; water 300.
    { values: { pizzas: 4, ball: 200, hydration: 60, salt: 0, yeast: 0 }, expect: { flour: 500, water: 300 } },
  ],
});
