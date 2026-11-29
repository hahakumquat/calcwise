import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const usd = (n: number, d = 2) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const k = (n: number, d = 1) => n.toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'calories-per-dollar',
  title: 'Calories Per Dollar Calculator',
  seoTitle: 'Calories Per Dollar Calculator',
  metaDescription: 'Compare two foods by calories per dollar and cost per 1,000 calories. Enter price, servings and calories per serving to see which gives more for less.',
  category: 'food',
  description: 'Compare two foods by calories per dollar and dollars per 1,000 calories, from price, servings per package and calories per serving.',
  updated: '2026-11-29',
  keywords: ['calories per dollar', 'cost per 1000 calories', 'cheapest calories', 'cost per calorie calculator', 'cheap food calories per dollar', 'grocery budget calories'],
  inputs: [
    { id: 'priceA', label: 'Product A price', type: 'number', prefix: '$', default: 4.5, min: 0, step: 0.01, info: 'What you pay for the whole package of product A.' },
    { id: 'servingsA', label: 'Product A servings per package', type: 'number', default: 12, min: 0, step: 1, info: 'Servings per container, from the nutrition label. Decimals are fine.' },
    { id: 'kcalA', label: 'Product A calories per serving', type: 'number', suffix: 'kcal', default: 200, min: 0, step: 5, info: 'Calories in one serving, from the nutrition label.' },
    { id: 'priceB', label: 'Product B price', type: 'number', prefix: '$', default: 3, min: 0, step: 0.01, info: 'What you pay for the whole package of product B.' },
    { id: 'servingsB', label: 'Product B servings per package', type: 'number', default: 8, min: 0, step: 1, info: 'Servings per container, from the nutrition label.' },
    { id: 'kcalB', label: 'Product B calories per serving', type: 'number', suffix: 'kcal', default: 150, min: 0, step: 5, info: 'Calories in one serving, from the nutrition label.' },
  ],
  outputs: [
    { id: 'cheaperBy', label: 'Cheaper per calorie by', format: 'percent', precision: 1, primary: true, info: '(Higher cost per 1,000 kcal − lower cost per 1,000 kcal) ÷ higher cost per 1,000 kcal.' },
    { id: 'cheaper', label: 'Cheaper per calorie', format: 'text', info: 'The product that costs less for each calorie.' },
    { id: 'cpdA', label: 'Product A calories per dollar', precision: 1, suffix: 'kcal', info: 'Total calories ÷ price.' },
    { id: 'cpdB', label: 'Product B calories per dollar', precision: 1, suffix: 'kcal', info: 'Total calories ÷ price.' },
    { id: 'perKA', label: 'Product A per 1,000 kcal', format: 'currency', precision: 3, info: 'Price ÷ total calories × 1,000.' },
    { id: 'perKB', label: 'Product B per 1,000 kcal', format: 'currency', precision: 3, info: 'Price ÷ total calories × 1,000.' },
    { id: 'totalA', label: 'Product A total calories', precision: 0, suffix: 'kcal', info: 'Servings × calories per serving.' },
    { id: 'totalB', label: 'Product B total calories', precision: 0, suffix: 'kcal', info: 'Servings × calories per serving.' },
  ],
  compute: (v) => {
    const pA = num(v.priceA), sA = num(v.servingsA), cA = num(v.kcalA);
    const pB = num(v.priceB), sB = num(v.servingsB), cB = num(v.kcalB);
    if (pA === null || sA === null || cA === null || pB === null || sB === null || cB === null) return { cheaperBy: null };
    if (pA <= 0 || pB <= 0 || sA <= 0 || sB <= 0 || cA <= 0 || cB <= 0) return { cheaperBy: null };
    const totalA = sA * cA, totalB = sB * cB;
    const cpdA = totalA / pA, cpdB = totalB / pB;
    const perKA = (pA / totalA) * 1000, perKB = (pB / totalB) * 1000;
    const aWins = perKA < perKB, tie = Math.abs(perKA - perKB) < 1e-12;
    const hi = Math.max(perKA, perKB), lo = Math.min(perKA, perKB);
    const cheaperBy = (hi - lo) / hi;
    return {
      cheaperBy: tie ? 0 : cheaperBy,
      cheaper: tie ? 'Same' : aWins ? 'Product A' : 'Product B',
      cpdA, cpdB, perKA, perKB, totalA, totalB,
      tone: 'good',
      badge: tie ? 'Same cost per calorie' : `${aWins ? 'A' : 'B'} is cheaper`,
      chart: {
        type: 'bar',
        title: 'Calories per dollar',
        categories: ['Product A', 'Product B'],
        series: [{ name: 'kcal per $', values: [cpdA, cpdB] }],
        format: { format: 'number' },
        highlight: aWins ? 0 : 1,
      },
      steps: [
        `A: ${k(sA)} × ${k(cA)} = ${k(totalA, 0)} kcal; ${k(totalA, 0)} ÷ ${usd(pA)} = ${k(cpdA)} kcal per $; ${usd(pA)} ÷ ${k(totalA, 0)} × 1,000 = ${usd(perKA, 3)} per 1,000 kcal`,
        `B: ${k(sB)} × ${k(cB)} = ${k(totalB, 0)} kcal; ${k(totalB, 0)} ÷ ${usd(pB)} = ${k(cpdB)} kcal per $; ${usd(pB)} ÷ ${k(totalB, 0)} × 1,000 = ${usd(perKB, 3)} per 1,000 kcal`,
        tie ? 'Both cost the same per calorie.' : `${aWins ? 'A' : 'B'} is cheaper: (${usd(hi, 3)} − ${usd(lo, 3)}) ÷ ${usd(hi, 3)} = ${k(cheaperBy * 100)}%`,
      ],
      note: 'Calories per dollar says nothing about protein, fibre or how full you feel. Use it as one number alongside the label.',
    };
  },
  content: {
    formula: [
      'Total calories = servings × calories per serving',
      'Calories per dollar = total calories ÷ price',
      'Cost per 1,000 kcal = price ÷ total calories × 1,000',
      'Cheaper by = (higher cost per 1,000 kcal − lower) ÷ higher',
    ],
    body: [
      'When money is tight, it helps to know how many calories each dollar buys. This calculator turns price, servings per package and calories per serving into calories per dollar and the cost of 1,000 calories, for two products side by side.',
      'Take the numbers from the nutrition label: servings per container and calories per serving. Multiply them for the whole package, then divide by the price.',
      'The percentage shows how much less you pay per calorie for the cheaper product. It is measured against the more expensive one, so 25% means the cheaper product costs a quarter less for the same calories.',
      'Cheap calories are not the same as good nutrition. For protein, try the protein cost calculator. For per-weight prices, use the unit price calculator.',
    ],
    faq: [
      { q: 'How do I work out calories per dollar?', a: 'Multiply servings per package by calories per serving, then divide by the price. A $4.50 package with 12 servings of 200 kcal has 2,400 kcal, which is 533.3 kcal per dollar.' },
      { q: 'What is cost per 1,000 calories?', a: 'Price divided by total calories, times 1,000. For the same $4.50 package that is $4.50 ÷ 2,400 × 1,000 = $1.875 per 1,000 kcal.' },
      { q: 'How is "cheaper by" worked out?', a: 'With A at $1.875 and B at $2.50 per 1,000 kcal, A is cheaper by (2.50 − 1.875) ÷ 2.50 = 25%. B has 1,200 kcal for $3.00, which is 400 kcal per dollar.' },
      { q: 'Does it account for nutrition?', a: 'No. It only compares calories and price. Two foods with the same cost per calorie can differ a lot in protein, fibre and vitamins.' },
    ],
    sources: [
      { label: 'U.S. FDA: how to understand and use the Nutrition Facts label', url: 'https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label' },
    ],
  },
  related: ['protein-cost', 'unit-price', 'meal-kit-vs-groceries', 'macro-calories-check'],
  examples: [
    // A: 12 x 200 = 2,400 kcal; 2,400 / 4.5 = 533.333; 4.5 / 2,400 x 1000 = 1.875
    // B: 8 x 150 = 1,200 kcal; 1,200 / 3 = 400; 3 / 1,200 x 1000 = 2.5; (2.5 - 1.875) / 2.5 = 0.25
    { values: { priceA: 4.5, servingsA: 12, kcalA: 200, priceB: 3, servingsB: 8, kcalB: 150 }, expect: { totalA: 2400, totalB: 1200, cpdA: 533.3333333, cpdB: 400, perKA: 1.875, perKB: 2.5, cheaperBy: 0.25, cheaper: 'Product A' }, tolerance: 1e-6 },
    // B cheaper: A $5, 10 x 100 = 1,000 kcal -> $5/1000; B $2, 10 x 100 = 1,000 kcal -> $2/1000; (5-2)/5 = 0.6
    { values: { priceA: 5, servingsA: 10, kcalA: 100, priceB: 2, servingsB: 10, kcalB: 100 }, expect: { perKA: 5, perKB: 2, cheaperBy: 0.6, cheaper: 'Product B' }, tolerance: 1e-6 },
  ],
});
