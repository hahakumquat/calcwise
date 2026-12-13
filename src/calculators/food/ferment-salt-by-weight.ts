import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'ferment-salt-by-weight',
  title: 'Ferment Salt by Weight Calculator',
  category: 'food',
  description: 'Work out how many grams of salt to add to vegetables for sauerkraut or kimchi, and how much salt a water brine needs, from weights and your recipe percentages.',
  keywords: ['ferment salt calculator', 'sauerkraut salt calculator', 'kimchi salt percentage', 'brine salt percentage calculator', 'fermenting vegetables salt by weight', 'how much salt for sauerkraut'],
  updated: '2026-12-13',
  inputs: [
    { id: 'veg', label: 'Vegetable weight', type: 'number', suffix: 'g', default: 1000, min: 0, step: 50, info: 'The weight of the prepared vegetables in grams. Weigh them on a kitchen scale.' },
    { id: 'pct', label: 'Salt (% of vegetable weight)', type: 'number', suffix: '%', default: 2, min: 0, step: 0.1, help: 'An editable assumption. Follow your recipe.', info: 'For dry salting such as sauerkraut, salt is set as a percent of the vegetable weight. Around 2 percent is common home-fermenting guidance, but use the figure in a tested recipe.' },
    { id: 'water', label: 'Brine water', type: 'number', suffix: 'ml', default: 500, min: 0, step: 50, info: 'The water for a brine, in millilitres. One millilitre of water weighs one gram.' },
    { id: 'brinePct', label: 'Brine salt (% of water weight)', type: 'number', suffix: '%', default: 3.5, min: 0, step: 0.1, help: 'An editable assumption. Follow your recipe.', info: 'For a brine, salt is set as a percent of the water weight. Recipes vary, so use the figure from a tested recipe.' },
  ],
  outputs: [
    { id: 'salt', label: 'Salt for the vegetables', format: 'number', precision: 2, suffix: 'g', primary: true, info: 'Vegetable weight x salt percent / 100.' },
    { id: 'brineSalt', label: 'Salt for the brine', format: 'number', precision: 2, suffix: 'g', info: 'Water weight x brine percent / 100, taking 1 ml of water as 1 g.' },
  ],
  compute: (v) => {
    const w = num(v.veg), p = num(v.pct), ml = num(v.water), bp = num(v.brinePct);
    if (w === null || p === null || ml === null || bp === null) return { salt: null };
    if (w < 0 || p < 0 || ml < 0 || bp < 0) return { salt: null, error: 'Weights and percentages cannot be negative.' };
    if (p > 100 || bp > 100) return { salt: null, error: 'A percentage cannot be above 100.' };
    const salt = (w * p) / 100;
    const brineSalt = (ml * bp) / 100;
    const pcts = [1.5, 2, 2.5, 3, 3.5];
    return {
      salt,
      brineSalt,
      tone: 'ok',
      badge: `${fmt(salt)} g salt`,
      chart: {
        type: 'bar' as const,
        title: 'Salt for your vegetables at different percents (g)',
        categories: pcts.map((x) => `${x}%`),
        series: [{ name: 'Salt', values: pcts.map((x) => (w * x) / 100) }],
        format: { format: 'number', precision: 1, suffix: 'g' },
      },
      steps: [
        `Vegetable salt = ${fmt(w)} g x ${fmt(p)} / 100 = ${fmt(salt)} g.`,
        `Brine salt = ${fmt(ml)} g of water x ${fmt(bp)} / 100 = ${fmt(brineSalt)} g.`,
      ],
      note: 'These percentages are common home-fermenting guidance, not a safety rule. Follow a tested recipe and do not cut the salt much below it. Weigh salt on a scale rather than using spoons, since coarse and fine salt weigh different amounts per spoon.',
    };
  },
  content: {
    formula: [
      'Vegetable salt (g) = vegetable weight (g) x percent / 100',
      'Brine salt (g) = water (ml) x brine percent / 100',
    ],
    body: [
      'Fermenters measure salt by weight, as a percent of the vegetables or of the water, because it scales cleanly from a small jar to a big crock. Spoons are unreliable, since coarse and fine salt weigh different amounts.',
      'Enter the vegetable weight and the percent your recipe calls for to get the grams of salt for dry salting, as in sauerkraut. For a brine, enter the water in millilitres and the brine percent. One millilitre of water weighs one gram.',
      'The defaults, 2 percent for vegetables and 3.5 percent for a brine, are common home-fermenting figures. Follow a tested recipe, and do not cut the salt much below it.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '1,000 g of cabbage at 2 percent needs 1,000 x 2 / 100 = 20 g of salt. At 2.5 percent it needs 25 g.',
          '500 ml of water at a 3.5 percent brine needs 500 x 3.5 / 100 = 17.5 g of salt.',
        ],
      },
    ],
    faq: [
      { q: 'How much salt for 1 kg of sauerkraut cabbage?', a: 'At 2 percent, 20 g. At 2.5 percent, 25 g. Use the percent from a tested recipe.' },
      { q: 'How much salt for 500 ml of brine at 3.5 percent?', a: '17.5 g, taking 1 ml of water as 1 g.' },
      { q: 'Can I use less salt?', a: 'Salt percentages here are common home-fermenting guidance. Follow a tested recipe and do not cut the salt much below it.' },
      { q: 'Why weigh salt instead of using spoons?', a: 'Coarse and fine salt weigh different amounts per spoon, so a spoon can be off by a lot. A scale gives the same salt every time.' },
    ],
    sources: [],
  },
  related: ['dry-brine-salt', 'sodium-to-salt'],
  examples: [
    // 1000 x 2 / 100 = 20; 500 x 3.5 / 100 = 17.5
    { values: { veg: 1000, pct: 2, water: 500, brinePct: 3.5 }, expect: { salt: 20, brineSalt: 17.5 }, tolerance: 0.01 },
    // 1000 x 2.5 / 100 = 25
    { values: { veg: 1000, pct: 2.5, water: 500, brinePct: 3.5 }, expect: { salt: 25 }, tolerance: 0.01 },
    { values: { veg: -5, pct: 2, water: 500, brinePct: 3.5 }, expect: { error: 'Weights and percentages cannot be negative.' } },
  ],
});
