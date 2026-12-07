import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const WEEKS = 52;

export default defineCalculator({
  slug: 'dishwasher-detergent-cost-per-load',
  title: 'Dishwasher Detergent Cost Per Load Calculator',
  category: 'everyday',
  description: 'Compare two dishwasher detergents by cost per load and per year. Enter each pack price and how many loads it gives to see which one is cheaper.',
  keywords: ['dishwasher detergent cost per load', 'dishwasher pods cost per load', 'dishwasher pods vs powder', 'cheapest dishwasher detergent', 'cost per dishwasher load'],
  updated: '2026-12-01',
  inputs: [
    { id: 'priceA', label: 'Detergent A pack price', type: 'number', prefix: '$', default: 12.99, min: 0, step: 0.01, info: 'What the box, tub or bottle costs, including any sale price or coupon.' },
    { id: 'loadsA', label: 'Detergent A loads per pack', type: 'number', default: 60, min: 1, step: 1, info: 'Pods or doses in the pack. For powder or gel, use the loads the label claims, or fewer if you use extra.' },
    { id: 'priceB', label: 'Detergent B pack price', type: 'number', prefix: '$', default: 9.49, min: 0, step: 0.01, info: 'The second product you are weighing up.' },
    { id: 'loadsB', label: 'Detergent B loads per pack', type: 'number', default: 45, min: 1, step: 1, info: 'Pods or doses in the second pack.' },
    { id: 'perWeek', label: 'Loads per week', type: 'number', default: 4, min: 0, step: 1, info: 'How many times you run the dishwasher in a normal week.' },
  ],
  outputs: [
    { id: 'perA', label: 'Detergent A cost per load', format: 'currency', precision: 3, primary: true, info: 'Pack price ÷ loads per pack.' },
    { id: 'perB', label: 'Detergent B cost per load', format: 'currency', precision: 3, info: 'Pack price ÷ loads per pack.' },
    { id: 'yearA', label: 'Detergent A per year', format: 'currency', info: 'Cost per load × loads per week × 52.' },
    { id: 'yearB', label: 'Detergent B per year', format: 'currency', info: 'Cost per load × loads per week × 52.' },
    { id: 'saving', label: 'Yearly difference', format: 'currency', info: 'The gap between the two yearly costs. The cheaper product is named in the note.' },
  ],
  compute: (v) => {
    const pa = num(v.priceA), la = num(v.loadsA), pb = num(v.priceB), lb = num(v.loadsB), w = num(v.perWeek);
    if ([pa, la, pb, lb, w].some((x) => x === null)) return { perA: null };
    if (pa! < 0 || pb! < 0 || la! < 1 || lb! < 1 || w! < 0) return { perA: null, error: 'Enter prices of 0 or more, at least 1 load per pack and 0 or more loads per week.' };
    const perA = pa! / la!, perB = pb! / lb!;
    const loads = w! * WEEKS;
    const yearA = perA * loads, yearB = perB * loads;
    const saving = Math.abs(yearA - yearB);
    const cheaper = Math.abs(perA - perB) < 1e-12 ? null : perA < perB ? 'A' : 'B';
    return {
      perA, perB, yearA, yearB, saving,
      tone: 'ok',
      badge: cheaper ? `Detergent ${cheaper} is cheaper` : 'Same cost per load',
      note: cheaper
        ? `Detergent ${cheaper} costs less per load and saves ${money(saving)} a year at ${fmt(w!, 1)} loads a week (${fmt(loads, 0)} loads). Rinse aid, salt and how well each cleans are not counted.`
        : 'Both cost the same per load. Rinse aid, salt and how well each cleans are not counted.',
      chart: {
        type: 'bar' as const,
        title: 'Cost per year',
        categories: ['Detergent A', 'Detergent B'],
        series: [{ name: 'Per year', values: [yearA, yearB] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `A: ${money(pa!)} ÷ ${fmt(la!, 0)} loads = ${money(perA, 4)} per load`,
        `B: ${money(pb!)} ÷ ${fmt(lb!, 0)} loads = ${money(perB, 4)} per load`,
        `Loads per year: ${fmt(w!, 1)} × 52 = ${fmt(loads, 0)}`,
        `A per year: ${money(perA, 4)} × ${fmt(loads, 0)} = ${money(yearA)}; B per year: ${money(perB, 4)} × ${fmt(loads, 0)} = ${money(yearB)}`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per load = pack price ÷ loads per pack',
      'Cost per year = cost per load × loads per week × 52',
      'Yearly difference = |cost A per year − cost B per year|',
    ],
    body: [
      'The shelf price of a dishwasher detergent tells you little, because packs hold different numbers of loads. Dividing the price by the loads in the pack gives a cost per load you can compare fairly.',
      'Enter the loads the pack actually gives you. If you add an extra squirt of gel or use two pods for a heavily soiled load, count the loads you really get, not the number on the label.',
      'This covers detergent only. Rinse aid, dishwasher salt and the water and power per load are separate costs; see the dishwasher vs hand washing calculator for those.',
    ],
    faq: [
      { q: 'How much does detergent cost per load?', a: 'A $12.99 pack of 60 pods costs 12.99 ÷ 60 = $0.2165 a load. A $9.49 pack of 45 pods costs 9.49 ÷ 45 = $0.2109 a load.' },
      { q: 'How much is that per year?', a: 'At 4 loads a week that is 208 loads a year: about $45.03 for the first pack and $43.86 for the second, a difference of $1.17.' },
      { q: 'Are pods cheaper than powder?', a: 'It depends on the brands and sizes. Enter each product with its own price and loads and compare the cost per load.' },
      { q: 'Does this include rinse aid or salt?', a: 'No. It counts the detergent only.' },
    ],
    sources: [
      { label: 'ENERGY STAR: Dishwashers', url: 'https://www.energystar.gov/products/dishwashers' },
    ],
  },
  related: ['dishwasher-vs-hand-wash', 'laundry-cost', 'unit-price', 'printer-ink-cost-per-page'],
  examples: [
    // A 12.99/60=0.2165; B 9.49/45=0.210888...; loads 4*52=208; yearA 45.032; yearB 43.864889; diff 1.167111
    { values: { priceA: 12.99, loadsA: 60, priceB: 9.49, loadsB: 45, perWeek: 4 }, expect: { perA: 0.2165, perB: 0.21088888888888888, yearA: 45.032, yearB: 43.864888888888885, saving: 1.1671111111111077 }, tolerance: 1e-9 },
    // 20/100=0.2 each; 7*52=364; 72.8 each; diff 0
    { values: { priceA: 20, loadsA: 100, priceB: 10, loadsB: 50, perWeek: 7 }, expect: { perA: 0.2, perB: 0.2, yearA: 72.8, yearB: 72.8, saving: 0 }, tolerance: 1e-9 },
  ],
});
