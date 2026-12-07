import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const r1 = (x: number) => Math.round(x * 10) / 10;
const money = (x: number) => `$${(Math.round(x * 100) / 100).toFixed(2)}`;

export default defineCalculator({
  slug: 'party-ice-needed',
  title: 'Party Ice Calculator: Bags for Drinks',
  category: 'food',
  description: 'How many bags of ice to buy for a party: enter guests, ice per guest, drinks to chill in a cooler and bag size to get total pounds, bags and cost.',
  keywords: ['how much ice for a party', 'ice per person calculator', 'how many bags of ice for 30 people', 'party ice calculator', 'cooler ice calculator', 'bags of ice needed'],
  updated: '2026-11-29',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 30, min: 0, step: 1, info: 'How many people will have drinks with ice.' },
    { id: 'perGuest', label: 'Ice per guest (editable)', type: 'number', default: 1.5, min: 0, step: 0.25, suffix: 'lb', info: 'Pounds of ice for drinks in glasses. 1.5 lb per guest is a rule of thumb for a few hours. Use more for hot weather or cocktails.' },
    { id: 'cooled', label: 'Drinks to chill in a cooler', type: 'number', default: 48, min: 0, step: 1, info: 'Cans and bottles packed in ice in a cooler. Enter 0 if you chill drinks in the fridge.' },
    { id: 'perDrink', label: 'Ice per cooled drink (editable)', type: 'number', default: 0.5, min: 0, step: 0.1, suffix: 'lb', info: 'Pounds of ice per can or bottle in the cooler. 0.5 lb is a rule of thumb. Pre-chilled drinks need less.' },
    { id: 'bag', label: 'Bag size', type: 'number', default: 10, min: 0.5, step: 0.5, suffix: 'lb', info: 'Weight of one bag of ice. 10 lb bags are common in the US, with 20 lb bags too.' },
    { id: 'price', label: 'Price per bag (optional)', type: 'number', prefix: '$', min: 0, step: 0.01, optional: true, info: 'What one bag costs. Leave blank to skip the cost.' },
  ],
  outputs: [
    { id: 'bags', label: 'Bags of ice to buy', format: 'integer', primary: true, info: 'Total pounds divided by bag size, rounded up to whole bags.' },
    { id: 'totalLb', label: 'Total ice needed', format: 'number', precision: 1, suffix: 'lb', info: 'Ice for drinks plus ice for the cooler.' },
    { id: 'drinkLb', label: 'Ice for drinks', format: 'number', precision: 1, suffix: 'lb', info: 'Guests × pounds per guest.' },
    { id: 'coolerLb', label: 'Ice for the cooler', format: 'number', precision: 1, suffix: 'lb', info: 'Cooled drinks × pounds per drink.' },
    { id: 'cost', label: 'Cost of ice', format: 'currency', precision: 2, info: 'Bags × price per bag. Shown only when you enter a price.' },
  ],
  compute: (v) => {
    const guests = num(v.guests);
    const perGuest = num(v.perGuest);
    const cooled = num(v.cooled);
    const perDrink = num(v.perDrink);
    const bag = num(v.bag);
    const price = num(v.price);
    if (guests === null || perGuest === null || cooled === null || perDrink === null || bag === null) return { bags: null };
    if (guests < 0 || perGuest < 0 || cooled < 0 || perDrink < 0 || (price !== null && price < 0)) return { bags: null, error: 'Values cannot be negative.' };
    if (bag <= 0) return { bags: null, error: 'Enter a bag size above 0 lb.' };

    const drinkLb = guests * perGuest;
    const coolerLb = cooled * perDrink;
    const totalLb = drinkLb + coolerLb;
    const bags = Math.ceil(totalLb / bag - 1e-9);
    const steps = [
      `Drink ice = ${guests} × ${perGuest} lb = ${r1(drinkLb)} lb`,
      `Cooler ice = ${cooled} × ${perDrink} lb = ${r1(coolerLb)} lb`,
      `Total = ${r1(totalLb)} lb; bags = ${r1(totalLb)} ÷ ${bag} = ${Math.round((totalLb / bag) * 100) / 100}, rounded up to ${bags}`,
    ];
    const out: Record<string, unknown> = {};
    if (price !== null) {
      out.cost = bags * price;
      steps.push(`Cost = ${bags} × ${money(price)} = ${money(bags * price)}`);
    }
    return {
      ...out,
      bags,
      totalLb,
      drinkLb,
      coolerLb,
      tone: 'good',
      badge: `${bags} ${bag}-lb bags`,
      chart: {
        type: 'bar',
        title: 'Where the ice goes (lb)',
        categories: ['Drinks', 'Cooler'],
        series: [{ name: 'Ice', values: [drinkLb, coolerLb] }],
        format: { format: 'number', suffix: 'lb' },
      },
      steps,
      note: 'The per-guest and per-drink amounts are rules of thumb. Add a bag in hot weather or if the party runs long, since ice melts faster than you expect.',
    };
  },
  content: {
    formula: [
      'Drink ice = guests × lb per guest',
      'Cooler ice = cooled drinks × lb per drink',
      'Bags = ceil((drink ice + cooler ice) ÷ bag size)',
    ],
    body: [
      'Running out of ice is one of the most common party problems, and it is easy to plan for. Enter your guest count, how much ice each guest is likely to use, and how many drinks you will pack in a cooler. The calculator adds it up and rounds to whole bags.',
      'The 1.5 lb per guest and 0.5 lb per cooled drink figures are rules of thumb, not measured standards. Hot weather, outdoor parties, cocktails and long events all call for more. Both amounts are editable so you can set your own.',
      'Ice for drinks and ice for chilling are counted separately because they behave differently: glasses use ice once, while a cooler needs enough to stay cold for hours. Keep cooler ice in a shaded spot and drain meltwater only if you must.',
    ],
    faq: [
      { q: 'How much ice do I need for 30 people?', a: 'With the 1.5 lb per guest rule of thumb that is 45 lb for drinks. Add 48 cooled drinks at 0.5 lb each (24 lb) and the total is 69 lb, which is 7 bags of 10 lb.' },
      { q: 'How many pounds of ice per person?', a: 'A common rule of thumb is about 1.5 lb per guest for drinks, but it is only a guide. Use more for hot weather or cocktails. The field is editable.' },
      { q: 'How much does it cost?', a: 'Bags times price per bag. At $2.50 a bag, 7 bags cost $17.50. Prices vary by store, so enter your own.' },
      { q: 'Why round up to whole bags?', a: '69 lb at 10 lb a bag is 6.9 bags. You cannot buy 0.9 of a bag, so the calculator rounds up to 7.' },
    ],
  },
  related: ['party-drinks', 'keg-servings', 'party-food-quantity', 'ice-cream-pints-needed'],
  examples: [
    // 30 x 1.5 = 45; 48 x 0.5 = 24; total 69; 69 / 10 = 6.9 -> 7 bags; 7 x 2.50 = 17.50.
    { values: { guests: 30, perGuest: 1.5, cooled: 48, perDrink: 0.5, bag: 10, price: 2.5 }, expect: { bags: 7, totalLb: 69, drinkLb: 45, coolerLb: 24, cost: 17.5 } },
    // 20 x 1.5 = 30; no cooler; 30 / 10 = 3.0 exactly -> 3 bags.
    { values: { guests: 20, perGuest: 1.5, cooled: 0, perDrink: 0.5, bag: 10 }, expect: { bags: 3, totalLb: 30 } },
  ],
});
