import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'homemade-pizza-vs-delivery',
  title: 'Homemade Pizza vs Delivery Calculator',
  category: 'food',
  description: 'Compare homemade pizza with delivery once fees and tip are added. See the cost of each pizza, the saving per pizza, and the monthly and yearly total.',
  keywords: ['homemade pizza vs delivery', 'pizza delivery true cost', 'is it cheaper to make pizza at home', 'pizza night savings', 'pizza delivery fees and tip'],
  updated: '2026-12-11',
  inputs: [
    { id: 'pizzas', label: 'Pizzas per month', type: 'number', default: 4, min: 0, step: 1, info: 'How many pizzas you would otherwise order each month.' },
    { id: 'menu', label: 'Delivery menu price per pizza', type: 'number', prefix: '$', default: 22, min: 0, step: 0.5, info: 'The price on the menu for the pizza you would order.' },
    { id: 'extras', label: 'Delivery fees, service charge and tip', type: 'number', suffix: '%', default: 20, min: 0, step: 1, info: 'Added on top of the menu price as a percentage. Include fees, service charges and tip.' },
    { id: 'ingredients', label: 'Homemade ingredients per pizza', type: 'number', prefix: '$', default: 4.5, min: 0, step: 0.25, info: 'Dough, sauce, cheese and toppings for one pizza.' },
    { id: 'energy', label: 'Oven energy per pizza', type: 'number', prefix: '$', default: 0.25, min: 0, step: 0.05, info: 'Your estimate of the oven electricity or gas for one pizza.' },
  ],
  outputs: [
    { id: 'savePizza', label: 'Saving per pizza', format: 'currency', primary: true, info: 'Delivered price − homemade cost.' },
    { id: 'delivered', label: 'Delivered cost per pizza', format: 'currency', info: 'Menu price × (1 + extras ÷ 100).' },
    { id: 'homemade', label: 'Homemade cost per pizza', format: 'currency', info: 'Ingredients + oven energy.' },
    { id: 'saveMonth', label: 'Saving per month', format: 'currency', info: 'Saving per pizza × pizzas a month.' },
    { id: 'saveYear', label: 'Saving per year', format: 'currency', info: 'Saving per month × 12.' },
  ],
  compute: (v) => {
    const pizzas = num(v.pizzas), menu = num(v.menu), extras = num(v.extras), ingredients = num(v.ingredients), energy = num(v.energy);
    if ([pizzas, menu, extras, ingredients, energy].some((x) => x === null)) return { savePizza: null };
    if (pizzas! < 0 || menu! < 0 || extras! < 0 || ingredients! < 0 || energy! < 0) {
      return { savePizza: null, error: 'Enter values of 0 or more.' };
    }
    const delivered = menu! * (1 + extras! / 100);
    const homemade = ingredients! + energy!;
    const savePizza = delivered - homemade;
    const saveMonth = savePizza * pizzas!;
    const saveYear = saveMonth * 12;
    const saves = savePizza > 0.005;
    const costs = savePizza < -0.005;
    return {
      savePizza, delivered, homemade, saveMonth, saveYear,
      tone: saves ? ('good' as const) : costs ? ('warn' as const) : ('ok' as const),
      badge: saves ? 'Homemade is cheaper' : costs ? 'Delivery is cheaper' : 'About the same',
      note: saves
        ? `A delivered pizza costs $${fmt(delivered)} with fees and tip, against $${fmt(homemade)} to make. That saves $${fmt(savePizza)} a pizza, or $${fmt(saveYear)} a year at ${fmt(pizzas!, 0)} a month. Your time and any pizza stone or peel are not counted.`
        : `A delivered pizza costs $${fmt(delivered)} with fees and tip, against $${fmt(homemade)} to make, so homemade ${costs ? `costs $${fmt(-savePizza)} more per pizza` : 'saves nothing'} at these prices.`,
      chart: {
        type: 'bar',
        title: 'Cost per pizza',
        categories: ['Delivered', 'Homemade'],
        series: [{ name: 'Per pizza', values: [delivered, homemade] }],
        format: { format: 'currency' },
        highlight: homemade <= delivered ? 1 : 0,
      },
      steps: [
        `Delivered = $${fmt(menu!)} × (1 + ${fmt(extras!, 0)}%) = $${fmt(delivered)}`,
        `Homemade = $${fmt(ingredients!)} + $${fmt(energy!)} = $${fmt(homemade)}`,
        `Saving per pizza = $${fmt(delivered)} − $${fmt(homemade)} = $${fmt(savePizza)}`,
        `Per month = $${fmt(savePizza)} × ${fmt(pizzas!, 0)} = $${fmt(saveMonth)}; per year = $${fmt(saveYear)}`,
      ],
    };
  },
  content: {
    formula: [
      'Delivered cost = menu price × (1 + fees and tip % ÷ 100)',
      'Homemade cost = ingredients + oven energy',
      'Saving per pizza = delivered cost − homemade cost',
      'Saving a year = saving per pizza × pizzas a month × 12',
    ],
    body: [
      'The menu price of a delivered pizza is only part of what you pay. Delivery fees, service charges and tip are added on top, so the real cost per pizza is higher. This calculator adds those as a percentage and compares the total with what a homemade pizza costs in ingredients and oven energy.',
      'The ingredients cost is your own estimate, and it varies a lot with toppings and cheese. If your homemade pizza costs more than the delivered one, the calculator says so rather than forcing a saving.',
      'Only money is counted. A pizza stone, your time and the washing up are left out, as is the fact that delivery is easier. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'What does a delivered pizza really cost?', a: 'With the defaults, a $22.00 pizza plus 20% for fees and tip is $26.40.' },
      { q: 'What does a homemade pizza cost?', a: '$4.50 of ingredients plus $0.25 of oven energy is $4.75.' },
      { q: 'How much do I save per pizza?', a: '$26.40 − $4.75 is $21.65 a pizza.' },
      { q: 'How much does that add up to?', a: 'At 4 pizzas a month that is $86.60 a month, or $1,039.20 a year.' },
    ],
  },
  related: ['pizza-dough-quantity', 'pizza-size-comparison', 'delivery-app-true-cost'],
  examples: [
    // delivered 22*1.2=26.4; homemade 4.5+.25=4.75; save 21.65; month 86.6; year 1039.2
    { values: { pizzas: 4, menu: 22, extras: 20, ingredients: 4.5, energy: 0.25 }, expect: { delivered: 26.4, homemade: 4.75, savePizza: 21.65, saveMonth: 86.6, saveYear: 1039.2 }, tolerance: 1e-6 },
    // delivered 15*1.1=16.5; homemade 3+.5=3.5; save 13; month 26; year 312
    { values: { pizzas: 2, menu: 15, extras: 10, ingredients: 3, energy: 0.5 }, expect: { delivered: 16.5, homemade: 3.5, savePizza: 13, saveMonth: 26, saveYear: 312 }, tolerance: 1e-6 },
  ],
});
