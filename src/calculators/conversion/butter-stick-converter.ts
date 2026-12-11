import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// 1 US stick = 1/2 cup = 8 tbsp = 4 oz (avoirdupois, 28.349523125 g each).
const G_PER_STICK = 4 * 28.349523125;
const UNITS: Record<string, number> = { sticks: G_PER_STICK, tbsp: G_PER_STICK / 8, cups: G_PER_STICK * 2, g: 1, oz: 28.349523125 };
const r2 = (x: number) => Math.round(x * 100) / 100;

export default defineCalculator({
  slug: 'butter-stick-converter',
  title: 'Butter Stick Converter',
  seoTitle: 'Butter Stick Converter: Sticks, Cups, Grams',
  metaDescription: 'Convert butter between sticks, tablespoons, cups, ounces and grams. One US stick is 8 tablespoons, half a cup, 4 ounces or about 113 grams.',
  updated: '2026-12-11',
  category: 'conversion',
  description: 'Convert butter between US sticks, tablespoons, cups, ounces and grams.',
  keywords: ['how many sticks of butter in a cup', 'butter stick converter', 'butter sticks to grams', 'butter tablespoons to sticks', 'butter conversion'],
  inputs: [
    { id: 'amount', label: 'Amount of butter', type: 'number', default: 3, min: 0, step: 0.25, info: 'How much butter the recipe calls for, in the unit you pick next.' },
    {
      id: 'unit', label: 'Unit', type: 'select', default: 'sticks',
      options: [{ value: 'sticks', label: 'Sticks' }, { value: 'tbsp', label: 'Tablespoons' }, { value: 'cups', label: 'Cups' }, { value: 'g', label: 'Grams' }, { value: 'oz', label: 'Ounces' }],
      info: 'A US stick is 4 oz (about 113 g). Some countries sell butter in 250 g blocks instead.',
    },
  ],
  outputs: [
    { id: 'sticks', label: 'Sticks', primary: true, precision: 2, info: '1 US stick = 4 oz = 8 tbsp = 1/2 cup.' },
    { id: 'tbsp', label: 'Tablespoons', precision: 2, info: '8 tablespoons per stick.' },
    { id: 'cups', label: 'Cups', precision: 3, info: '2 sticks per cup.' },
    { id: 'oz', label: 'Ounces', precision: 2, info: '4 ounces per stick.' },
    { id: 'g', label: 'Grams', precision: 1, info: 'About 113.4 g per stick.' },
  ],
  compute: (v) => {
    const a = num(v.amount);
    const unit = typeof v.unit === 'string' && v.unit in UNITS ? v.unit : 'sticks';
    if (a === null || a < 0) return { sticks: null };
    const g = a * UNITS[unit];
    const sticks = g / G_PER_STICK;
    return {
      sticks,
      tbsp: sticks * 8,
      cups: sticks / 2,
      oz: sticks * 4,
      g,
      tone: 'ok',
      badge: `${r2(sticks)} stick${r2(sticks) === 1 ? '' : 's'}`,
      chart: {
        type: 'bar',
        title: 'Same butter, other units',
        categories: ['Sticks', 'Cups', 'Ounces'],
        series: [{ name: 'Amount', values: [sticks, sticks / 2, sticks * 4] }],
      },
      steps: [`${a} ${unit} = ${r2(g)} g`, `${r2(g)} g ÷ ${r2(G_PER_STICK)} g per stick = ${r2(sticks)} sticks`],
    };
  },
  content: {
    formula: ['1 US stick = 8 tbsp = 1/2 cup = 4 oz', '1 stick = 4 × 28.3495 g = 113.4 g'],
    body: [
      'In the US, butter is sold in sticks with the tablespoon marks printed on the wrapper. One stick is 8 tablespoons, half a cup, 4 ounces or about 113 grams.',
      'Three sticks are 24 tablespoons, 1.5 cups, 12 ounces or about 340 grams. Butter sold elsewhere often comes in 250 g blocks, which is a little over 2 sticks.',
    ],
    faq: [
      { q: 'How many sticks of butter are in a cup?', a: 'Two. One cup of butter is 2 sticks, 16 tablespoons or 8 ounces.' },
      { q: 'How many tablespoons are in a stick of butter?', a: '8 tablespoons, which is half a cup.' },
      { q: 'How many grams are 3 sticks of butter?', a: 'About 340.2 grams (3 × 113.4 g), which is 24 tablespoons or 1.5 cups.' },
      { q: 'How much is a 250 g block in sticks?', a: 'About 2.2 sticks (250 ÷ 113.4).' },
    ],
    sources: [{ label: 'US FDA — Nutrition Facts label serving sizes (tablespoon, 14 g butter)', url: 'https://www.fda.gov/' }, { label: 'NIST Handbook 44 — avoirdupois ounce, 28.349523125 g' }],
  },
  related: ['cooking-converter', 'weight-converter', 'volume-converter'],
  examples: [
    // 3 sticks = 24 tbsp = 1.5 cups = 12 oz = 3 x 113.398 = 340.19 g
    { values: { amount: 3, unit: 'sticks' }, expect: { sticks: 3, tbsp: 24, cups: 1.5, oz: 12, g: 340.19 }, tolerance: 0.01 },
    // 1 cup = 2 sticks
    { values: { amount: 1, unit: 'cups' }, expect: { sticks: 2, tbsp: 16, oz: 8 }, tolerance: 1e-9 },
  ],
});
