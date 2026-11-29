import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'meal-prep-containers',
  title: 'Meal Prep Batches and Containers',
  seoTitle: 'Meal Prep Calculator: Batches and Containers',
  metaDescription: 'Work out how many portions, recipe batches and containers you need to meal prep for the weeks ahead, plus the cost of each portion you eat.',
  updated: '2026-11-29',
  category: 'food',
  description: 'Enter people, meals a week and weeks to get total portions, recipe batches to cook, spare portions, containers to buy and cost per portion.',
  keywords: ['meal prep calculator', 'meal prep containers', 'how many batches meal prep', 'meal prep portions', 'meal prep cost per meal', 'batch cooking calculator'],
  inputs: [
    { id: 'people', label: 'People eating', type: 'number', default: 2, min: 1, step: 1, info: 'How many people you are preparing meals for.' },
    { id: 'meals', label: 'Meals per person per week', type: 'number', default: 5, min: 1, step: 1, info: 'How many prepped meals each person eats per week, such as 5 weekday lunches.' },
    { id: 'weeks', label: 'Weeks to prep for', type: 'number', default: 2, min: 1, step: 1, info: 'How many weeks of meals you are cooking in advance. Check how long your food keeps before going beyond a few days in the fridge.' },
    { id: 'servings', label: 'Servings per batch', type: 'number', default: 6, min: 1, step: 1, info: 'How many portions one run of your recipe makes. Use the servings the recipe states.' },
    { id: 'batchCost', label: 'Cost per batch', type: 'number', prefix: '$', default: 18, min: 0, step: 0.5, info: 'What the ingredients for one batch cost. The recipe cost calculator can work it out.' },
    { id: 'spare', label: 'Spare containers', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 5, info: 'Extra containers to cover breakage, a lost lid or leftovers. This is your own margin; set 0 for none.' },
  ],
  outputs: [
    { id: 'batches', label: 'Batches to cook', primary: true, format: 'integer', info: 'Total portions divided by servings per batch, rounded up to whole batches.' },
    { id: 'portions', label: 'Portions needed', format: 'integer', info: 'People x meals per person per week x weeks.' },
    { id: 'cooked', label: 'Portions cooked', format: 'integer', info: 'Batches x servings per batch.' },
    { id: 'extra', label: 'Spare portions', format: 'integer', info: 'Portions cooked beyond what you need, because batches are whole.' },
    { id: 'containers', label: 'Containers to have', format: 'integer', info: 'Portions needed plus your spare percentage, rounded up.' },
    { id: 'costPer', label: 'Cost per portion eaten', format: 'currency', precision: 2, info: 'Total batch cost divided by the portions you need, so spare portions are counted as part of the cost.' },
    { id: 'total', label: 'Total food cost', format: 'currency', precision: 2, info: 'Batches x cost per batch.' },
  ],
  compute: (v) => {
    const people = num(v.people);
    const meals = num(v.meals);
    const weeks = num(v.weeks);
    const servings = num(v.servings);
    const cost = num(v.batchCost);
    const spare = num(v.spare) ?? 0;
    if (people === null || meals === null || weeks === null || servings === null || cost === null) return { batches: null };
    if (people <= 0 || meals <= 0 || weeks <= 0 || servings <= 0 || cost < 0 || spare < 0) return { batches: null, error: 'Enter people, meals, weeks and servings above 0, and no negative amounts.' };
    const portions = people * meals * weeks;
    const batches = Math.ceil(portions / servings - 1e-9);
    const cooked = batches * servings;
    const extra = cooked - portions;
    const containers = Math.ceil((portions * (100 + spare)) / 100 - 1e-9);
    const total = batches * cost;
    return {
      batches,
      portions,
      cooked,
      extra,
      containers,
      costPer: total / portions,
      total,
      tone: 'good',
      badge: `${containers} containers`,
      note: extra > 0 ? `${extra} spare ${extra === 1 ? 'portion' : 'portions'} will be left over: eat them early, freeze them or scale the recipe to fit.` : 'The batches fit your portions exactly, with nothing left over.',
      chart: {
        type: 'bar',
        title: 'Portions and containers',
        categories: ['Portions needed', 'Portions cooked', 'Containers'],
        series: [{ name: 'Count', values: [portions, cooked, containers] }],
        format: { format: 'integer' },
        highlight: 0,
      },
      steps: [
        `Portions = ${people} x ${meals} x ${weeks} = ${portions}`,
        `Batches = ${portions} / ${servings} rounded up = ${batches}, so ${cooked} portions are cooked (${extra} spare)`,
        `Containers = ${portions} x (1 + ${spare}%) rounded up = ${containers}`,
        `Cost per portion = ${batches} x ${money(cost)} / ${portions} = ${money(total / portions)}`,
      ],
    };
  },
  content: {
    formula: ['Portions = people x meals per person per week x weeks', 'Batches = portions / servings per batch, rounded up', 'Containers = portions x (1 + spare %), rounded up', 'Cost per portion = batches x batch cost / portions'],
    body: [
      'Meal prep is mostly counting. Multiply people, meals a week and weeks to get the portions you need, then divide by what one batch of your recipe makes. Because you cannot cook a fraction of a batch, you round up, and the portions left over are the price of a whole number of batches.',
      'With two people eating five meals a week for two weeks, you need 20 portions. A recipe that makes 6 servings needs 4 batches, which is 24 portions with 4 spare. With a 10% margin you want 22 containers. At $18 a batch the food costs $72, or $3.60 for each of the 20 portions you eat.',
      'This calculator does not cover how long food stays safe in the fridge or freezer. Check the guidance for the food you cook and freeze what you will not eat in time.',
    ],
    faq: [
      { q: 'How many meal prep containers do I need?', a: 'Portions needed plus a spare margin, rounded up. For 20 portions and a 10% margin, that is 22 containers.' },
      { q: 'Why are there spare portions?', a: 'Batches come in whole numbers. With 20 portions needed and 6 servings per batch, you cook 4 batches, which makes 24, so 4 are spare.' },
      { q: 'Is the cost per portion based on portions cooked or eaten?', a: 'Eaten. The whole batch cost is divided by the portions you need, so spare portions raise the cost per portion. $72 over 20 portions is $3.60.' },
      { q: 'How long can I prep ahead?', a: 'That depends on the food and storage and is not computed here. Freeze portions you will not eat within a few days.' },
    ],
  },
  related: ['recipe-scaler', 'recipe-cost', 'meal-kit-vs-groceries'],
  examples: [
    // portions 2*5*2 = 20; batches ceil(20/6) = 4; cooked 24; extra 4; containers ceil(20 * 1.10) = 22; total 4 * 18 = 72; 72 / 20 = 3.60.
    { values: { people: 2, meals: 5, weeks: 2, servings: 6, batchCost: 18, spare: 10 }, expect: { portions: 20, batches: 4, cooked: 24, extra: 4, containers: 22, costPer: 3.6, total: 72 } },
    // portions 1*7*1 = 7; batches 7/4 -> 2; cooked 8; extra 1; containers ceil(7 * 1.2) = ceil(8.4) = 9; total 2 * 10 = 20; 20 / 7 = 2.857143.
    { values: { people: 1, meals: 7, weeks: 1, servings: 4, batchCost: 10, spare: 20 }, expect: { portions: 7, batches: 2, cooked: 8, extra: 1, containers: 9, costPer: 2.857143, total: 20 }, tolerance: 1e-5 },
  ],
});
