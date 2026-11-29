import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const r2 = (x: number) => Math.round(x * 100) / 100;

export default defineCalculator({
  slug: 'hot-chocolate-batch',
  title: 'Hot Chocolate Batch Calculator for a Crowd',
  category: 'food',
  description: 'How much milk, cocoa, sugar and marshmallows for hot chocolate for a crowd: enter mugs and mug size to scale a starting recipe in cups and quarts.',
  keywords: ['how much hot chocolate for 25 kids', 'hot chocolate for a crowd', 'hot cocoa batch calculator', 'hot chocolate bar quantities', 'cocoa powder per cup', 'marshmallows per mug'],
  updated: '2026-11-29',
  inputs: [
    { id: 'mugs', label: 'Mugs', type: 'number', default: 12, min: 0, step: 1, info: 'How many people will have a mug.' },
    { id: 'mugCups', label: 'Mug size', type: 'number', default: 1, min: 0.25, step: 0.25, suffix: 'cups', info: 'Cups of milk per mug. 1 cup is 8 fl oz.' },
    { id: 'cocoa', label: 'Cocoa powder per cup (editable)', type: 'number', default: 2, min: 0, step: 0.25, suffix: 'tbsp', info: 'A starting recipe, not a rule. Adjust to taste.' },
    { id: 'sugar', label: 'Sugar per cup (editable)', type: 'number', default: 2, min: 0, step: 0.25, suffix: 'tbsp', info: 'A starting recipe, not a rule. Adjust to taste.' },
    { id: 'mallows', label: 'Marshmallows per mug', type: 'number', default: 4, min: 0, step: 1, info: 'Mini marshmallows on top.' },
  ],
  outputs: [
    { id: 'milkCups', label: 'Milk', format: 'number', precision: 2, suffix: 'cups', primary: true, info: 'Mugs × mug size.' },
    { id: 'milkQuarts', label: 'Milk in quarts', format: 'number', precision: 2, suffix: 'qt', info: '4 cups = 1 quart.' },
    { id: 'milkGallons', label: 'Milk in gallons', format: 'number', precision: 2, suffix: 'gal', info: '16 cups = 1 gallon.' },
    { id: 'cocoaTbsp', label: 'Cocoa powder', format: 'number', precision: 1, suffix: 'tbsp', info: 'Milk cups × cocoa per cup.' },
    { id: 'cocoaCups', label: 'Cocoa powder in cups', format: 'number', precision: 2, suffix: 'cups', info: '16 tbsp = 1 cup.' },
    { id: 'sugarTbsp', label: 'Sugar', format: 'number', precision: 1, suffix: 'tbsp', info: 'Milk cups × sugar per cup.' },
    { id: 'sugarCups', label: 'Sugar in cups', format: 'number', precision: 2, suffix: 'cups', info: '16 tbsp = 1 cup.' },
    { id: 'marshmallows', label: 'Marshmallows', format: 'integer', info: 'Mugs × marshmallows per mug.' },
  ],
  compute: (v) => {
    const mugs = num(v.mugs);
    const mugCups = num(v.mugCups);
    const cocoa = num(v.cocoa);
    const sugar = num(v.sugar);
    const mallows = num(v.mallows);
    if (mugs === null || mugCups === null || cocoa === null || sugar === null || mallows === null) return { milkCups: null };
    if (mugs < 0 || cocoa < 0 || sugar < 0 || mallows < 0) return { milkCups: null, error: 'Values cannot be negative.' };
    if (mugCups <= 0) return { milkCups: null, error: 'Enter a mug size above 0 cups.' };

    const milkCups = mugs * mugCups;
    const cocoaTbsp = milkCups * cocoa;
    const sugarTbsp = milkCups * sugar;
    const marshmallows = Math.ceil(mugs * mallows - 1e-9);
    return {
      milkCups,
      milkQuarts: milkCups / 4,
      milkGallons: milkCups / 16,
      cocoaTbsp,
      cocoaCups: cocoaTbsp / 16,
      sugarTbsp,
      sugarCups: sugarTbsp / 16,
      marshmallows,
      tone: 'good',
      badge: `${r2(milkCups)} cups of milk`,
      chart: {
        type: 'bar',
        title: 'Dry ingredients (tbsp)',
        categories: ['Cocoa', 'Sugar'],
        series: [{ name: 'Tablespoons', values: [cocoaTbsp, sugarTbsp] }],
        format: { format: 'number' },
      },
      steps: [
        `Milk = ${mugs} × ${mugCups} cup = ${r2(milkCups)} cups (${r2(milkCups / 4)} qt)`,
        `Cocoa = ${r2(milkCups)} × ${cocoa} tbsp = ${r2(cocoaTbsp)} tbsp = ${r2(cocoaTbsp / 16)} cups`,
        `Sugar = ${r2(milkCups)} × ${sugar} tbsp = ${r2(sugarTbsp)} tbsp = ${r2(sugarTbsp / 16)} cups`,
        `Marshmallows = ${mugs} × ${mallows} = ${marshmallows}`,
      ],
      note: 'The cocoa, sugar and marshmallow amounts are a starting recipe. Taste a small pot first and adjust before scaling up.',
    };
  },
  content: {
    formula: [
      'Milk (cups) = mugs × mug size',
      'Cocoa (tbsp) = milk cups × cocoa per cup',
      'Sugar (tbsp) = milk cups × sugar per cup',
      'Marshmallows = mugs × per mug',
      '16 tbsp = 1 cup, 4 cups = 1 quart, 16 cups = 1 gallon',
    ],
    body: [
      'Enter how many mugs you need and the calculator scales a simple hot chocolate recipe: 2 tablespoons of cocoa and 2 tablespoons of sugar for every cup of milk, with 4 mini marshmallows on top.',
      'Those amounts are a starting recipe, not a standard. Both are editable, so set them to match your own favourite.',
      'To scale a different recipe by servings, use the recipe scaler.',
    ],
    faq: [
      { q: 'How much hot chocolate for 12 people?', a: '12 mugs of 1 cup need 12 cups of milk, which is 3 quarts, plus 24 tbsp (1.5 cups) of cocoa and 24 tbsp (1.5 cups) of sugar.' },
      { q: 'How many marshmallows do I need?', a: 'At 4 per mug, 12 mugs need 48 marshmallows.' },
      { q: 'How do I convert tablespoons to cups?', a: '16 tablespoons make 1 cup, so 24 tbsp is 1.5 cups.' },
      { q: 'Can I change the recipe?', a: 'Yes. Cocoa and sugar per cup are editable, so enter your own amounts.' },
    ],
  },
  related: ['recipe-scaler', 'party-drinks', 'party-food-quantity'],
  examples: [
    // milk 12 x 1 = 12 cups = 3 qt; cocoa 24 tbsp = 1.5 cups; sugar 24 tbsp = 1.5 cups; 12 x 4 = 48.
    { values: { mugs: 12, mugCups: 1, cocoa: 2, sugar: 2, mallows: 4 }, expect: { milkCups: 12, milkQuarts: 3, cocoaTbsp: 24, cocoaCups: 1.5, sugarTbsp: 24, sugarCups: 1.5, marshmallows: 48 } },
    // 16 mugs x 1 = 16 cups = 1 gallon.
    { values: { mugs: 16, mugCups: 1, cocoa: 2, sugar: 2, mallows: 4 }, expect: { milkGallons: 1, cocoaTbsp: 32 } },
  ],
});
