import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'homemade-bread-cost',
  title: 'Homemade Bread Cost Calculator',
  category: 'food',
  description: 'Compare baking bread at home with buying it. Enter flour, other ingredients, oven energy and the store price to see the cost per loaf and the yearly savings.',
  keywords: ['homemade bread cost', 'is it cheaper to make bread', 'cost to bake a loaf of bread', 'homemade vs store bought bread', 'bread baking savings'],
  updated: '2026-12-01',
  inputs: [
    { id: 'bagPrice', label: 'Flour bag price', type: 'number', prefix: '$', default: 4.5, min: 0, step: 0.25, info: 'What one bag of flour costs.' },
    { id: 'bagLb', label: 'Flour bag size', type: 'number', suffix: 'lb', default: 5, min: 0.1, step: 0.5, info: 'Pounds of flour in the bag.' },
    { id: 'flourLb', label: 'Flour per loaf', type: 'number', suffix: 'lb', default: 1.1, min: 0, step: 0.05, info: 'Pounds of flour in one loaf. 1.1 lb is about 500 g.' },
    { id: 'other', label: 'Yeast, salt and extras per loaf', type: 'number', prefix: '$', default: 0.4, min: 0, step: 0.05, info: 'Everything except flour, per loaf.' },
    { id: 'energy', label: 'Oven energy per loaf', type: 'number', prefix: '$', default: 0.25, min: 0, step: 0.05, info: 'Your estimate of the electricity or gas for one bake.' },
    { id: 'store', label: 'Store loaf price', type: 'number', prefix: '$', default: 4.5, min: 0, step: 0.25, info: 'What a comparable loaf costs to buy.' },
    { id: 'perWeek', label: 'Loaves per week', type: 'number', default: 2, min: 0, step: 1, info: 'How many loaves your household goes through.' },
  ],
  outputs: [
    { id: 'home', label: 'Homemade cost per loaf', format: 'currency', primary: true, info: 'Flour + other ingredients + energy.' },
    { id: 'saved', label: 'Saved per loaf', format: 'currency', info: 'Store price − homemade cost. Negative means store-bought is cheaper.' },
    { id: 'yearly', label: 'Saved per year', format: 'currency', info: 'Saved per loaf × loaves per week × 52.' },
    { id: 'pct', label: 'Cheaper by', format: 'percent', precision: 1, info: 'Saved per loaf ÷ store price.' },
  ],
  compute: (v) => {
    const bp = num(v.bagPrice), bl = num(v.bagLb), fl = num(v.flourLb), o = num(v.other), e = num(v.energy), s = num(v.store), w = num(v.perWeek);
    if ([bp, bl, fl, o, e, s, w].some((x) => x === null)) return { home: null };
    if (bp! < 0 || bl! <= 0 || fl! < 0 || o! < 0 || e! < 0 || s! <= 0 || w! < 0) return { home: null, error: 'Enter a bag size and store price above 0 and other values of 0 or more.' };
    const flourCost = (bp! / bl!) * fl!;
    const home = flourCost + o! + e!;
    const saved = s! - home;
    const yearly = saved * w! * 52;
    const pct = saved / s!;
    return {
      home, saved, yearly, pct,
      tone: saved >= 0 ? 'good' : 'warn',
      badge: saved >= 0 ? `Save ${money(saved)} a loaf` : `Store is ${money(-saved)} cheaper`,
      note: `Baking costs ${money(home)} a loaf against ${money(s!)} in the store, ${saved >= 0 ? 'saving' : 'costing'} ${money(Math.abs(yearly))} a year at ${fmt(w!, 1)} loaves a week. Your time is not counted.`,
      chart: {
        type: 'bar' as const,
        title: 'Cost per loaf',
        categories: ['Homemade', 'Store'],
        series: [{ name: 'Cost per loaf', values: [home, s!] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Flour: ${money(bp!)} ÷ ${fmt(bl!)} lb × ${fmt(fl!)} lb = ${money(flourCost)}`,
        `Homemade: ${money(flourCost)} + ${money(o!)} + ${money(e!)} = ${money(home)}`,
        `Saved: ${money(s!)} − ${money(home)} = ${money(saved)} a loaf`,
        `Year: ${money(saved)} × ${fmt(w!, 1)} × 52 = ${money(yearly)}`,
      ],
    };
  },
  content: {
    formula: [
      'Flour per loaf = bag price ÷ bag size × flour per loaf',
      'Homemade cost = flour + other ingredients + oven energy',
      'Saved per year = (store price − homemade cost) × loaves per week × 52',
    ],
    body: [
      'Enter what your flour costs, how much goes into a loaf, a small amount for yeast, salt and other ingredients, and a rough oven energy cost. Compare the total with the store price to see whether baking saves money.',
      'The calculator counts ingredients and energy only, not your time or equipment. Prices are your inputs, so use what you actually pay. Everything runs in your browser and nothing is stored.',
      'See also the recipe cost and sandwich bread loaves calculators.',
    ],
    faq: [
      { q: 'How much does a homemade loaf cost?', a: 'With the defaults, flour is $4.50 ÷ 5 lb × 1.1 lb = $0.99. Adding $0.40 of extras and $0.25 of energy gives $1.64 a loaf.' },
      { q: 'How much do I save against a $4.50 store loaf?', a: '$4.50 − $1.64 = $2.86 a loaf, which is 63.6% cheaper.' },
      { q: 'What does that add up to in a year?', a: 'At 2 loaves a week, $2.86 × 2 × 52 = $297.44 a year.' },
      { q: 'Is my time included?', a: 'No. Only ingredients and energy are counted.' },
    ],
    sources: [],
  },
  related: ['recipe-cost', 'sandwich-bread-loaves', 'bakers-percentage'],
  examples: [
    // flour 4.5/5*1.1 = 0.99; home 0.99+0.4+0.25 = 1.64; saved 2.86; yearly 2.86*2*52 = 297.44; pct 2.86/4.5 = 63.5556
    { values: { bagPrice: 4.5, bagLb: 5, flourLb: 1.1, other: 0.4, energy: 0.25, store: 4.5, perWeek: 2 }, expect: { home: 1.64, saved: 2.86, yearly: 297.44, pct: 0.6355555555555555 }, tolerance: 1e-9 },
    // flour 10/10*1 = 1; home 1+0.5+0.5 = 2; saved 3-2 = 1; yearly 1*1*52 = 52; pct 0.3333
    { values: { bagPrice: 10, bagLb: 10, flourLb: 1, other: 0.5, energy: 0.5, store: 3, perWeek: 1 }, expect: { home: 2, saved: 1, yearly: 52, pct: 1 / 3 }, tolerance: 1e-9 },
  ],
});
