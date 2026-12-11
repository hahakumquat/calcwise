import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';
import { ceilSafe } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'home-espresso-payback',
  title: 'Home Espresso Payback Calculator',
  category: 'finance',
  description: 'Is an espresso machine worth it? Find how many weeks a home setup takes to pay for itself versus buying cafe drinks, and your first-year net saving.',
  keywords: ['is an espresso machine worth it', 'espresso machine payback', 'home espresso vs cafe cost', 'coffee machine break even', 'espresso machine savings'],
  updated: '2026-12-11',
  inputs: [
    { id: 'machine', label: 'Machine price', type: 'number', prefix: '$', default: 350, min: 0, step: 10, info: 'What the espresso machine costs, including tax and delivery.' },
    { id: 'gear', label: 'Grinder and gear', type: 'number', prefix: '$', default: 120, min: 0, step: 10, info: 'Grinder, scale, tamper, milk jug and anything else you need to buy to start.' },
    { id: 'drinks', label: 'Cafe drinks replaced per week', type: 'number', default: 7, min: 0.5, max: 50, step: 0.5, info: 'How many cafe drinks you would make at home instead in a typical week.' },
    { id: 'cafe', label: 'Cafe price per drink', type: 'number', prefix: '$', default: 5.5, min: 0, step: 0.25, info: 'What one cafe drink costs you, including tax and tip if you pay them.' },
    { id: 'home', label: 'Home cost per drink', type: 'number', prefix: '$', default: 1.1, min: 0, step: 0.05, info: 'Beans, milk, syrup, filters and descaling, spread across each drink.' },
    { id: 'weeks', label: 'Weeks per year', type: 'number', default: 52, min: 1, max: 52, step: 1, info: 'Weeks you would really make drinks at home. Lower it if you travel or still buy out.' },
  ],
  outputs: [
    { id: 'paybackWeeks', label: 'Payback time', format: 'integer', suffix: 'weeks', primary: true, info: 'Upfront cost ÷ weekly saving, rounded up to a whole week.' },
    { id: 'upfront', label: 'Upfront cost', format: 'currency', info: 'Machine price plus grinder and gear.' },
    { id: 'savePerDrink', label: 'Saving per drink', format: 'currency', info: 'Cafe price minus home cost.' },
    { id: 'weekly', label: 'Saving per week', format: 'currency', info: 'Saving per drink × drinks per week.' },
    { id: 'net', label: 'First-year net saving', format: 'currency', info: 'Weekly saving × weeks per year, minus the upfront cost. Negative means you have not paid it back yet.' },
  ],
  compute: (v) => {
    const machine = num(v.machine);
    const gear = num(v.gear);
    const drinks = num(v.drinks);
    const cafe = num(v.cafe);
    const home = num(v.home);
    const weeks = num(v.weeks);
    if (machine === null || gear === null || drinks === null || cafe === null || home === null || weeks === null) return { paybackWeeks: null };
    if (machine < 0 || gear < 0 || drinks <= 0 || cafe < 0 || home < 0 || weeks < 1) return { paybackWeeks: null };
    const upfront = machine + gear;
    const savePerDrink = cafe - home;
    const weekly = savePerDrink * drinks;
    if (weekly <= 0) return { paybackWeeks: null, error: 'Home drinks cost as much as cafe drinks, so the machine never pays back. Lower the home cost or raise the cafe price.' };
    const rawWeeks = Math.round((upfront / weekly) * 1e9) / 1e9;
    const paybackWeeks = ceilSafe(rawWeeks);
    const gross = weekly * weeks;
    const net = gross - upfront;
    const horizon = Math.min(104, Math.max(8, paybackWeeks * 2));
    const xs: number[] = [];
    const cum: number[] = [];
    const cost: number[] = [];
    const stride = Math.max(1, Math.ceil(horizon / 26));
    for (let w = 0; w <= horizon; w += stride) {
      xs.push(w);
      cum.push(weekly * w);
      cost.push(upfront);
    }
    return {
      paybackWeeks,
      upfront,
      savePerDrink,
      weekly,
      net,
      tone: paybackWeeks <= 26 ? 'good' : paybackWeeks <= 52 ? 'ok' : 'warn',
      badge: `Pays back in ${paybackWeeks} ${paybackWeeks === 1 ? 'week' : 'weeks'}`,
      note: `You spend ${money(upfront)} up front and save ${money(weekly)} a week, so it pays back in ${paybackWeeks} weeks. Over ${weeks} weeks the first-year net is ${money(net)}. The machine's lifespan and repairs are not modelled.`,
      chart: {
        type: 'line',
        title: 'Savings against what you spent',
        x: xs,
        xLabel: 'Weeks',
        yFormat: { format: 'currency' },
        series: [
          { name: 'Saved so far', values: cum },
          { name: 'Upfront cost', values: cost },
        ],
      },
      steps: [
        `Saving per drink = ${money(cafe)} − ${money(home)} = ${money(savePerDrink)}`,
        `Saving per week = ${money(savePerDrink)} × ${drinks} = ${money(weekly)}`,
        `Upfront = ${money(machine)} + ${money(gear)} = ${money(upfront)}`,
        `Payback = ${money(upfront)} ÷ ${money(weekly)} = ${rawWeeks.toFixed(2)}, rounded up to ${paybackWeeks} weeks`,
        `First-year net = ${money(weekly)} × ${weeks} − ${money(upfront)} = ${money(net)}`,
      ],
    };
  },
  content: {
    formula: [
      'Saving per drink = cafe price − home cost per drink',
      'Payback weeks = ceiling of (machine + gear) ÷ (saving per drink × drinks per week)',
      'First-year net = weekly saving × weeks per year − upfront cost',
    ],
    body: [
      'An espresso machine looks expensive on the shelf, but a daily cafe drink adds up quickly. This calculator compares what you would spend up front with what you save each week by making the drinks at home.',
      'With the defaults, the machine and gear cost $470. A cafe drink at $5.50 against $1.10 at home saves $4.40, and seven a week saves $30.80. That pays back in 16 weeks and leaves a first-year net saving of $1,131.60.',
      'Be honest about the home cost per drink. Beans, milk, syrups, filters and descaling all count. Your time is not included, so add it to the home cost if you want to price it in.',
    ],
    faq: [
      { q: 'What counts in the home cost per drink?', a: 'Beans, milk, syrup, filters and descaling tablets, averaged per drink. The default $1.10 is a planning figure, so change it to match what you buy.' },
      { q: 'Should I include my time?', a: 'It is not included. If you want to count it, add a value for the minutes each drink takes to the home cost per drink.' },
      { q: 'What if I keep buying cafe drinks as well?', a: 'Lower the drinks replaced per week to the number you will really make at home. Fewer drinks means a smaller weekly saving and a longer payback.' },
      { q: 'Does the machine last forever?', a: 'The page does not model lifespan or repairs. If you expect to replace parts, add that cost to the grinder and gear amount so it sits in the upfront figure.' },
    ],
    sources: [],
  },
  related: ['coffee-cost-per-cup', 'coffee-pod-vs-beans', 'smoothie-vs-cafe-savings', 'latte-factor'],
  examples: [
    // upfront 350 + 120 = 470; save 5.50 − 1.10 = 4.40; weekly 4.40 × 7 = 30.80; 470 ÷ 30.80 = 15.26 → 16 weeks;
    // first-year net 30.80 × 52 − 470 = 1,601.60 − 470 = 1,131.60.
    { values: { machine: 350, gear: 120, drinks: 7, cafe: 5.5, home: 1.1, weeks: 52 }, expect: { paybackWeeks: 16, upfront: 470, savePerDrink: 4.4, weekly: 30.8, net: 1131.6 }, tolerance: 1e-9 },
    // upfront 200; save 4 × 5 = 20 a week; 200 ÷ 20 = 10 exactly → 10 weeks; net 20 × 40 − 200 = 600.
    { values: { machine: 150, gear: 50, drinks: 5, cafe: 5, home: 1, weeks: 40 }, expect: { paybackWeeks: 10, weekly: 20, net: 600 }, tolerance: 1e-9 },
  ],
});
