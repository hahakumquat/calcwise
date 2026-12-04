import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'cleaning-service-cost-per-year',
  title: 'House Cleaner Cost Per Year Calculator',
  category: 'everyday',
  description: 'Work out what a house cleaning service costs per year with tip included, and what each hour of your time it frees up costs you.',
  keywords: ['is a house cleaner worth it', 'cleaning service cost per year', 'maid cost per hour saved', 'how much does a house cleaner cost a year'],
  updated: '2026-12-04',
  inputs: [
    { id: 'price', label: 'Price per visit', type: 'number', prefix: '$', default: 140, min: 0, step: 5, info: 'The quoted price for one visit, before any tip.' },
    { id: 'tip', label: 'Tip', type: 'number', default: 15, min: 0, step: 1, suffix: '%', info: 'Tip as a percent of the price.' },
    { id: 'visits', label: 'Visits per year', type: 'number', default: 26, min: 0, step: 1, info: 'Every two weeks is 26.' },
    { id: 'hours', label: 'Hours saved per visit', type: 'number', default: 3, min: 0.5, step: 0.5, info: 'Time you would spend cleaning yourself.' },
  ],
  outputs: [
    { id: 'perHour', label: 'Cost per hour freed', format: 'currency', primary: true, info: 'Yearly cost ÷ hours freed.' },
    { id: 'perYear', label: 'Cost per year', format: 'currency', info: 'Visits × cost per visit.' },
    { id: 'perVisit', label: 'Cost per visit with tip', format: 'currency', info: 'Price × (1 + tip).' },
    { id: 'hoursYear', label: 'Hours freed per year', format: 'number', precision: 1, suffix: 'hours', info: 'Visits × hours saved.' },
  ],
  compute: (v) => {
    const p = num(v.price), t = num(v.tip), n = num(v.visits), h = num(v.hours);
    if ([p, t, n, h].some((x) => x === null)) return { perHour: null };
    if ((p as number) < 0 || (t as number) < 0 || (n as number) < 0 || (h as number) <= 0) return { perHour: null, error: 'Hours saved must be above zero and other values cannot be negative.' };
    const P = p as number, T = t as number, N = n as number, Hh = h as number;
    const perVisit = P * (1 + T / 100);
    const perYear = N * perVisit;
    const hoursYear = N * Hh;
    if (hoursYear === 0) return { perHour: null, perYear, perVisit, hoursYear, error: 'Enter at least one visit per year.' };
    const perHour = perYear / hoursYear;
    return {
      perHour, perYear, perVisit, hoursYear,
      tone: 'good',
      chart: { type: 'bar' as const, title: 'Cost per year by how often they come', categories: ['Monthly', 'Every 2 weeks', 'Weekly'], series: [{ name: 'Per year', values: [12 * perVisit, 26 * perVisit, 52 * perVisit] }], format: { format: 'currency' as const }, highlight: 1 },
      badge: `$${fmt(perHour)} for each hour freed`,
      note: 'Compare this with what an hour of your time is worth to you. If you would earn or enjoy more than this per hour, the service pays off in time.',
      steps: [
        `Per visit = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perVisit)}`,
        `Per year = ${fmt(N, 0)} × $${fmt(perVisit)} = $${fmt(perYear)}`,
        `Per hour = $${fmt(perYear)} ÷ ${fmt(hoursYear, 1)} hours = $${fmt(perHour)}`,
      ],
    };
  },
  content: {
    formula: ['Cost per visit = price × (1 + tip %)', 'Cost per year = visits × cost per visit', 'Cost per hour freed = cost per year ÷ (visits × hours saved)'],
    body: [
      'A cleaning service is easier to judge once it is a yearly total and a price per hour of your time. This calculator gives you both.',
      'Whether it is worth it depends on how you value an hour. The number is a yardstick, not a verdict.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a house cleaner cost per year?', a: 'With the defaults, $140 plus a 15% tip is $161 a visit, and 26 visits cost $4,186 a year.' },
      { q: 'How many hours does that free?', a: '26 visits × 3 hours = 78 hours.' },
      { q: 'What is the cost per hour?', a: '$4,186 ÷ 78 = $53.67 per hour freed.' },
      { q: 'Is it worth it?', a: 'Compare $53.67 with the value you place on an hour of your own time.' },
    ],
  },
  related: ['diy-vs-hire', 'real-hourly-wage', 'lawn-mowing-diy-vs-service', 'subscription-cost'],
  examples: [
    // visit 140*1.15=161; year 26*161=4186; hours 78; perHour 4186/78=53.6667
    { values: { price: 140, tip: 15, visits: 26, hours: 3 }, expect: { perVisit: 161, perYear: 4186, hoursYear: 78, perHour: 53.6667 }, tolerance: 1e-3 },
  ],
});
