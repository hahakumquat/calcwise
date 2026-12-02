import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'smoothie-vs-cafe-savings',
  title: 'Smoothie: Homemade vs Cafe Cost',
  category: 'food',
  description: 'Compare the cost of a homemade smoothie with the cafe price from fruit, base and add-in costs, then see weekly and yearly savings for your smoothie habit.',
  keywords: ['homemade smoothie cost', 'smoothie vs smoothie shop', 'how much does a smoothie cost to make', 'smoothie savings calculator', 'make smoothies at home'],
  updated: '2026-12-02',
  inputs: [
    { id: 'fruit', label: 'Fruit cost per smoothie', type: 'number', default: 1.2, min: 0, step: 0.1, prefix: '$', info: 'Fresh or frozen fruit in one serving.' },
    { id: 'base', label: 'Milk, juice or yogurt per smoothie', type: 'number', default: 0.6, min: 0, step: 0.05, prefix: '$', info: 'The liquid or creamy base for one serving.' },
    { id: 'extras', label: 'Protein, greens or other add-ins', type: 'number', default: 0.45, min: 0, step: 0.05, prefix: '$', info: 'Anything extra you blend in, per serving.' },
    { id: 'cafePrice', label: 'Cafe price per smoothie', type: 'number', default: 7.5, min: 0, step: 0.25, prefix: '$', info: 'What the shop charges for a similar size.' },
    { id: 'perWeek', label: 'Smoothies per week', type: 'number', default: 3, min: 0, step: 1, info: 'How many you would have in a normal week.' },
  ],
  outputs: [
    { id: 'homeCost', label: 'Homemade cost each', format: 'currency', info: 'Fruit + base + add-ins.' },
    { id: 'yearSaving', label: 'Saved per year', format: 'currency', primary: true, info: '(Cafe price − homemade cost) × smoothies per week × 52.' },
    { id: 'weekSaving', label: 'Saved per week', format: 'currency', info: '(Cafe price − homemade cost) × smoothies per week.' },
    { id: 'homeYear', label: 'Homemade cost per year', format: 'currency', info: 'Homemade cost × smoothies per week × 52.' },
    { id: 'cafeYear', label: 'Cafe cost per year', format: 'currency', info: 'Cafe price × smoothies per week × 52.' },
  ],
  compute: (v) => {
    const f = num(v.fruit), b = num(v.base), x = num(v.extras), c = num(v.cafePrice), w = num(v.perWeek);
    if (f === null || b === null || x === null || c === null || w === null) return { yearSaving: null, note: 'Fill in every field.' };
    if (f < 0 || b < 0 || x < 0 || c < 0 || w < 0) return { yearSaving: null, error: 'Values cannot be negative.' };
    const homeCost = f + b + x;
    const each = c - homeCost;
    const weekSaving = each * w;
    const yearSaving = weekSaving * 52;
    const homeYear = homeCost * w * 52;
    const cafeYear = c * w * 52;
    return {
      homeCost, yearSaving, weekSaving, homeYear, cafeYear,
      tone: yearSaving > 0 ? 'good' : 'warn',
      badge: yearSaving > 0 ? `${money(each)} saved per smoothie` : 'No saving at these prices',
      note: `Each smoothie costs ${money(homeCost)} to make against ${money(c)} at the cafe, a gap of ${money(each)}. At ${w} a week that is ${money(weekSaving)} a week and ${money(yearSaving)} a year.`,
      chart: { type: 'bar', title: 'Cost per year', categories: ['Homemade', 'Cafe'], series: [{ name: 'Cost per year', values: [+homeYear.toFixed(2), +cafeYear.toFixed(2)] }], format: { format: 'currency' }, highlight: 0 },
      steps: [
        `Homemade = ${money(f)} + ${money(b)} + ${money(x)} = ${money(homeCost)}`,
        `Saving each = ${money(c)} − ${money(homeCost)} = ${money(each)}`,
        `Per year = ${money(each)} × ${w} × 52 = ${money(yearSaving)}`,
      ],
    };
  },
  content: {
    formula: ['Homemade cost = fruit + base + add-ins', 'Saving per smoothie = cafe price − homemade cost', 'Saving per year = saving per smoothie × smoothies per week × 52'],
    body: [
      'A cafe smoothie can cost three times what the ingredients do. Enter what goes into one at home and what the shop charges, and the calculator shows the gap per smoothie, per week and per year.',
      'With $1.20 of fruit, $0.60 of base and $0.45 of add-ins, a homemade smoothie costs $2.25. Against a $7.50 cafe price you keep $5.25 each, which is $15.75 a week at three a week, or $819.00 a year.',
      'Cost per serving is an estimate, so weigh a typical batch of ingredients. The figures leave out the blender and your time. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much does a homemade smoothie cost?', a: 'With $1.20 of fruit, $0.60 of base and $0.45 of add-ins, one smoothie costs $2.25 to make.' },
      { q: 'How much do I save making three smoothies a week at home?', a: 'Against a $7.50 cafe price you save $5.25 each, which is $15.75 a week and $819.00 a year.' },
      { q: 'How is the yearly figure calculated?', a: 'Saving per smoothie times smoothies per week times 52 weeks: 5.25 × 3 × 52 = $819.00.' },
    ],
    sources: [],
  },
  related: ['coffee-cost-per-cup', 'sugary-drink-swap'],
  examples: [
    // home 1.2+0.6+0.45 = 2.25; each 5.25; week 15.75; year 819; homeYear 3*2.25*52 = 351; cafeYear 3*7.5*52 = 1170
    { values: { fruit: 1.2, base: 0.6, extras: 0.45, cafePrice: 7.5, perWeek: 3 }, expect: { homeCost: 2.25, yearSaving: 819, weekSaving: 15.75, homeYear: 351, cafeYear: 1170 }, tolerance: 1e-9 },
    // home 3; each 3; 3*2 = 6 a week; *52 = 312
    { values: { fruit: 2, base: 1, extras: 0, cafePrice: 6, perWeek: 2 }, expect: { homeCost: 3, yearSaving: 312, weekSaving: 6 }, tolerance: 1e-9 },
  ],
});
