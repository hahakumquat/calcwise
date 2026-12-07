import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const G_PER_KG = 1000;
const G_PER_OZ = 28.349523125;

export default defineCalculator({
  slug: 'dry-brine-salt',
  title: 'Dry Brine Salt Calculator',
  category: 'food',
  description: 'Work out how much salt to rub on meat for a dry brine from its weight and your recipe salt percent, in grams, ounces and optional teaspoons.',
  metaDescription: 'How much salt for a dry brine? Enter meat weight and salt percent to get grams, ounces and teaspoons for turkey, roast or steak. Free dry brine calculator.',
  updated: '2026-11-28',
  keywords: ['dry brine salt calculator', 'how much salt for dry brine', 'dry brine turkey salt per pound', 'dry brine percentage', 'salt by weight of meat', 'dry brine prime rib'],
  inputs: [
    { id: 'meat', label: 'Meat weight', type: 'number', unit: 'mass', units: ['lb', 'kg'], defaultUnit: 'lb', default: 12, min: 0, info: 'The weight of the meat before brining. For a turkey, use the weight on the label.' },
    { id: 'pct', label: 'Salt (% of meat weight)', type: 'number', default: 1, min: 0.1, max: 5, step: 0.1, suffix: '%', help: 'An editable assumption. Recipes differ, so follow yours.', info: 'Salt weight as a percent of the meat weight. Recipes use different amounts, so use the figure from the recipe you are following.' },
    { id: 'gtsp', label: 'Grams per teaspoon of your salt (optional)', type: 'number', optional: true, min: 0, step: 0.1, placeholder: 'e.g. 6', help: 'Leave blank to skip teaspoons.', info: 'Fine and flaky salt weigh very different amounts per teaspoon, so weigh a teaspoon of yours or check the box. Leave blank if you will weigh the salt.' },
  ],
  outputs: [
    { id: 'grams', label: 'Salt (grams)', format: 'number', precision: 1, primary: true, suffix: 'g', info: 'Meat weight in grams times the salt percent.' },
    { id: 'ounces', label: 'Salt (ounces)', format: 'number', precision: 2, suffix: 'oz', info: 'The same salt weight in ounces.' },
    { id: 'tsp', label: 'Salt (teaspoons of your salt)', format: 'number', precision: 2, suffix: 'tsp', info: 'Grams divided by the grams per teaspoon you entered. Shown only when you enter that figure.' },
    { id: 'meatG', label: 'Meat weight (grams)', format: 'number', precision: 0, suffix: 'g', info: 'Your meat weight converted to grams.' },
  ],
  compute: (v) => {
    const kg = num(v.meat);
    const p = num(v.pct);
    const t = num(v.gtsp);
    if (kg === null || p === null) return { grams: null };
    if (kg <= 0) return { grams: null, error: 'Meat weight must be above zero.' };
    if (p < 0.1 || p > 5) return { grams: null, error: 'Salt percent must be between 0.1 and 5.' };
    if (t !== null && t <= 0) return { grams: null, error: 'Grams per teaspoon must be above zero, or leave it blank.' };
    const meatG = kg * G_PER_KG;
    const grams = (meatG * p) / 100;
    const ounces = grams / G_PER_OZ;
    const tsp = t === null ? null : grams / t;
    return {
      grams, ounces, tsp, meatG,
      chart: {
        type: 'bar',
        title: 'Salt at different percents of your meat weight (g)',
        categories: ['0.5%', '1%', '1.5%', '2%'],
        series: [{ name: 'Salt (g)', values: [0.5, 1, 1.5, 2].map((x) => Math.round(((meatG * x) / 100) * 10) / 10) }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Meat = ${meatG.toFixed(1)} g`,
        `Salt = ${meatG.toFixed(1)} g × ${p}% = ${grams.toFixed(2)} g = ${ounces.toFixed(2)} oz`,
        tsp === null ? 'Enter grams per teaspoon to see teaspoons.' : `Teaspoons = ${grams.toFixed(2)} ÷ ${t} g = ${tsp.toFixed(2)} tsp`,
      ],
    };
  },
  content: {
    formula: ['Meat (g) = pounds × 453.592, or kilograms × 1,000', 'Salt (g) = meat (g) × percent ÷ 100', 'Ounces = grams ÷ 28.3495', 'Teaspoons = grams ÷ grams per teaspoon (only if you enter it)'],
    body: [
      'A dry brine is salt rubbed straight onto meat, with no water. Cooks often size it as a percent of the meat weight, because weight scales cleanly from a small roast to a whole turkey. This calculator turns your meat weight and salt percent into grams, ounces and, if you tell it how much your salt weighs, teaspoons.',
      'For a 12 lb turkey, the meat weighs 5,443.1 g. At 1 percent that is 54.43 g of salt, or 1.92 oz. If your salt weighs 6 g a teaspoon, that is 9.07 teaspoons. A 3 lb roast at 1.5 percent needs 20.41 g, or 0.72 oz.',
      'The percent is an assumption you can edit, and recipes differ, so follow yours. Fine and flaky salt weigh very different amounts per teaspoon, which is why weighing is more reliable. This is arithmetic for your own recipe. Fridge time and food safety come from your recipe and USDA guidance. For salt in water, use the brine calculator.',
    ],
    faq: [
      { q: 'How much salt for a 12 lb turkey dry brine?', a: 'At 1 percent of meat weight, 54.43 g (1.92 oz). Use the percent from your own recipe if it differs.' },
      { q: 'How much salt for a 3 lb roast at 1.5 percent?', a: '3 lb is 1,360.8 g, and 1.5 percent of that is 20.41 g, or 0.72 oz.' },
      { q: 'Why is the teaspoon figure optional?', a: 'Fine and flaky salt weigh very different amounts per teaspoon, so there is no single right number. Enter the grams per teaspoon of your own salt, or weigh the salt instead.' },
      { q: 'Is 1 percent the correct amount?', a: 'It is only an editable starting assumption. Recipes differ, so follow the amount in the one you trust.' },
      { q: 'How long should I dry brine, and is it safe?', a: 'This calculator does not say. Time in the fridge and food safety come from your recipe and USDA guidance.' },
    ],
    sources: [{ label: 'USDA Food Safety and Inspection Service: safe food handling', url: 'https://www.fsis.usda.gov/food-safety' }],
  },
  related: ['brine-calculator', 'turkey-cooking-time', 'turkey-size', 'sodium-to-salt'],
  examples: [
    { values: { meat: 12 * 0.45359237, pct: 1, gtsp: 6 }, expect: { meatG: 5443.10844, grams: 54.4310844, ounces: 54.4310844 / 28.349523125, tsp: 54.4310844 / 6 }, tolerance: 1e-6 },
    { values: { meat: 3 * 0.45359237, pct: 1.5, gtsp: null }, expect: { grams: 20.41168, ounces: 0.72 }, tolerance: 5e-3 },
  ],
});
