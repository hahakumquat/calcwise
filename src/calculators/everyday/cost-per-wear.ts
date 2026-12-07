import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'cost-per-wear',
  title: 'Cost Per Wear Calculator',
  category: 'everyday',
  description: 'Work out what a clothing item really costs each time you wear it, including cleaning, and how many wears bring it down to a target price.',
  keywords: ['cost per wear calculator', 'cost per wear formula', 'is it worth buying clothes', 'cost per wear shoes', 'how many wears to break even'],
  updated: '2026-12-04',
  inputs: [
    { id: 'price', label: 'Purchase price', type: 'number', prefix: '$', default: 120, min: 0, step: 5, info: 'What you paid, including tax.' },
    { id: 'resale', label: 'Resale value at the end', type: 'number', prefix: '$', default: 0, min: 0, step: 5, info: 'What you could sell it for later. Leave at 0 if you will not resell.' },
    { id: 'wears', label: 'Times you expect to wear it', type: 'number', default: 40, min: 1, step: 1, info: 'Your honest estimate over its whole life.' },
    { id: 'care', label: 'Cleaning cost per wear', type: 'number', prefix: '$', default: 0.5, min: 0, step: 0.1, info: 'Laundry or dry cleaning, averaged per wear.' },
    { id: 'target', label: 'Target cost per wear', type: 'number', prefix: '$', default: 2, min: 0, step: 0.25, info: 'The price per wear you would call good value.' },
  ],
  outputs: [
    { id: 'cpw', label: 'Cost per wear', format: 'currency', primary: true, info: '(Price − resale) ÷ wears + cleaning per wear.' },
    { id: 'total', label: 'Total cost of owning', format: 'currency', info: 'Price − resale + cleaning over all wears.' },
    { id: 'needed', label: 'Wears to hit your target', format: 'integer', info: 'Rounded up. Blank if the target is no higher than the cleaning cost.' },
  ],
  compute: (v) => {
    const p = num(v.price), r = num(v.resale), w = num(v.wears), c = num(v.care), t = num(v.target);
    if ([p, r, w, c, t].some((x) => x === null)) return { cpw: null };
    const P = p as number, R = r as number, W = w as number, C = c as number, T = t as number;
    if (P < 0 || R < 0 || C < 0 || T < 0) return { cpw: null, error: 'Enter amounts of zero or more.' };
    if (W < 1) return { cpw: null, error: 'Wear it at least once.' };
    if (R > P) return { cpw: null, error: 'Resale value cannot be higher than the price.' };
    const net = P - R;
    const cpw = net / W + C;
    const total = net + C * W;
    const needed = T > C ? Math.ceil(net / (T - C) - 1e-9) : null;
    return {
      cpw, total, needed,
      tone: cpw <= T ? 'good' : 'warn',
      badge: cpw <= T ? 'At or under your target' : 'Above your target',
      chart: { type: 'bar' as const, title: 'Cost per wear by number of wears', categories: ['Half as many', 'Your estimate', 'Twice as many'], series: [{ name: 'Per wear', values: [+(net / (W / 2) + C).toFixed(2), +cpw.toFixed(2), +(net / (W * 2) + C).toFixed(2)] }], format: { format: 'currency' as const }, highlight: 1 },
      note: needed === null ? 'Your target is no higher than the cleaning cost, so no number of wears can reach it.' : 'Wear counts are guesses; wear less than planned and the real number is higher.',
      steps: [
        `Net price = $${fmt(P)} − $${fmt(R)} = $${fmt(net)}`,
        `Cost per wear = $${fmt(net)} ÷ ${fmt(W, 0)} + $${fmt(C)} = $${fmt(cpw)}`,
        needed === null ? 'Target is at or below cleaning cost, so there is no break-even wear count' : `Wears for target = $${fmt(net)} ÷ ($${fmt(T)} − $${fmt(C)}) = ${fmt(net / (T - C), 2)}, rounded up to ${needed}`,
      ],
    };
  },
  content: {
    formula: ['Cost per wear = (price − resale value) ÷ wears + cleaning cost per wear', 'Wears for a target = (price − resale) ÷ (target − cleaning per wear), rounded up'],
    body: [
      'Cost per wear turns a price tag into something comparable. A $120 jacket worn 40 times costs less per use than a $30 top worn twice, and this calculator shows it.',
      'It adds cleaning and subtracts any resale value, so the number is closer to what the item really costs you. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the cost per wear of a $120 jacket worn 40 times?', a: '$120 ÷ 40 is $3.00, plus $0.50 of cleaning per wear, so $3.50 per wear.' },
      { q: 'How many wears get it to $2 per wear?', a: 'The jacket needs $120 ÷ ($2.00 − $0.50) = 80 wears.' },
      { q: 'Should I count resale value?', a: 'Only if you will really sell the item. Otherwise leave it at 0.' },
      { q: 'Does a low cost per wear mean I should buy it?', a: 'No. It only helps if you will actually wear it that often.' },
    ],
  },
  related: ['cost-per-use', 'laundry-cost', 'subscription-cost', 'price-per-piece'],
  examples: [
    // (120-0)/40+0.5=3.5; total 120+20=140; 120/(2-.5)=80
    { values: { price: 120, resale: 0, wears: 40, care: 0.5, target: 2 }, expect: { cpw: 3.5, total: 140, needed: 80 }, tolerance: 1e-6 },
    // net 160; 160/50+0=3.2; total 160; 160/4=40
    { values: { price: 200, resale: 40, wears: 50, care: 0, target: 4 }, expect: { cpw: 3.2, total: 160, needed: 40 }, tolerance: 1e-6 },
  ],
});
