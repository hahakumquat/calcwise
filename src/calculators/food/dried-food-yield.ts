import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'dried-food-yield',
  title: 'Dried Food Yield Calculator',
  category: 'food',
  description: 'Estimate how much jerky or dried fruit you get from a fresh weight, using the starting and target moisture, plus the water that has to leave.',
  keywords: ['dried food yield calculator', 'how much jerky from meat', 'dehydrator weight loss', 'dried fruit yield', 'moisture content'],
  updated: '2026-12-04',
  inputs: [
    { id: 'fresh', label: 'Fresh weight', type: 'number', default: 1000, min: 0, step: 50, suffix: 'g', info: 'Weight before drying, in grams.' },
    { id: 'start', label: 'Starting moisture', type: 'number', default: 75, min: 0, max: 99, step: 1, suffix: '%', info: 'Water share of the fresh food (an estimate you choose).' },
    { id: 'target', label: 'Target moisture', type: 'number', default: 20, min: 0, max: 99, step: 1, suffix: '%', info: 'Water share you want when dry.' },
  ],
  outputs: [
    { id: 'dried', label: 'Dried weight', format: 'number', precision: 1, suffix: ' g', primary: true, info: 'Solids ÷ (1 − target moisture).' },
    { id: 'removed', label: 'Water removed', format: 'number', precision: 1, suffix: ' g', info: 'Fresh weight minus dried weight.' },
    { id: 'pct', label: 'Dried as share of fresh', format: 'percent', precision: 2, info: 'Dried ÷ fresh.' },
  ],
  compute: (v) => {
    const f = num(v.fresh), s = num(v.start), t = num(v.target);
    if ([f, s, t].some((x) => x === null)) return { dried: null };
    if ((f as number) <= 0 || (s as number) < 0 || (s as number) >= 100 || (t as number) < 0 || (t as number) >= 100) return { dried: null, error: 'Weight must be above zero and moisture between 0 and 99%.' };
    if ((t as number) > (s as number)) return { dried: null, error: 'Target moisture must not be higher than starting moisture.' };
    const solids = (f as number) * (1 - (s as number) / 100);
    const dried = solids / (1 - (t as number) / 100);
    const removed = (f as number) - dried;
    return {
      dried,
      removed,
      pct: dried / (f as number),
      tone: 'ok',
      badge: `${fmt(dried / (f as number) * 100, 1)}% of fresh`,
      note: `${fmt(f as number, 0)} g fresh becomes about ${fmt(dried)} g dried, after ${fmt(removed)} g of water leaves. This is an estimate: it does not tell you the food is dry enough to store safely.`,
      chart: {
        type: 'bar' as const,
        title: 'Weight in grams',
        categories: ['Fresh', 'Dried', 'Water removed'],
        series: [{ name: 'Grams', values: [f as number, dried, removed] }],
        format: { format: 'number' as const, precision: 0 },
        highlight: 1,
      },
      steps: [
        `Solids = ${fmt(f as number, 0)} × (1 − ${fmt(s as number, 0)}%) = ${fmt(solids)} g`,
        `Dried = ${fmt(solids)} ÷ (1 − ${fmt(t as number, 0)}%) = ${fmt(dried)} g`,
        `Water removed = ${fmt(f as number, 0)} − ${fmt(dried)} = ${fmt(removed)} g`,
      ],
    };
  },
  content: {
    formula: [
      'Solids = fresh weight × (1 − starting moisture)',
      'Dried weight = solids ÷ (1 − target moisture)',
      'Water removed = fresh weight − dried weight',
    ],
    body: [
      'Drying removes water and leaves the solids behind, so the solid weight stays the same while the total shrinks. That is why a kilogram of fresh food gives only a few hundred grams dried.',
      'Moisture percentages vary by cut and fruit, so both are inputs. Enter grams; to convert, 1 oz is about 28.35 g, and 2 lb is about 907 g.',
      'The result does not say whether food is dry enough to store safely. Follow a trusted food-safety guide for that. Everything runs in your browser.',
    ],
    faq: [
      { q: 'How much dried food from 1,000 g at 75% moisture dried to 20%?', a: 'Solids are 250 g, so dried weight is 312.5 g, 31.25% of fresh, with 687.5 g of water removed.' },
      { q: 'How do I use ounces?', a: 'Multiply ounces by 28.35 to get grams, then type the grams in.' },
      { q: 'Where do I find the starting moisture?', a: 'Check a food composition table for your meat or fruit, or use a rough estimate and treat the answer as approximate.' },
      { q: 'Does this tell me when it is dry enough?', a: 'No. It estimates weight only. Use a food-safety guide for safe dryness.' },
    ],
  },
  related: ['cooked-meat-yield', 'dry-brine-salt', 'dry-pasta-portions', 'burger-meat-needed'],
  examples: [
    // solids 250; dried 250/0.8=312.5; removed 687.5; pct 0.3125
    { values: { fresh: 1000, start: 75, target: 20 }, expect: { dried: 312.5, removed: 687.5, pct: 0.3125 }, tolerance: 1e-6 },
  ],
});
