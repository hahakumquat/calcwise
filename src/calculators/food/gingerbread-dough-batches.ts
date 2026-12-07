import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'gingerbread-dough-batches',
  title: 'Gingerbread Dough Batches Calculator',
  category: 'food',
  description: 'Find how many batches of gingerbread dough and cups of flour you need for a gingerbread house party, from the number of houses and dough per house.',
  keywords: ['how much gingerbread dough for a house', 'gingerbread dough batches', 'gingerbread house party calculator', 'gingerbread flour needed', 'gingerbread houses for kids', 'gingerbread dough per house'],
  updated: '2026-12-01',
  inputs: [
    { id: 'houses', label: 'Houses', type: 'number', default: 8, min: 1, step: 1, info: 'How many gingerbread houses you will build.' },
    { id: 'perHouse', label: 'Dough per house', type: 'number', default: 1.5, min: 0.25, step: 0.25, suffix: 'lb', info: 'About 1.5 pounds of dough makes a small house with walls and a roof.' },
    { id: 'batchLb', label: 'Dough per batch (editable)', type: 'number', default: 3, min: 0.5, step: 0.5, suffix: 'lb', info: 'How many pounds of dough your recipe makes. Check your recipe.' },
    { id: 'flour', label: 'Flour per batch', type: 'number', default: 6, min: 0.5, step: 0.5, suffix: 'cups', info: 'Cups of flour your recipe uses for one batch.' },
  ],
  outputs: [
    { id: 'batches', label: 'Batches to make', format: 'integer', primary: true, info: 'Total dough ÷ dough per batch, rounded up.' },
    { id: 'dough', label: 'Dough needed', format: 'number', precision: 2, suffix: 'lb', info: 'Houses × dough per house.' },
    { id: 'flourCups', label: 'Flour needed', format: 'number', precision: 1, suffix: 'cups', info: 'Batches × flour per batch.' },
  ],
  compute: (v) => {
    const h = num(v.houses), p = num(v.perHouse), b = num(v.batchLb), f = num(v.flour);
    if (h === null || p === null || b === null || f === null || h <= 0 || p <= 0 || b <= 0 || f < 0) return { batches: null };
    const dough = h * p;
    const batches = ceilSafe(dough / b);
    const flourCups = batches * f;
    return {
      batches, dough, flourCups,
      tone: 'good',
      badge: `${batches} ${batches === 1 ? 'batch' : 'batches'}`,
      note: 'Dough per house depends on the pattern and how thick you roll. For cookie days, see the cookie bake batches calculator.',
      chart: {
        type: 'bar',
        title: 'Dough needed vs dough made (lb)',
        categories: ['Needed', `${batches} ${batches === 1 ? 'batch' : 'batches'} make`],
        series: [{ name: 'Pounds', values: [+dough.toFixed(2), +(batches * b).toFixed(2)] }],
        format: { format: 'number', suffix: 'lb' },
        highlight: 1,
      },
      steps: [
        `Dough = ${fmt(h, 0)} × ${fmt(p)} = ${fmt(dough)} lb`,
        `Batches = ${fmt(dough)} ÷ ${fmt(b)} = ${fmt(dough / b)}, rounded up to ${batches}`,
        `Flour = ${batches} × ${fmt(f)} = ${fmt(flourCups, 1)} cups`,
      ],
    };
  },
  content: {
    formula: ['Dough = houses × dough per house', 'Batches = ceiling of dough ÷ dough per batch', 'Flour = batches × flour per batch'],
    body: [
      'Gingerbread is easy to scale once you know how much dough one house takes. Multiply houses by dough per house, divide by what one batch makes and round up to whole batches.',
      'Example: 8 houses at 1.5 pounds is 12 pounds of dough. A 3 pound batch means 4 batches, which uses 24 cups of flour at 6 cups a batch. For 5 houses you need 7.5 pounds, which rounds up to 3 batches and 18 cups of flour.',
      'Dough per house and batch size depend on your recipe, so edit both. To plan the baking itself, see the cookie bake batches calculator.',
    ],
    faq: [
      { q: 'How much gingerbread dough for one house?', a: 'This calculator assumes 1.5 pounds per small house. You can change it to match your pattern.' },
      { q: 'How many batches for 8 houses?', a: '8 × 1.5 = 12 pounds, and 12 ÷ 3 = 4 batches, using 24 cups of flour at 6 cups a batch.' },
      { q: 'How many for 5 houses?', a: '5 houses need 7.5 pounds, so 3 batches (rounded up from 2.5) and 18 cups of flour.' },
    ],
  },
  related: ['cookie-bake-batches', 'cookie-exchange', 'recipe-scaler', 'pizza-dough-quantity'],
  examples: [
    // 8 x 1.5 = 12 lb; 12 / 3 = 4 batches; 4 x 6 = 24 cups
    { values: { houses: 8, perHouse: 1.5, batchLb: 3, flour: 6 }, expect: { dough: 12, batches: 4, flourCups: 24 }, tolerance: 1e-9 },
    // 5 x 1.5 = 7.5; 7.5 / 3 = 2.5 -> 3; 3 x 6 = 18
    { values: { houses: 5, perHouse: 1.5, batchLb: 3, flour: 6 }, expect: { dough: 7.5, batches: 3, flourCups: 18 }, tolerance: 1e-9 },
  ],
});
