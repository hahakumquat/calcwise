import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'dorm-vs-off-campus',
  title: 'Dorm vs Off-Campus Cost Calculator',
  category: 'finance',
  description: 'Compare a year in the dorm with a meal plan against renting off campus with utilities, groceries and transit, and see which is cheaper and by how much.',
  keywords: ['dorm vs off campus cost', 'is living off campus cheaper', 'off campus housing vs dorm', 'dorm vs apartment cost calculator', 'student housing cost comparison'],
  updated: '2026-12-12',
  inputs: [
    { id: 'dorm', label: 'Dorm room and meal plan per year', type: 'number', prefix: '$', default: 11500, min: 0, step: 100, info: 'The total the school bills for a year of housing and food.' },
    { id: 'rent', label: 'Off-campus rent (your share) per month', type: 'number', prefix: '$', default: 800, min: 0, step: 25, info: 'Your share of the rent after splitting with roommates.' },
    { id: 'utilities', label: 'Utilities and internet per month', type: 'number', prefix: '$', default: 80, min: 0, step: 5, info: 'Your share of power, water and internet.' },
    { id: 'groceries', label: 'Groceries per month', type: 'number', prefix: '$', default: 300, min: 0, step: 10, info: 'Food you would buy yourself instead of using the meal plan.' },
    { id: 'transit', label: 'Extra transit per month', type: 'number', prefix: '$', default: 40, min: 0, step: 5, info: 'Bus pass, gas or parking beyond what you pay living on campus.' },
    { id: 'months', label: 'Months paid off-campus', type: 'number', default: 12, min: 1, step: 1, info: 'Leases often run 12 months even when the school year is 9.' },
    { id: 'setup', label: 'One-time furniture and setup', type: 'number', prefix: '$', default: 400, min: 0, step: 25, info: 'Furniture, kitchen basics and any move-in fees.' },
  ],
  outputs: [
    { id: 'diff', label: 'Off-campus minus dorm', format: 'currency', primary: true, info: 'Off-campus year minus dorm year. Negative means off-campus is cheaper.' },
    { id: 'offCampus', label: 'Off-campus year', format: 'currency', info: '(Rent + utilities + groceries + transit) × months + one-time setup.' },
    { id: 'perMonth', label: 'Difference per month', format: 'currency', info: 'Difference ÷ months paid off-campus.' },
    { id: 'premium', label: 'Off-campus premium over dorm', format: 'percent', precision: 1, info: 'Difference ÷ dorm cost. Negative means off-campus costs less.' },
  ],
  compute: (v) => {
    const d = num(v.dorm), r = num(v.rent), u = num(v.utilities), g = num(v.groceries), t = num(v.transit), m = num(v.months), s = num(v.setup);
    if ([d, r, u, g, t, m, s].some((x) => x === null)) return { diff: null };
    if ([d, r, u, g, t, s].some((x) => (x as number) < 0) || (m as number) < 1) return { diff: null, error: 'Enter zero or more for costs and at least 1 month.' };
    const dorm = d as number, rent = r as number, util = u as number, groc = g as number, transit = t as number, months = m as number, setup = s as number;
    const monthly = rent + util + groc + transit;
    const offCampus = monthly * months + setup;
    const diff = offCampus - dorm;
    const perMonth = diff / months;
    const premium = dorm > 0 ? diff / dorm : null;
    const cheaper = diff <= 0;
    return {
      diff,
      offCampus,
      perMonth,
      premium,
      tone: cheaper ? 'good' : 'warn',
      badge: cheaper ? `Off-campus is $${fmt(-diff)} cheaper` : `Dorm is $${fmt(diff)} cheaper`,
      note: cheaper
        ? `Off-campus costs $${fmt(offCampus)} for the year against $${fmt(dorm)} for the dorm, about $${fmt(-perMonth)} less each month.`
        : `Off-campus costs $${fmt(offCampus)} for the year against $${fmt(dorm)} for the dorm, about $${fmt(perMonth)} more each month. Check what the lease length and deposit add before you sign.`,
      chart: {
        type: 'bar' as const,
        title: 'Cost for the year',
        categories: ['Dorm', 'Off-campus'],
        series: [{ name: 'Total cost', values: [dorm, offCampus] }],
        format: { format: 'currency' as const },
        highlight: cheaper ? 1 : 0,
      },
      steps: [
        `Monthly off-campus = $${fmt(rent)} + $${fmt(util)} + $${fmt(groc)} + $${fmt(transit)} = $${fmt(monthly)}`,
        `Off-campus year = $${fmt(monthly)} × ${fmt(months, 0)} + $${fmt(setup)} = $${fmt(offCampus)}`,
        `Difference = $${fmt(offCampus)} − $${fmt(dorm)} = $${fmt(diff)}`,
      ],
    };
  },
  content: {
    formula: [
      'Off-campus year = (rent + utilities + groceries + transit) × months + one-time setup',
      'Difference = off-campus year − dorm year',
      'Per month = difference ÷ months paid off-campus',
      'Premium = difference ÷ dorm year (negative means off-campus is cheaper)',
    ],
    body: [
      'A dorm bills one number that covers a room and food. Living off campus splits that into rent, utilities, groceries and often transit, plus the cost of furnishing a place. This calculator adds those up for the year and compares the total with the dorm bill.',
      'Rent is the figure that looks cheap, so the other lines matter. Utilities, internet and groceries are easy to forget, and a 12-month lease charges you for months you may not use. Set the months to match your lease.',
      'Use your share after splitting with roommates, and your own grocery habits. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is living off campus cheaper than a dorm?', a: 'Not always. With the defaults, off-campus costs $1,220 a month for 12 months plus $400 setup, or $15,040, against $11,500 for the dorm. The dorm is $3,540 cheaper.' },
      { q: 'How is the off-campus year worked out?', a: 'Add rent, utilities, groceries and transit for one month, multiply by the months you pay, then add one-time setup: ($800 + $80 + $300 + $40) × 12 + $400 = $15,040.' },
      { q: 'What does the monthly difference mean?', a: 'It is the difference divided by months paid. Here $3,540 ÷ 12 = $295.00 more each month off campus.' },
      { q: 'What does the premium percentage show?', a: 'The difference divided by the dorm cost: $3,540 ÷ $11,500 is about 30.8%. A negative value means off-campus costs less.' },
      { q: 'Does this include deposits or summer sublets?', a: 'No. Add a deposit you will not get back to the one-time setup, and lower the months if you can sublet.' },
    ],
  },
  related: ['meal-plan-value', 'college-net-price', 'move-in-cost', 'sublet-rent-recovery', 'rent-affordability'],
  examples: [
    // monthly = 800 + 80 + 300 + 40 = 1220; year = 1220 × 12 + 400 = 15040; diff = 3540; per month = 295; premium = 3540 / 11500 = 0.307826...
    { values: { dorm: 11500, rent: 800, utilities: 80, groceries: 300, transit: 40, months: 12, setup: 400 }, expect: { offCampus: 15040, diff: 3540, perMonth: 295, premium: 3540 / 11500 }, tolerance: 1e-6 },
    // monthly = 600 + 60 + 250 + 20 = 930; year = 930 × 10 + 200 = 9500; diff = −2000; per month = −200; premium = −2000 / 11500
    { values: { dorm: 11500, rent: 600, utilities: 60, groceries: 250, transit: 20, months: 10, setup: 200 }, expect: { offCampus: 9500, diff: -2000, perMonth: -200 }, tolerance: 1e-9 },
  ],
});
