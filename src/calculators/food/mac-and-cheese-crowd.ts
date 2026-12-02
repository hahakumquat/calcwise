import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'mac-and-cheese-crowd',
  title: 'Mac and Cheese for a Crowd Calculator',
  category: 'food',
  description: 'Scale baked mac and cheese for a crowd: enter servings and your portions to get grams of dry pasta and cheese, millilitres of milk and baking pans.',
  keywords: ['mac and cheese calculator', 'how much mac and cheese for 12 people', 'mac and cheese for a crowd', 'baked mac and cheese servings', 'potluck mac and cheese'],
  updated: '2026-12-02',
  inputs: [
    { id: 'servings', label: 'Servings', type: 'number', default: 12, min: 1, max: 1000, step: 1, info: 'How many portions you need.' },
    { id: 'pastaEach', label: 'Dry pasta per serving', type: 'number', suffix: 'g', default: 85, min: 0, max: 1000, step: 5, info: 'Your own portion of dry pasta.' },
    { id: 'cheeseEach', label: 'Cheese per serving', type: 'number', suffix: 'g', default: 60, min: 0, max: 1000, step: 5, info: 'Your own portion of grated cheese.' },
    { id: 'milkEach', label: 'Milk per serving', type: 'number', suffix: 'ml', default: 120, min: 0, max: 2000, step: 10, info: 'Milk for the sauce, per serving.' },
    { id: 'perPan', label: 'Servings per 9x13 pan', type: 'number', default: 6, min: 1, max: 100, step: 1, info: 'How many servings one 9x13 inch pan holds in your recipe.' },
  ],
  outputs: [
    { id: 'pasta', label: 'Dry pasta', format: 'number', precision: 0, suffix: 'g', primary: true, info: 'Servings × dry pasta per serving.' },
    { id: 'cheese', label: 'Cheese', format: 'number', precision: 0, suffix: 'g', info: 'Servings × cheese per serving.' },
    { id: 'milk', label: 'Milk', format: 'number', precision: 0, suffix: 'ml', info: 'Servings × milk per serving.' },
    { id: 'pans', label: 'Baking pans', format: 'integer', info: 'Servings ÷ servings per pan, rounded up.' },
  ],
  compute: (v) => {
    const s = num(v.servings), p = num(v.pastaEach), c = num(v.cheeseEach), m = num(v.milkEach), pp = num(v.perPan);
    if ([s, p, c, m, pp].some((x) => x === null)) return { pasta: null };
    if (s! < 1 || s! > 1000 || p! < 0 || c! < 0 || m! < 0 || pp! < 1) return { pasta: null, error: 'Enter 1 to 1,000 servings, at least 1 serving per pan, and portions of 0 or more.' };
    const pasta = s! * p!, cheese = s! * c!, milk = s! * m!;
    const pans = Math.ceil(s! / pp! - 1e-9);
    return {
      pasta, cheese, milk, pans,
      tone: 'good',
      badge: `${pans} ${pans === 1 ? 'pan' : 'pans'}`,
      note: 'Portions are your own. Pasta weight is dry, before cooking. Pan sizes vary, so check how full your pan really gets.',
      chart: {
        type: 'bar',
        title: 'Grams of pasta and cheese to buy',
        categories: ['Dry pasta', 'Cheese'],
        series: [{ name: 'Grams', values: [pasta, cheese] }],
        format: { format: 'number', suffix: 'g' },
      },
      steps: [
        `Pasta = ${fmt(s!)} × ${fmt(p!)} g = ${fmt(pasta)} g`,
        `Cheese = ${fmt(s!)} × ${fmt(c!)} g = ${fmt(cheese)} g`,
        `Milk = ${fmt(s!)} × ${fmt(m!)} ml = ${fmt(milk)} ml`,
        `Pans = ${fmt(s!)} ÷ ${fmt(pp!)}, rounded up = ${pans}`,
      ],
    };
  },
  content: {
    formula: ['Item total = servings × amount per serving', 'Pans = servings ÷ servings per pan, rounded up'],
    body: [
      'Baked mac and cheese is simple to scale. Choose a portion of dry pasta, cheese and milk for each serving, and the calculator multiplies it by the number of servings.',
      'The pan count rounds up, so a partly filled last pan still counts. Pasta weight is dry, before it is boiled.',
      'Everything runs in your browser and nothing is stored. See also the holiday sides portions and dry pasta portions calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much dry pasta for 12 servings at 85 g?', a: '12 × 85 = 1,020 g of dry pasta.' },
      { q: 'How much cheese at 60 g a serving?', a: '12 × 60 = 720 g of cheese.' },
      { q: 'How much milk at 120 ml a serving?', a: '12 × 120 = 1,440 ml of milk.' },
      { q: 'How many 9x13 pans for 12 servings?', a: 'At 6 servings per pan, 12 ÷ 6 = 2 pans.' },
    ],
    sources: [],
  },
  related: ['holiday-sides-portions', 'dry-pasta-portions', 'party-food-quantity'],
  examples: [
    // 12*85 = 1020; 12*60 = 720; 12*120 = 1440; 12/6 = 2
    { values: { servings: 12, pastaEach: 85, cheeseEach: 60, milkEach: 120, perPan: 6 }, expect: { pasta: 1020, cheese: 720, milk: 1440, pans: 2 }, tolerance: 1e-6 },
    // 20*100 = 2000; 20*50 = 1000; 20*100 = 2000; ceil(20/8) = 3
    { values: { servings: 20, pastaEach: 100, cheeseEach: 50, milkEach: 100, perPan: 8 }, expect: { pasta: 2000, cheese: 1000, milk: 2000, pans: 3 }, tolerance: 1e-6 },
  ],
});
