import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'birthday-party-cost-per-kid',
  title: "Kid's Birthday Party Cost Calculator",
  category: 'finance',
  description: "Add up a kid's birthday party budget: food, drinks, cake, entertainment and goodie bags. See the total and the cost per guest.",
  keywords: ['kids birthday party cost', 'birthday party budget calculator', 'cost per guest birthday party', 'how much does a kids birthday party cost'],
  updated: '2026-12-04',
  inputs: [
    { id: 'guests', label: 'Number of guests', type: 'number', default: 12, min: 1, step: 1, info: 'Kids attending, not counting the birthday child.' },
    { id: 'food', label: 'Food per guest', type: 'number', prefix: '$', default: 6.5, min: 0, step: 0.5, info: 'Pizza, snacks and so on, per guest.' },
    { id: 'drinks', label: 'Drinks per guest', type: 'number', prefix: '$', default: 2, min: 0, step: 0.5, info: 'Juice, water or soda per guest.' },
    { id: 'cake', label: 'Cake', type: 'number', prefix: '$', default: 45, min: 0, step: 5, info: 'One cake or cupcakes.' },
    { id: 'fun', label: 'Entertainment or venue', type: 'number', prefix: '$', default: 150, min: 0, step: 10, info: 'Venue rental, entertainer or activity.' },
    { id: 'bag', label: 'Goodie bag per guest', type: 'number', prefix: '$', default: 5, min: 0, step: 0.5, info: 'Favors per guest.' },
  ],
  outputs: [
    { id: 'total', label: 'Total cost', format: 'currency', primary: true, info: 'Everything added together.' },
    { id: 'perGuest', label: 'Cost per guest', format: 'currency', info: 'Total ÷ guests.' },
  ],
  compute: (v) => {
    const vals = [num(v.guests), num(v.food), num(v.drinks), num(v.cake), num(v.fun), num(v.bag)];
    if (vals.some((x) => x === null)) return { total: null };
    const [g, f, d, c, e, b] = vals as number[];
    if (g < 1 || [f, d, c, e, b].some((x) => x < 0)) return { total: null, error: 'Guests must be at least 1 and costs cannot be negative.' };
    const food = g * f, drinks = g * d, bags = g * b;
    const total = food + drinks + bags + c + e;
    const perGuest = total / g;
    return {
      total, perGuest,
      tone: 'ok',
      chart: { type: 'bar' as const, title: 'Where the money goes', categories: ['Food', 'Drinks', 'Goodie bags', 'Cake', 'Entertainment'], series: [{ name: 'Cost', values: [food, drinks, bags, c, e] }], format: { format: 'currency' as const } },
      badge: `$${fmt(perGuest)} per guest`,
      steps: [
        `Food $${fmt(food)} + drinks $${fmt(drinks)} + bags $${fmt(bags)} + cake $${fmt(c)} + entertainment $${fmt(e)}`,
        `Total = $${fmt(total)}; per guest = $${fmt(total)} ÷ ${fmt(g, 0)} = $${fmt(perGuest)}`,
      ],
    };
  },
  content: {
    formula: ['Total = guests × (food + drinks + goodie bag) + cake + entertainment', 'Cost per guest = total ÷ guests'],
    body: [
      'Party costs hide in small line items. This calculator adds food, drinks, favors, cake and entertainment so you see the total and the price per guest before you send invitations.',
      'Every price is your own estimate. Change the guest count to see how much each extra child adds.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a kid\'s birthday party cost?', a: 'With the defaults, 12 guests cost $357 in total: food $78, drinks $24, bags $60, cake $45 and entertainment $150.' },
      { q: 'What is the cost per guest?', a: '$357 ÷ 12 = $29.75 per guest.' },
      { q: 'Can I change the prices?', a: 'Yes, every price is an input. Use your own quotes.' },
      { q: 'Are venue fees included?', a: 'Put a venue or entertainer fee in the entertainment or venue field.' },
    ],
  },
  related: ['wedding-guest-cost', 'date-night-budget', 'group-gift-split', 'move-in-cost'],
  examples: [
    // food 12*6.5=78; drinks 24; bags 60; total 78+24+60+45+150=357; per guest 29.75
    { values: { guests: 12, food: 6.5, drinks: 2, cake: 45, fun: 150, bag: 5 }, expect: { total: 357, perGuest: 29.75 }, tolerance: 1e-6 },
  ],
});
