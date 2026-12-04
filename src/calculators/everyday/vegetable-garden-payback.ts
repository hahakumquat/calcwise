import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'vegetable-garden-payback',
  title: 'Vegetable Garden Payback Calculator',
  category: 'everyday',
  description: 'Is a vegetable garden worth it? Enter setup cost, yearly supplies, harvest weight and store price to see the seasons needed to break even.',
  keywords: ['is a vegetable garden worth it', 'vegetable garden payback', 'garden cost vs grocery savings', 'home garden break even'],
  updated: '2026-12-04',
  inputs: [
    { id: 'setup', label: 'One-time setup cost', type: 'number', prefix: '$', default: 250, min: 0, step: 10, info: 'Raised bed, soil and tools.' },
    { id: 'supplies', label: 'Supplies per season', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'Seeds, plants, fertiliser and water.' },
    { id: 'harvest', label: 'Harvest per season', type: 'number', default: 80, min: 0, step: 5, suffix: 'lb', info: 'Pounds of produce you actually eat.' },
    { id: 'price', label: 'Store price per lb', type: 'number', prefix: '$', default: 2.5, min: 0, step: 0.1, info: 'What the same produce costs at the store.' },
    { id: 'seasons', label: 'Seasons to project', type: 'number', default: 5, min: 1, max: 30, step: 1, info: 'How many seasons to total up.' },
  ],
  outputs: [
    { id: 'payback', label: 'Seasons to break even', format: 'text', primary: true, info: 'Setup cost ÷ net saving per season.' },
    { id: 'value', label: 'Harvest value per season', format: 'currency', info: 'Pounds × store price.' },
    { id: 'net', label: 'Net saving per season', format: 'currency', info: 'Harvest value minus supplies.' },
    { id: 'netTotal', label: 'Net over the projection', format: 'currency', info: 'Seasons × net saving minus setup.' },
  ],
  compute: (v) => {
    const vals = [num(v.setup), num(v.supplies), num(v.harvest), num(v.price), num(v.seasons)];
    if (vals.some((x) => x === null)) return { payback: null };
    const [s, u, h, p, n] = vals as number[];
    if (s < 0 || u < 0 || h < 0 || p < 0 || n < 1) return { payback: null, error: 'Seasons must be at least 1 and values cannot be negative.' };
    const value = h * p;
    const net = value - u;
    const netTotal = n * net - s;
    const payback = net > 0 ? s / net : null;
    const seasonsText = net <= 0 ? 'Never pays back' : `${fmt(payback as number)} seasons`;
    const cats = Array.from({ length: Math.min(n, 10) }, (_, i) => `Season ${i + 1}`);
    return {
      payback: seasonsText, value, net, netTotal,
      tone: netTotal >= 0 ? 'good' : 'warn',
      chart: { type: 'bar' as const, title: 'Cumulative net (after setup)', categories: cats, series: [{ name: 'Net', values: cats.map((_, i) => (i + 1) * net - s) }], format: { format: 'currency' as const } },
      badge: seasonsText,
      note: 'Only counts produce you would otherwise buy. Not counted: your time, or the value of fresher produce.',
      steps: [
        `Harvest value = ${fmt(h, 0)} lb × $${fmt(p)} = $${fmt(value)}`,
        `Net per season = $${fmt(value)} - $${fmt(u)} = $${fmt(net)}`,
        net > 0 ? `Payback = $${fmt(s)} ÷ $${fmt(net)} = ${fmt(payback as number)} seasons` : 'Net per season is zero or negative, so setup is never recovered.',
        `Over ${fmt(n, 0)} seasons = ${fmt(n, 0)} × $${fmt(net)} - $${fmt(s)} = $${fmt(netTotal)}`,
      ],
    };
  },
  content: {
    formula: ['Harvest value = pounds × store price', 'Net per season = harvest value - supplies', 'Seasons to break even = setup cost ÷ net per season'],
    body: [
      'A garden has a one-time setup cost and a yearly running cost, against produce you would otherwise buy. This calculator shows how many seasons it takes to come out ahead.',
      'Harvest weight and store price are your own estimates, and only produce you actually eat should count. Your time is not included.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is a vegetable garden worth it?', a: 'With the defaults, 80 lb at $2.50 is $200 of produce, $140 net after $60 supplies.' },
      { q: 'How long to break even?', a: '$250 ÷ $140 = 1.79 seasons.' },
      { q: 'What if supplies cost more than the harvest?', a: 'The calculator says it never pays back, since each season loses money.' },
      { q: 'Is my time counted?', a: 'No. Only money is compared.' },
    ],
  },
  related: ['raised-bed-soil', 'plants-needed-for-bed', 'diy-vs-hire'],
  examples: [
    // value 80*2.5=200; net 140; payback 250/140=1.7857; 5*140-250=450
    { values: { setup: 250, supplies: 60, harvest: 80, price: 2.5, seasons: 5 }, expect: { payback: '1.79 seasons', value: 200, net: 140, netTotal: 450 }, tolerance: 1e-6 },
    // value 20; net -40 -> never
    { values: { setup: 250, supplies: 60, harvest: 8, price: 2.5, seasons: 5 }, expect: { payback: 'Never pays back' } },
  ],
});
