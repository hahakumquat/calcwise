import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'coffee-roast-yield',
  title: 'Coffee Roast Yield Calculator',
  category: 'food',
  description: 'Work out roasted coffee weight from green beans, how much green coffee you need for a roasted target, and the true cost per roasted kilogram.',
  keywords: ['coffee roast yield calculator', 'green coffee weight loss roasting', 'how much green coffee for roasted', 'home roasting calculator', 'roast loss percentage', 'green coffee cost per kg roasted'],
  updated: '2026-12-13',
  inputs: [
    { id: 'green', label: 'Green coffee', type: 'number', suffix: 'g', default: 1000, min: 0, step: 10, info: 'The weight of green (unroasted) beans you put in the roaster, in grams.' },
    { id: 'loss', label: 'Weight loss in roasting', type: 'number', suffix: '%', default: 15, min: 0, max: 99.9, step: 0.5, help: 'Usually quoted about 12 to 20 percent depending on the roast. Use your own figure if you weigh your batches.', info: 'Beans lose water and some other matter as they roast, and darker roasts lose more. Weigh a batch before and after to find your own number.' },
    { id: 'target', label: 'Roasted coffee wanted', type: 'number', suffix: 'g', default: 500, min: 0, step: 10, info: 'How much roasted coffee you want to end up with, in grams.' },
    { id: 'price', label: 'Green price', type: 'number', prefix: '$', suffix: '/kg', default: 9, min: 0, step: 0.5, help: 'Placeholder. Enter what you pay per kilogram.', info: 'The price per kilogram of green coffee.' },
  ],
  outputs: [
    { id: 'roasted', label: 'Roasted weight', format: 'number', precision: 2, suffix: 'g', primary: true, info: 'Green weight times (1 - loss).' },
    { id: 'needed', label: 'Green needed for your target', format: 'number', precision: 2, suffix: 'g', info: 'Roasted target divided by (1 - loss).' },
    { id: 'perKg', label: 'Cost per roasted kg', format: 'currency', precision: 2, info: 'Green price divided by (1 - loss). Roasting loses weight, so roasted coffee costs more per kilogram.' },
    { id: 'batchCost', label: 'Green cost for your target', format: 'currency', precision: 2, info: 'Green needed times the green price per kilogram.' },
  ],
  compute: (v) => {
    const g = num(v.green), l = num(v.loss), t = num(v.target), p = num(v.price);
    if (g === null || l === null || t === null || p === null) return { roasted: null };
    if (l >= 100) return { roasted: null, error: 'Weight loss must be below 100 percent.' };
    if (g < 0 || l < 0 || t < 0 || p < 0) return { roasted: null, error: 'Enter values of 0 or more.' };
    const keep = 1 - l / 100;
    const roasted = g * keep;
    const needed = t / keep;
    const perKg = p / keep;
    const batchCost = (needed / 1000) * p;
    const cats = [12, 15, 18, 20];
    return {
      roasted,
      needed,
      perKg,
      batchCost,
      tone: 'ok',
      badge: `${fmt(roasted)} g roasted`,
      chart: {
        type: 'bar' as const,
        title: 'Roasted weight from your green coffee at different losses (g)',
        categories: cats.map((c) => `${c}%`),
        series: [{ name: 'Roasted', values: cats.map((c) => g * (1 - c / 100)) }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Roasted = ${fmt(g)} x (1 - ${fmt(l)}/100) = ${fmt(roasted)} g.`,
        `Green needed = ${fmt(t)} / ${fmt(keep, 3)} = ${fmt(needed)} g.`,
        `Cost per roasted kg = $${fmt(p)} / ${fmt(keep, 3)} = $${fmt(perKg)}.`,
      ],
      note: 'Weight loss is not fixed. It depends on the bean, the roast level and the roaster, so weigh a few batches and enter your own figure.',
    };
  },
  content: {
    formula: [
      'Roasted weight = green weight x (1 - loss)',
      'Green needed = roasted target / (1 - loss)',
      'Cost per roasted kg = green price per kg / (1 - loss)',
    ],
    body: [
      'Green coffee loses weight in the roaster, mostly water. Loss is usually quoted at about 12 to 20 percent, with lighter roasts at the low end and darker roasts at the high end. Your own roaster and beans may differ, so the loss is an input you can edit.',
      'Enter the green weight to see the roasted weight, or enter the roasted amount you want to see how much green to buy. The cost per roasted kilogram is the green price divided by what is left, so it is always higher than the green price.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '1,000 g of green coffee at 15 percent loss gives 1000 x 0.85 = 850 g of roasted coffee.',
          'For 500 g roasted, you need 500 / 0.85 = 588.24 g of green. At $9 per kg of green, the cost per roasted kg is 9 / 0.85 = $10.59.',
        ],
      },
    ],
    faq: [
      { q: 'How much weight does coffee lose when roasting?', a: 'It is usually quoted at about 12 to 20 percent depending on the roast. The default here is 15 percent, and you can change it.' },
      { q: 'How much green coffee for 500 g roasted?', a: 'At 15 percent loss, 588.24 g, because 500 / 0.85 = 588.24.' },
      { q: 'Why is roasted coffee dearer per kg?', a: 'You pay for the green weight, but part of it is lost. At 15 percent loss, $9 per kg of green becomes 9 / 0.85 = $10.59 per roasted kg.' },
      { q: 'What does the error for 100 percent mean?', a: 'A loss of 100 percent or more would leave no coffee, so the calculation cannot work. Enter a loss below 100.' },
    ],
    sources: [],
  },
  related: ['coffee-ratio', 'coffee-cost-per-cup', 'coffee-pod-vs-beans'],
  examples: [
    // 1000 x 0.85 = 850; 500 / 0.85 = 588.2353; 9 / 0.85 = 10.5882; 588.2353 / 1000 x 9 = 5.2941.
    { values: { green: 1000, loss: 15, target: 500, price: 9 }, expect: { roasted: 850, needed: 588.2353, perKg: 10.5882, batchCost: 5.2941 }, tolerance: 1e-3 },
    // loss 20: 2000 x 0.8 = 1600; 400 / 0.8 = 500; 10 / 0.8 = 12.5.
    { values: { green: 2000, loss: 20, target: 400, price: 10 }, expect: { roasted: 1600, needed: 500, perKg: 12.5 }, tolerance: 1e-9 },
    { values: { green: 1000, loss: 100, target: 500, price: 9 }, expect: { error: 'Weight loss must be below 100 percent.' } },
  ],
});
