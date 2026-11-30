import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const usd = (n: number, d = 2) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'grocery-cost-per-meal',
  title: 'Grocery Cost Per Person and Per Meal Calculator',
  seoTitle: 'Grocery Cost Per Meal Calculator',
  metaDescription: 'Turn your weekly grocery spend into cost per meal, per person, per month and per year. Enter spend, people fed and meals eaten at home.',
  category: 'food',
  description: 'Work out grocery cost per meal and per person, plus monthly and yearly totals, from your weekly spend, people fed and meals eaten at home.',
  updated: '2026-11-30',
  keywords: ['grocery cost per meal', 'cost per meal calculator', 'grocery cost per person', 'food budget calculator', 'weekly grocery budget', 'how much do groceries cost per month'],
  inputs: [
    { id: 'spend', label: 'Weekly grocery spend', type: 'number', prefix: '$', default: 150, min: 0, step: 5, info: 'What you spend on groceries in a typical week, in dollars.' },
    { id: 'people', label: 'People fed', type: 'number', default: 3, min: 1, step: 1, info: 'How many people eat from this food.' },
    { id: 'meals', label: 'Meals each person eats at home per week', type: 'number', default: 18, min: 1, step: 1, info: '21 minus the meals each person eats out in a week.' },
  ],
  outputs: [
    { id: 'perMeal', label: 'Cost per meal', format: 'currency', precision: 2, primary: true, info: 'Weekly spend ÷ (people × meals per person).' },
    { id: 'perPersonWeek', label: 'Per person per week', format: 'currency', precision: 2, info: 'Weekly spend ÷ people.' },
    { id: 'perPersonMonth', label: 'Per person per month', format: 'currency', precision: 2, info: 'Monthly spend ÷ people.' },
    { id: 'perMonth', label: 'Per month (household)', format: 'currency', precision: 2, info: 'Weekly spend × 52 ÷ 12.' },
    { id: 'perYear', label: 'Per year (household)', format: 'currency', precision: 0, info: 'Weekly spend × 52.' },
  ],
  compute: (v) => {
    const spend = num(v.spend), people = num(v.people), meals = num(v.meals);
    if (spend === null || people === null || meals === null) return { perMeal: null };
    if (people <= 0 || meals <= 0) return { perMeal: null, error: 'People fed and meals per week must both be more than 0.' };
    if (spend < 0) return { perMeal: null };
    const perMeal = spend / (people * meals);
    const perPersonWeek = spend / people;
    const perMonth = (spend * 52) / 12;
    const perYear = spend * 52;
    const perPersonMonth = perMonth / people;
    return {
      perMeal, perPersonWeek, perPersonMonth, perMonth, perYear,
      badge: `${usd(perMeal)} a meal`,
      chart: {
        type: 'bar',
        title: 'Your grocery spend over time',
        categories: ['Per week', 'Per month', 'Per year'],
        series: [{ name: 'Household', values: [spend, perMonth, perYear] }],
        format: { format: 'currency' },
      },
      steps: [
        `Per meal: ${usd(spend)} ÷ (${people} × ${meals}) = ${usd(perMeal, 4)}`,
        `Per person per week: ${usd(spend)} ÷ ${people} = ${usd(perPersonWeek)}`,
        `Per month: ${usd(spend)} × 52 ÷ 12 = ${usd(perMonth)}; per person ${usd(perPersonMonth)}`,
        `Per year: ${usd(spend)} × 52 = ${usd(perYear, 0)}`,
      ],
      note: 'This uses your own numbers only. It does not compare you with any average or benchmark.',
    };
  },
  content: {
    formula: [
      'Cost per meal = weekly spend ÷ (people × meals per person per week)',
      'Per person per week = weekly spend ÷ people',
      'Per month = weekly spend × 52 ÷ 12',
      'Per year = weekly spend × 52',
    ],
    body: [
      'Weekly grocery totals are hard to judge on their own. Dividing by the number of people and meals gives a cost per meal you can compare with eating out, meal kits or a food budget goal.',
      'Meals per person per week is 21 minus the meals each person eats out. If everyone eats three meals a day at home, use 21. If you eat lunch out five days a week, use 16.',
      'Monthly and yearly figures use 52 weeks a year, so a month is 4.33 weeks. This is why your grocery total can look higher than four weeks of shopping.',
      'To see how this compares with restaurants, try the eating out cost calculator. To plan a full budget, use the zero-based budget calculator.',
    ],
    faq: [
      { q: 'How do I work out cost per meal?', a: 'Divide weekly grocery spend by people times meals each person eats at home per week. For $150, 3 people and 18 meals each, that is $150 ÷ 54 = $2.78 per meal.' },
      { q: 'Why is a month 4.33 weeks?', a: 'A year has 52 weeks and 12 months, so a month is 52 ÷ 12 = 4.33 weeks. $150 a week is $650.00 a month and $7,800 a year.' },
      { q: 'What is the per person figure?', a: 'Weekly spend divided by people fed. For $150 and 3 people that is $50.00 per person per week, or $216.67 per person per month.' },
      { q: 'Does it include household items?', a: 'Only if you include them in the weekly spend you enter. For a food-only figure, leave out cleaning and toiletry items.' },
    ],
    sources: [
      { label: 'USDA Food and Nutrition Service: USDA food plans, cost of food reports', url: 'https://www.fns.usda.gov/cnpp/usda-food-plans-cost-food-reports-monthly-reports' },
    ],
  },
  related: ['eating-out-cost', 'zero-based-budget', 'calories-per-dollar', 'meal-kit-vs-groceries'],
  examples: [
    // 150 / (3 x 18) = 2.7778; 150 / 3 = 50; 150 x 52 / 12 = 650; 150 x 52 = 7,800; 650 / 3 = 216.667
    { values: { spend: 150, people: 3, meals: 18 }, expect: { perMeal: 2.7777778, perPersonWeek: 50, perMonth: 650, perYear: 7800, perPersonMonth: 216.6666667 }, tolerance: 1e-6 },
    // 220 / (4 x 19) = 2.8947; 220 / 4 = 55; 220 x 52 / 12 = 953.333; 11,440; 953.333 / 4 = 238.333
    { values: { spend: 220, people: 4, meals: 19 }, expect: { perMeal: 2.8947368, perPersonWeek: 55, perMonth: 953.3333333, perYear: 11440, perPersonMonth: 238.3333333 }, tolerance: 1e-6 },
  ],
});
