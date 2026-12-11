import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'trail-mix-batch',
  title: 'Trail Mix Batch Calculator',
  category: 'food',
  description: 'Plan a trail mix batch: set bags, grams per bag and your nut, fruit, chocolate and seed split to get grams of each and the cost per bag.',
  keywords: ['trail mix calculator', 'trail mix batch', 'trail mix cost per bag', 'homemade trail mix ratio', 'how much trail mix per person'],
  updated: '2026-12-11',
  inputs: [
    { id: 'bags', label: 'Bags', type: 'number', default: 12, min: 1, max: 500, step: 1, info: 'How many bags or portions to make.' },
    { id: 'grams', label: 'Grams per bag', type: 'number', suffix: 'g', default: 60, min: 1, step: 5, info: 'Weight of one bag.' },
    { id: 'nutsPct', label: 'Nuts share', type: 'number', suffix: '%', default: 40, min: 0, max: 100, step: 5, info: 'The four shares must total 100%.' },
    { id: 'fruitPct', label: 'Dried fruit share', type: 'number', suffix: '%', default: 30, min: 0, max: 100, step: 5, info: 'The four shares must total 100%.' },
    { id: 'chocPct', label: 'Chocolate share', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 5, info: 'The four shares must total 100%.' },
    { id: 'seedsPct', label: 'Seeds share', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 5, info: 'The four shares must total 100%.' },
    { id: 'nutsPrice', label: 'Nuts price per kg', type: 'number', prefix: '$', default: 14, min: 0, step: 0.5, info: 'Bulk-bin price per kilogram.' },
    { id: 'fruitPrice', label: 'Dried fruit price per kg', type: 'number', prefix: '$', default: 12, min: 0, step: 0.5, info: 'Bulk-bin price per kilogram.' },
    { id: 'chocPrice', label: 'Chocolate price per kg', type: 'number', prefix: '$', default: 10, min: 0, step: 0.5, info: 'Price per kilogram.' },
    { id: 'seedsPrice', label: 'Seeds price per kg', type: 'number', prefix: '$', default: 9, min: 0, step: 0.5, info: 'Price per kilogram.' },
  ],
  outputs: [
    { id: 'total', label: 'Total mix', format: 'number', precision: 0, suffix: 'g', primary: true, info: 'Bags × grams per bag.' },
    { id: 'nuts', label: 'Nuts', format: 'number', precision: 0, suffix: 'g', info: 'Total × nuts share.' },
    { id: 'fruit', label: 'Dried fruit', format: 'number', precision: 0, suffix: 'g', info: 'Total × fruit share.' },
    { id: 'choc', label: 'Chocolate', format: 'number', precision: 0, suffix: 'g', info: 'Total × chocolate share.' },
    { id: 'seeds', label: 'Seeds', format: 'number', precision: 0, suffix: 'g', info: 'Total × seeds share.' },
    { id: 'cost', label: 'Batch cost', format: 'currency', info: 'Sum of each ingredient in kg × its price.' },
    { id: 'perBag', label: 'Cost per bag', format: 'currency', info: 'Batch cost ÷ bags.' },
  ],
  compute: (v) => {
    const a = [v.bags, v.grams, v.nutsPct, v.fruitPct, v.chocPct, v.seedsPct, v.nutsPrice, v.fruitPrice, v.chocPrice, v.seedsPrice].map(num);
    if (a.some((x) => x === null)) return { total: null };
    const [bags, grams, pn, pf, pc, ps, prn, prf, prc, prs] = a as number[];
    if (bags < 1 || grams <= 0 || [pn, pf, pc, ps, prn, prf, prc, prs].some((x) => x < 0)) {
      return { total: null, error: 'Enter at least 1 bag, a bag weight above 0 and shares and prices of 0 or more.' };
    }
    const sum = pn + pf + pc + ps;
    if (Math.abs(sum - 100) > 1e-9) return { total: null, error: `The four shares add up to ${fmt(sum, 1)}%. They must total 100%.` };
    const total = bags * grams;
    const nuts = (total * pn) / 100, fruit = (total * pf) / 100, choc = (total * pc) / 100, seeds = (total * ps) / 100;
    const cost = (nuts * prn + fruit * prf + choc * prc + seeds * prs) / 1000;
    const perBag = cost / bags;
    return {
      total, nuts, fruit, choc, seeds, cost, perBag,
      tone: 'good',
      badge: `${money(perBag)} per bag`,
      chart: {
        type: 'bar',
        title: 'Grams of each ingredient',
        categories: ['Nuts', 'Dried fruit', 'Chocolate', 'Seeds'],
        series: [{ name: 'Grams', values: [nuts, fruit, choc, seeds].map((x) => +x.toFixed(1)) }],
        format: { format: 'number' },
      },
      steps: [
        `Total = ${fmt(bags)} bags × ${fmt(grams)} g = ${fmt(total)} g`,
        `Nuts ${fmt(nuts, 1)} g, fruit ${fmt(fruit, 1)} g, chocolate ${fmt(choc, 1)} g, seeds ${fmt(seeds, 1)} g`,
        `Cost = (${fmt(nuts, 1)} × ${money(prn)} + ${fmt(fruit, 1)} × ${money(prf)} + ${fmt(choc, 1)} × ${money(prc)} + ${fmt(seeds, 1)} × ${money(prs)}) ÷ 1,000 = ${money(cost, 3)}`,
        `Per bag = ${money(cost, 3)} ÷ ${fmt(bags)} = ${money(perBag, 3)}`,
      ],
      note: 'Prices are per kilogram, which makes bulk bins easy to compare. Calories are not computed because products differ. Check pack labels for allergens and storage.',
    };
  },
  content: {
    formula: [
      'Total grams = bags × grams per bag',
      'Each ingredient = total × share ÷ 100',
      'Batch cost = sum of (grams of each ÷ 1,000 × price per kg)',
      'Cost per bag = batch cost ÷ bags',
    ],
    body: [
      'Homemade trail mix is usually cheaper than store-bought bags, and this calculator shows by how much. Choose how many bags and how heavy each is, split the mix between nuts, dried fruit, chocolate and seeds, and enter your price per kilogram.',
      'You get the weight of each ingredient to measure out and the cost per bag. If you want a different mix, change the shares, and set one to 0 to leave an ingredient out. They must total 100%.',
      'Everything runs in your browser and nothing is stored.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '12 bags of 60 g make 720 g. A 40/30/20/10 split gives 288 g nuts, 216 g dried fruit, 144 g chocolate and 72 g seeds.',
          'At $14, $12, $10 and $9 per kg the batch costs 4.032 + 2.592 + 1.44 + 0.648 = $8.71, or about $0.73 per bag.',
        ],
      },
    ],
    faq: [
      { q: 'Can I add a fifth ingredient?', a: 'Rename one of the four in your head and set its share, or set a share to 0 to drop it. The four shares must total 100%.' },
      { q: 'Why price per kilogram?', a: 'Bulk bins are priced per kilogram, so it is easiest to compare. With the defaults the batch costs about $8.71.' },
      { q: 'Does it count calories?', a: 'No. Calories differ between products, so check pack labels.' },
      { q: 'How long does trail mix keep?', a: 'We make no claim. Follow the storage advice on the packs, especially for nuts and chocolate.' },
    ],
    sources: [],
  },
  related: ['overnight-oats-batch', 'meal-prep-containers', 'calories-per-dollar', 'popcorn-kernels-needed'],
  examples: [
    // total 720; nuts 288, fruit 216, choc 144, seeds 72; cost (288*14 + 216*12 + 144*10 + 72*9)/1000 = (4032+2592+1440+648)/1000 = 8.712; per bag 0.726
    { values: { bags: 12, grams: 60, nutsPct: 40, fruitPct: 30, chocPct: 20, seedsPct: 10, nutsPrice: 14, fruitPrice: 12, chocPrice: 10, seedsPrice: 9 }, expect: { total: 720, nuts: 288, fruit: 216, choc: 144, seeds: 72, cost: 8.712, perBag: 0.726 }, tolerance: 0.001 },
    // total 500; 50/50/0/0: nuts 250, fruit 250; cost (250*10 + 250*20)/1000 = 7.5; per bag 7.5/5 = 1.5
    { values: { bags: 5, grams: 100, nutsPct: 50, fruitPct: 50, chocPct: 0, seedsPct: 0, nutsPrice: 10, fruitPrice: 20, chocPrice: 10, seedsPrice: 9 }, expect: { total: 500, nuts: 250, fruit: 250, choc: 0, seeds: 0, cost: 7.5, perBag: 1.5 }, tolerance: 0.001 },
  ],
});
