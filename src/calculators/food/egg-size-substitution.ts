import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// Approximate weight of one whole egg WITHOUT the shell, in grams, by US size class.
// The USDA sets size classes by minimum weight per dozen in the shell (small 18 oz, medium 21 oz,
// large 24 oz, extra large 27 oz, jumbo 30 oz). Widely quoted shell-free averages are roughly the
// values below. They are approximate: real eggs vary, and brands differ.
const SIZES: Record<string, { label: string; g: number }> = {
  small: { label: 'Small', g: 38 },
  medium: { label: 'Medium', g: 44 },
  large: { label: 'Large', g: 50 },
  xl: { label: 'Extra large', g: 56 },
  jumbo: { label: 'Jumbo', g: 63 },
};
const TBSP_G = 15; // about 15 g of beaten egg per tablespoon (approximate)
const options = Object.entries(SIZES).map(([value, s]) => ({ value, label: `${s.label} (about ${s.g} g)` }));

const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;

export default defineCalculator({
  slug: 'egg-size-substitution',
  title: 'Egg Size Substitution Calculator',
  category: 'food',
  description: 'Recipe says large eggs but you have medium or jumbo? Swap egg sizes by weight and see whole eggs plus the leftover grams of a beaten egg to add.',
  keywords: ['egg size substitution', 'large egg to medium egg', 'recipe calls for large eggs I have medium', 'jumbo egg to large egg', 'egg size conversion', 'how many medium eggs equal large'],
  updated: '2026-11-29',
  inputs: [
    { id: 'eggs', label: 'Eggs the recipe calls for', type: 'number', default: 3, min: 1, step: 1, info: 'How many eggs the recipe lists.' },
    { id: 'from', label: 'Size called for', type: 'select', default: 'large', options, info: 'The egg size the recipe was written for. Most US recipes assume large.' },
    { id: 'to', label: 'Size you have', type: 'select', default: 'medium', options, info: 'The egg size in your carton.' },
  ],
  outputs: [
    { id: 'onHand', label: 'Eggs of your size needed', format: 'number', precision: 2, primary: true, info: 'Total egg weight the recipe needs divided by the weight of one egg of your size.' },
    { id: 'whole', label: 'Whole eggs', format: 'integer', info: 'Whole eggs to crack in.' },
    { id: 'remainderG', label: 'Plus beaten egg', format: 'number', precision: 0, suffix: 'g', info: 'Grams of one more beaten egg to add to reach the target weight. Zero means no extra.' },
    { id: 'remainderTbsp', label: 'That is about', format: 'number', precision: 1, suffix: 'tbsp', info: 'The leftover grams as tablespoons of beaten egg, at about 15 g per tablespoon (approximate).' },
    { id: 'neededG', label: 'Total egg weight needed', format: 'number', precision: 0, suffix: 'g', info: 'Eggs called for × grams per egg of the size called for.' },
  ],
  compute: (v) => {
    const eggs = num(v.eggs);
    const from = SIZES[String(v.from ?? 'large')];
    const to = SIZES[String(v.to ?? 'medium')];
    if (eggs === null) return { onHand: null };
    if (eggs <= 0) return { onHand: null, error: 'Enter at least 1 egg.' };
    if (!from || !to) return { onHand: null };

    const neededG = eggs * from.g;
    const onHand = neededG / to.g;
    const whole = Math.floor(onHand + 1e-9);
    const remainderG = Math.max(0, neededG - whole * to.g);
    const same = from.g === to.g;
    return {
      onHand,
      whole,
      remainderG,
      remainderTbsp: remainderG / TBSP_G,
      neededG,
      tone: 'good',
      badge: same ? 'Same size, no change' : remainderG > 0.5 ? `${whole} eggs + ${Math.round(remainderG)} g` : `${whole} eggs`,
      chart: {
        type: 'bar',
        title: 'Approximate egg weight without shell (g)',
        categories: Object.values(SIZES).map((s) => s.label),
        series: [{ name: 'Grams', values: Object.values(SIZES).map((s) => s.g) }],
        format: { format: 'integer', suffix: 'g' },
        highlight: Object.keys(SIZES).indexOf(String(v.to ?? 'medium')),
      },
      steps: [
        `Weight needed = ${eggs} × ${from.g} g (${from.label.toLowerCase()}) = ${neededG} g`,
        `Eggs of your size = ${neededG} ÷ ${to.g} g (${to.label.toLowerCase()}) = ${r2(onHand)}`,
        `Whole eggs = ${whole}; remainder = ${neededG} − ${whole} × ${to.g} = ${r1(remainderG)} g`,
      ],
      note: 'Egg weights are approximate averages without the shell, so the swap is close rather than exact. Beat the extra egg and add it by weight or by the tablespoon.',
    };
  },
  content: {
    formula: [
      'Weight needed = eggs called for × grams per egg (size called for)',
      'Eggs on hand = weight needed ÷ grams per egg (your size)',
      'Remainder = weight needed − whole eggs × grams per egg (your size)',
    ],
    body: [
      'Recipes assume a certain egg size, usually large. If your carton holds medium or jumbo eggs, swapping one for one changes how much egg goes into the batter. This calculator swaps by weight, which is how bakers do it.',
      'The weights used are approximate averages for one whole egg without the shell: small 38 g, medium 44 g, large 50 g, extra large 56 g and jumbo 63 g. The USDA sets size classes by minimum weight per dozen in the shell, so actual eggs vary a little and the figures here are approximate.',
      'Enter the number of eggs, the size called for and the size you have. The result is the equivalent number of your eggs, shown as whole eggs plus the remainder in grams and tablespoons of a beaten egg.',
    ],
    faq: [
      { q: 'How many medium eggs equal 3 large eggs?', a: '3 large eggs are about 150 g. A medium egg is about 44 g, so that is 3.41 medium eggs: use 3 eggs plus 18 g (about 1 tablespoon) of a beaten fourth. Weights are approximate.' },
      { q: 'How many jumbo eggs equal 2 large eggs?', a: '2 large eggs are about 100 g. A jumbo egg is about 63 g, so you need about 1.59 jumbo eggs: 1 egg plus 37 g of a beaten second.' },
      { q: 'Do egg size differences matter in baking?', a: 'For cakes and custards they can, because egg is part of the structure and moisture. For a hearty cookie or muffin a small difference is usually fine.' },
      { q: 'How accurate are the egg weights?', a: 'They are approximate averages for a whole egg without the shell. Individual eggs vary, so treat the result as a close guide.' },
    ],
  },
  related: ['recipe-scaler', 'cooking-converter', 'baking-pan-converter'],
  examples: [
    // 3 x 50 = 150 g; 150 / 44 = 3.40909; whole 3; remainder 150 - 132 = 18 g; 18 / 15 = 1.2 tbsp.
    { values: { eggs: 3, from: 'large', to: 'medium' }, expect: { onHand: 3.409090909, whole: 3, remainderG: 18, remainderTbsp: 1.2, neededG: 150 }, tolerance: 1e-6 },
    // 2 x 50 = 100 g; 100 / 63 = 1.587302; whole 1; remainder 37 g.
    { values: { eggs: 2, from: 'large', to: 'jumbo' }, expect: { onHand: 1.587301587, whole: 1, remainderG: 37 }, tolerance: 1e-6 },
    // Same size: 4 x 50 / 50 = 4 whole, no remainder.
    { values: { eggs: 4, from: 'large', to: 'large' }, expect: { onHand: 4, whole: 4, remainderG: 0 } },
  ],
});
