import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'snack-habit-cost-per-year',
  title: 'Snack Habit Cost Per Year Calculator',
  category: 'everyday',
  description: 'See what your daily snack or vending machine habit costs per year, and how much you would save by packing your own snacks from home.',
  keywords: ['snack habit cost per year', 'vending machine cost per year', 'how much do snacks cost a year', 'pack snacks vs buy savings'],
  updated: '2026-12-04',
  inputs: [
    { id: 'snacks', label: 'Snacks bought per day', type: 'number', default: 2, min: 0, step: 1, info: 'On the days you buy them.' },
    { id: 'price', label: 'Price each', type: 'number', prefix: '$', default: 2.25, min: 0, step: 0.05, info: 'What you pay per snack.' },
    { id: 'days', label: 'Days per week', type: 'number', default: 5, min: 0, max: 7, step: 1, info: 'Days a week you buy snacks.' },
    { id: 'weeks', label: 'Weeks per year', type: 'number', default: 48, min: 0, max: 52, step: 1, info: 'Subtract holidays and weeks away.' },
    { id: 'home', label: 'Cost each if packed from home', type: 'number', prefix: '$', default: 0.6, min: 0, step: 0.05, info: 'Your own cost per snack from a bulk pack.' },
  ],
  outputs: [
    { id: 'perYear', label: 'Cost per year buying', format: 'currency', primary: true, info: 'Snacks × price × days × weeks.' },
    { id: 'homeYear', label: 'Cost per year packing your own', format: 'currency', info: 'Snacks × home cost × days × weeks.' },
    { id: 'saving', label: 'Saving per year', format: 'currency', info: 'Buying cost minus packing cost.' },
    { id: 'savingMonth', label: 'Saving per month', format: 'currency', info: 'Saving per year ÷ 12.' },
  ],
  compute: (v) => {
    const s = num(v.snacks), p = num(v.price), d = num(v.days), w = num(v.weeks), h = num(v.home);
    if ([s, p, d, w, h].some((x) => x === null)) return { perYear: null };
    const S = s as number, P = p as number, D = d as number, W = w as number, H = h as number;
    if ([S, P, D, W, H].some((x) => x < 0)) return { perYear: null, error: 'Values cannot be negative.' };
    const count = S * D * W;
    const perYear = count * P;
    const homeYear = count * H;
    const saving = perYear - homeYear;
    return {
      perYear, homeYear, saving, savingMonth: saving / 12,
      tone: saving >= 0 ? 'good' : 'ok',
      chart: { type: 'bar' as const, title: 'Cost per year', categories: ['Buying', 'Packing your own'], series: [{ name: 'Per year', values: [perYear, homeYear] }], format: { format: 'currency' as const }, highlight: 0 },
      badge: `$${fmt(saving)} a year difference`,
      note: 'Small purchases add up. Whether the convenience is worth it is your call.',
      steps: [
        `Snacks per year = ${fmt(S, 0)} × ${fmt(D, 0)} × ${fmt(W, 0)} = ${fmt(count, 0)}`,
        `Buying = ${fmt(count, 0)} × $${fmt(P)} = $${fmt(perYear)}`,
        `Packing = ${fmt(count, 0)} × $${fmt(H)} = $${fmt(homeYear)}`,
        `Saving = $${fmt(perYear)} - $${fmt(homeYear)} = $${fmt(saving)}`,
      ],
    };
  },
  content: {
    formula: ['Cost per year = snacks per day × price × days per week × weeks', 'Saving = buying cost - cost of packing your own'],
    body: [
      'A couple of snacks a day feels like nothing. Multiplied across a working year it is a real number, and this calculator shows it next to what the same snacks cost from a bulk pack at home.',
      'Prices are your own. The point is to see the total, not to tell you what to eat.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a snack habit cost per year?', a: 'With the defaults, 2 snacks at $2.25, 5 days a week for 48 weeks is 480 snacks, so $1,080 a year.' },
      { q: 'How much would packing my own cost?', a: '480 snacks at $0.60 each is $288 a year.' },
      { q: 'What is the saving?', a: '$1,080 - $288 = $792 a year, or $66 a month.' },
      { q: 'Does it count the time to pack snacks?', a: 'No. It only compares what you pay for the snacks.' },
    ],
  },
  related: ['latte-factor', 'coffee-cost-per-cup', 'subscription-cost', 'supplement-cost-per-year'],
  examples: [
    // 2*5*48=480; 480*2.25=1080; 480*0.6=288; saving 792; month 66
    { values: { snacks: 2, price: 2.25, days: 5, weeks: 48, home: 0.6 }, expect: { perYear: 1080, homeYear: 288, saving: 792, savingMonth: 66 }, tolerance: 1e-6 },
  ],
});
