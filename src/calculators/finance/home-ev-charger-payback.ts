import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'home-ev-charger-payback',
  title: 'Home EV Charger Payback Calculator',
  category: 'finance',
  description: 'Find how long a home EV charger takes to pay for itself by comparing your home electricity price with public charging for the miles you drive each year.',
  keywords: ['is a home charger worth it', 'home ev charger payback', 'home vs public charging cost', 'ev charger install cost payback', 'level 2 charger worth it'],
  updated: '2026-12-04',
  inputs: [
    { id: 'install', label: 'Charger and install cost', type: 'number', prefix: '$', default: 1800, min: 0, step: 50, info: 'The quote for the charger plus installation, after any rebate you are sure of.' },
    { id: 'miles', label: 'Miles driven per year', type: 'number', default: 12000, min: 1, step: 500, info: 'Your yearly mileage.' },
    { id: 'eff', label: 'Efficiency', type: 'number', default: 3.5, min: 0.1, step: 0.1, suffix: 'mi/kWh', info: 'Miles per kWh for your car, as a real-world average.' },
    { id: 'home', label: 'Home electricity price', type: 'number', prefix: '$', default: 0.16, min: 0, step: 0.01, suffix: '/kWh', info: 'From your bill. Use your overnight rate if you have one.' },
    { id: 'pub', label: 'Public charging price', type: 'number', prefix: '$', default: 0.45, min: 0, step: 0.01, suffix: '/kWh', info: 'What you pay at the public chargers you would otherwise use.' },
  ],
  outputs: [
    { id: 'payback', label: 'Years to pay back the charger', format: 'number', precision: 2, suffix: 'years', primary: true, info: 'Install cost ÷ yearly saving. Empty if home charging is not cheaper.' },
    { id: 'months', label: 'Payback in months', format: 'integer', suffix: 'months', info: 'Payback years × 12, rounded up.' },
    { id: 'saving', label: 'Saving per year', format: 'currency', info: 'kWh per year × (public price − home price).' },
    { id: 'kwh', label: 'Energy used per year', format: 'number', precision: 2, suffix: 'kWh', info: 'Miles ÷ efficiency.' },
  ],
  compute: (v) => {
    const c = num(v.install), mi = num(v.miles), e = num(v.eff), h = num(v.home), p = num(v.pub);
    if ([c, mi, e, h, p].some((x) => x === null)) return { payback: null };
    if ((c as number) < 0 || (mi as number) <= 0 || (e as number) <= 0 || (h as number) < 0 || (p as number) < 0) return { payback: null, error: 'Miles and efficiency must be above zero, and costs cannot be negative.' };
    const C = c as number, M = mi as number, E = e as number, H = h as number, P = p as number;
    const kwh = M / E;
    const homeCost = kwh * H;
    const pubCost = kwh * P;
    const saving = pubCost - homeCost;
    if (saving <= 0) {
      return {
        payback: null, months: null, saving, kwh,
        tone: 'bad', badge: 'Home charging does not save money here',
        note: 'At these prices home charging costs as much as or more than public charging, so the charger never pays back through energy savings.',
      };
    }
    const payback = C / saving;
    const months = Math.ceil(payback * 12 - 1e-9);
    return {
      payback, months, saving, kwh,
      tone: payback <= 5 ? 'good' : 'warn',
      badge: `Pays back in ${fmt(payback)} years`,
      note: `Charging at home costs $${fmt(homeCost)} a year against $${fmt(pubCost)} in public, saving $${fmt(saving)}. This assumes all your charging moves home.`,
      chart: {
        type: 'bar' as const,
        title: 'Charging cost per year',
        categories: ['Home', 'Public'],
        series: [{ name: 'Per year', values: [homeCost, pubCost] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Energy = ${fmt(M, 0)} ÷ ${fmt(E, 1)} = ${fmt(kwh)} kWh a year`,
        `Home = ${fmt(kwh)} × $${fmt(H)} = $${fmt(homeCost)}; public = ${fmt(kwh)} × $${fmt(P)} = $${fmt(pubCost)}`,
        `Saving = $${fmt(saving)} a year; payback = $${fmt(C, 0)} ÷ $${fmt(saving)} = ${fmt(payback)} years`,
      ],
    };
  },
  content: {
    formula: [
      'Energy per year (kWh) = miles ÷ efficiency',
      'Saving = kWh × (public price − home price)',
      'Payback years = install cost ÷ saving',
    ],
    body: [
      'A home charger costs money up front and saves money on every mile after that, because home electricity is usually much cheaper than public fast charging. This calculator divides the install cost by the yearly saving.',
      'It assumes all your charging moves to home. If you still use public chargers for part of it, the saving is smaller and payback is longer. Time-of-use rates and rebates change the answer, so enter your own numbers.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is a home EV charger worth it?', a: 'It is when the yearly saving over public charging repays the install within the years you will own it. With the defaults the saving is $994.29 a year, so a $1,800 install pays back in 1.81 years.' },
      { q: 'How is the saving calculated?', a: '12,000 ÷ 3.5 = 3,428.57 kWh a year. Home costs $548.57 at $0.16 and public costs $1,542.86 at $0.45, a gap of $994.29.' },
      { q: 'What if I charge at public stations sometimes?', a: 'Lower the miles to the share you would move home. The saving and payback scale with it.' },
      { q: 'Does it include the car\'s purchase or rebates?', a: 'No. Subtract any rebate you are sure of from the install cost before entering it.' },
    ],
  },
  related: ['ev-vs-gas-cost', 'ev-charging-time', 'hybrid-vs-gas-payback', 'solar-payback', 'payback-period'],
  examples: [
    // kwh 12000/3.5=3428.5714; home 548.5714; public 1542.8571; saving 994.2857; payback 1800/994.2857=1.8103; months ceil(21.72)=22
    { values: { install: 1800, miles: 12000, eff: 3.5, home: 0.16, pub: 0.45 }, expect: { kwh: 3428.5714, saving: 994.2857, payback: 1.8103, months: 22 }, tolerance: 1e-3 },
  ],
});
