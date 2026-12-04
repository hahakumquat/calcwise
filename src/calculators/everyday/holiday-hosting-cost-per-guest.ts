import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'holiday-hosting-cost-per-guest',
  title: 'Holiday Hosting Cost Per Guest Calculator',
  category: 'everyday',
  description: 'Add up food, drinks, decor and extras for a holiday party and see the total and the cost per guest, so you can set a budget before you invite anyone.',
  keywords: ['holiday hosting cost', 'cost to host a holiday party', 'party cost per guest', 'christmas dinner cost per person'],
  updated: '2026-12-04',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 12, min: 1, step: 1, info: 'Include yourself if you eat too.' },
    { id: 'food', label: 'Food per guest', type: 'number', prefix: '$', default: 18, min: 0, step: 0.5, info: 'Groceries for the meal, snacks and dessert.' },
    { id: 'drinks', label: 'Drinks per guest', type: 'number', prefix: '$', default: 9, min: 0, step: 0.5, info: 'Wine, beer, mixers, coffee and soft drinks.' },
    { id: 'fixed', label: 'Decor and extras (total)', type: 'number', prefix: '$', default: 65, min: 0, step: 1, info: 'Decorations, plates, rentals and anything not tied to guest count.' },
  ],
  outputs: [
    { id: 'total', label: 'Total cost', format: 'currency', primary: true, info: 'Guests × (food + drinks) + extras.' },
    { id: 'perGuest', label: 'Cost per guest', format: 'currency', info: 'Total ÷ guests.' },
    { id: 'variable', label: 'Food and drinks', format: 'currency', info: 'Guests × (food + drinks).' },
  ],
  compute: (v) => {
    const g = num(v.guests), f = num(v.food), d = num(v.drinks), x = num(v.fixed);
    if ([g, f, d, x].some((n) => n === null)) return { total: null };
    const G = g as number, F = f as number, D = d as number, X = x as number;
    if (G < 1 || F < 0 || D < 0 || X < 0) return { total: null, error: 'Enter at least 1 guest and amounts of zero or more.' };
    const variable = G * (F + D);
    const total = variable + X;
    const perGuest = total / G;
    return {
      total, perGuest, variable,
      tone: 'ok',
      chart: { type: 'bar' as const, title: 'Where the money goes', categories: ['Food', 'Drinks', 'Extras'], series: [{ name: 'Cost', values: [G * F, G * D, X] }], format: { format: 'currency' as const } },
      badge: `$${fmt(perGuest)} per guest`,
      note: 'Extras are spread across guests, so a bigger guest list lowers the cost per guest.',
      steps: [
        `Food and drinks = ${fmt(G, 0)} × ($${fmt(F)} + $${fmt(D)}) = $${fmt(variable)}`,
        `Total = $${fmt(variable)} + $${fmt(X)} = $${fmt(total)}`,
        `Per guest = $${fmt(total)} ÷ ${fmt(G, 0)} = $${fmt(perGuest)}`,
      ],
    };
  },
  content: {
    formula: ['Food and drinks = guests × (food per guest + drinks per guest)', 'Total = food and drinks + decor and extras', 'Cost per guest = total ÷ guests'],
    body: [
      'Hosting costs creep up one grocery run at a time. This calculator adds it all up before you commit, so the total is a number you chose rather than a surprise.',
      'Everything is your own estimate and nothing is saved. It runs in your browser.',
    ],
    faq: [
      { q: 'What does hosting 12 guests cost?', a: 'At $18 food and $9 drinks per guest plus $65 of extras, it is 12 × $27 + $65 = $389.' },
      { q: 'What is that per guest?', a: '$389 ÷ 12 is $32.42 per guest.' },
      { q: 'Does the cost per guest fall with more guests?', a: 'Yes. Extras are a fixed amount, so more guests spread them thinner.' },
      { q: 'Does it include gifts?', a: 'No. Add them to decor and extras if you want them counted.' },
    ],
  },
  related: ['holiday-card-cost', 'eggnog-servings', 'champagne-toast-bottles'],
  examples: [
    // 12*(18+9)=324; +65=389; /12=32.4166667
    { values: { guests: 12, food: 18, drinks: 9, fixed: 65 }, expect: { variable: 324, total: 389, perGuest: 32.4166667 }, tolerance: 1e-6 },
  ],
});
