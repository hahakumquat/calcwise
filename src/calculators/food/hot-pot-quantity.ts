import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'hot-pot-quantity',
  title: 'Hot Pot Quantity Calculator',
  category: 'food',
  description: 'Plan hot pot for a group: enter guests and your portion sizes to get grams of protein, vegetables and noodles plus the litres of broth to simmer.',
  keywords: ['hot pot calculator', 'how much food for hot pot per person', 'hot pot for a group', 'hot pot broth amount', 'shabu shabu quantity'],
  updated: '2026-12-02',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 6, min: 1, max: 500, step: 1, info: 'How many people are eating.' },
    { id: 'proteinEach', label: 'Protein per guest', type: 'number', suffix: 'g', default: 150, min: 0, max: 5000, step: 10, info: 'Sliced meat, seafood, tofu and similar. Your own portion.' },
    { id: 'vegEach', label: 'Vegetables per guest', type: 'number', suffix: 'g', default: 200, min: 0, max: 5000, step: 10, info: 'Greens, mushrooms, root vegetables and similar.' },
    { id: 'noodlesEach', label: 'Noodles per guest', type: 'number', suffix: 'g', default: 80, min: 0, max: 5000, step: 10, info: 'Noodles or other starch, as bought.' },
    { id: 'brothEach', label: 'Broth per guest', type: 'number', suffix: 'ml', default: 400, min: 0, max: 5000, step: 50, info: 'Starting broth for each guest.' },
    { id: 'topup', label: 'Broth top-up', type: 'number', suffix: '%', default: 20, min: 0, max: 200, step: 5, info: 'Extra broth to replace what evaporates and is eaten.' },
  ],
  outputs: [
    { id: 'protein', label: 'Protein', format: 'number', precision: 0, suffix: 'g', primary: true, info: 'Guests × protein per guest.' },
    { id: 'veg', label: 'Vegetables', format: 'number', precision: 0, suffix: 'g', info: 'Guests × vegetables per guest.' },
    { id: 'noodles', label: 'Noodles', format: 'number', precision: 0, suffix: 'g', info: 'Guests × noodles per guest.' },
    { id: 'solids', label: 'All solid food', format: 'number', precision: 0, suffix: 'g', info: 'Protein + vegetables + noodles.' },
    { id: 'broth', label: 'Broth', format: 'number', precision: 0, suffix: 'ml', info: 'Guests × broth per guest × (1 + top-up).' },
  ],
  compute: (v) => {
    const g = num(v.guests), p = num(v.proteinEach), ve = num(v.vegEach), nd = num(v.noodlesEach), b = num(v.brothEach), t = num(v.topup);
    if ([g, p, ve, nd, b, t].some((x) => x === null)) return { protein: null };
    if (g! < 1 || g! > 500 || p! < 0 || ve! < 0 || nd! < 0 || b! < 0 || t! < 0) return { protein: null, error: 'Enter 1 to 500 guests and portions or a top-up of 0 or more.' };
    const protein = g! * p!, veg = g! * ve!, noodles = g! * nd!;
    const solids = protein + veg + noodles;
    const broth = g! * b! * (1 + t! / 100);
    return {
      protein, veg, noodles, solids, broth,
      tone: 'good',
      badge: `${fmt(+(broth / 1000).toFixed(2))} L broth`,
      note: 'Portions are your own and not nutrition advice. Add a little extra if your guests are big eaters.',
      chart: {
        type: 'donut',
        title: 'Share of solid food by weight',
        slices: [
          { label: 'Protein', value: protein },
          { label: 'Vegetables', value: veg },
          { label: 'Noodles', value: noodles },
        ].filter((s) => s.value > 0),
        format: { format: 'number', suffix: 'g' },
        centerLabel: 'Solids',
        centerValue: `${fmt(+(solids / 1000).toFixed(2))} kg`,
      },
      steps: [
        `Protein = ${fmt(g!)} × ${fmt(p!)} g = ${fmt(protein)} g`,
        `Vegetables = ${fmt(g!)} × ${fmt(ve!)} g = ${fmt(veg)} g`,
        `Noodles = ${fmt(g!)} × ${fmt(nd!)} g = ${fmt(noodles)} g`,
        `Broth = ${fmt(g!)} × ${fmt(b!)} ml × (1 + ${fmt(t!)}%) = ${fmt(+broth.toFixed(1))} ml`,
      ],
    };
  },
  content: {
    formula: ['Item total = guests × amount per guest', 'Broth = guests × broth per guest × (1 + top-up %)'],
    body: [
      'Hot pot is easy to scale once you pick a portion for each guest. Enter how many people are coming and how much protein, vegetables, noodles and broth each one gets.',
      'Broth boils down and gets eaten as the meal goes on, so a top-up percentage is added to the starting broth. Keep a kettle of extra stock or hot water nearby.',
      'Everything runs in your browser and nothing is stored. See also the fondue portions and party food quantity calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much protein for 6 guests at 150 g each?', a: '6 × 150 = 900 g of protein.' },
      { q: 'How many vegetables and noodles?', a: 'At 200 g and 80 g each for 6 guests, that is 1,200 g of vegetables and 480 g of noodles.' },
      { q: 'How much broth do I need?', a: '6 × 400 ml = 2,400 ml, plus a 20% top-up for evaporation, gives 2,880 ml (2.88 L).' },
      { q: 'Are these portions a recommendation?', a: 'No. Every amount is your own input, so change them to suit your guests.' },
    ],
    sources: [],
  },
  related: ['fondue-portions', 'party-food-quantity', 'stock-pot-servings'],
  examples: [
    // 6*150 = 900; 6*200 = 1200; 6*80 = 480; solids 2580; broth 6*400*1.2 = 2880
    { values: { guests: 6, proteinEach: 150, vegEach: 200, noodlesEach: 80, brothEach: 400, topup: 20 }, expect: { protein: 900, veg: 1200, noodles: 480, solids: 2580, broth: 2880 }, tolerance: 1e-6 },
    // 10*100 = 1000; 10*300 = 3000; 0; solids 4000; broth 10*500*1 = 5000
    { values: { guests: 10, proteinEach: 100, vegEach: 300, noodlesEach: 0, brothEach: 500, topup: 0 }, expect: { protein: 1000, veg: 3000, noodles: 0, solids: 4000, broth: 5000 }, tolerance: 1e-6 },
  ],
});
