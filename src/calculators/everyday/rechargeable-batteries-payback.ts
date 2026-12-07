import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'rechargeable-batteries-payback',
  title: 'Rechargeable vs Disposable Batteries',
  category: 'everyday',
  description: 'Are rechargeable AA or AAA batteries worth it? Enter your disposable spend to see payback in months, net saving and how long the charge cycles last.',
  keywords: ['rechargeable vs disposable batteries', 'are rechargeable batteries worth it', 'rechargeable battery payback', 'aa battery cost per year', 'eneloop savings'],
  updated: '2026-12-01',
  inputs: [
    { id: 'used', label: 'Disposable batteries used a year', type: 'number', default: 48, min: 1, step: 4, info: 'Count the AA or AAA cells you buy in a year. A remote takes 2, a toy 4.' },
    { id: 'disp', label: 'Disposable price each', type: 'number', prefix: '$', default: 0.6, min: 0, step: 0.05, info: 'What one disposable battery costs you.' },
    { id: 'count', label: 'Rechargeables you buy', type: 'number', default: 8, min: 1, step: 1, info: 'How many rechargeable cells you need to keep in rotation.' },
    { id: 'rech', label: 'Rechargeable price each', type: 'number', prefix: '$', default: 3.5, min: 0, step: 0.25, info: 'What one rechargeable cell costs.' },
    { id: 'charger', label: 'Charger price', type: 'number', prefix: '$', default: 15, min: 0, step: 1, info: 'Use 0 if you already own a charger.' },
    { id: 'cycles', label: 'Rated charge cycles', type: 'number', default: 500, min: 1, step: 50, info: 'Printed on the pack. Real life is often lower, so lower it to be careful.' },
    { id: 'years', label: 'Years to compare', type: 'number', default: 5, min: 1, step: 1, info: 'The period to compare over.' },
  ],
  outputs: [
    { id: 'net', label: 'Net saving over the period', format: 'currency', primary: true, info: 'Disposable cost over the period − upfront cost of rechargeables and charger.' },
    { id: 'dispYear', label: 'Disposables a year', format: 'currency', info: 'Batteries used × price each.' },
    { id: 'upfront', label: 'Upfront cost of rechargeables', format: 'currency', info: 'Rechargeables × price + charger.' },
    { id: 'payback', label: 'Payback', format: 'number', precision: 1, suffix: 'months', info: 'Upfront cost ÷ disposables a year × 12.' },
    { id: 'cycleYears', label: 'Charge cycles last about', format: 'number', precision: 1, suffix: 'years', info: 'Rechargeables × rated cycles ÷ batteries used a year.' },
  ],
  compute: (v) => {
    const u = num(v.used), d = num(v.disp), c = num(v.count), r = num(v.rech), g = num(v.charger), cy = num(v.cycles), y = num(v.years);
    if ([u, d, c, r, g, cy, y].some((x) => x === null)) return { net: null };
    if (u! < 1 || c! < 1 || cy! < 1 || y! < 1 || d! < 0 || r! < 0 || g! < 0) {
      return { net: null, error: 'Enter at least 1 battery, 1 cycle and 1 year, and prices of 0 or more.' };
    }
    const dispYear = u! * d!;
    if (dispYear <= 0) {
      return { net: null, error: 'Disposables are free here, so rechargeables cannot save anything. Enter a disposable price above 0.' };
    }
    const upfront = c! * r! + g!;
    const net = dispYear * y! - upfront;
    const payback = (upfront / dispYear) * 12;
    const cycleYears = (c! * cy!) / u!;
    return {
      net,
      dispYear,
      upfront,
      payback,
      cycleYears,
      tone: net >= 0 ? 'good' : 'warn',
      badge: net >= 0 ? `Pays back in ${fmt(+payback.toFixed(1))} months` : `Takes ${fmt(+payback.toFixed(1))} months to pay back`,
      chart: {
        type: 'bar',
        title: `Cost over ${fmt(y!)} years`,
        categories: ['Disposables', 'Rechargeables'],
        series: [{ name: 'Dollars', values: [+(dispYear * y!).toFixed(2), +upfront.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Disposables a year = ${fmt(u!)} × $${fmt(d!)} = $${fmt(+dispYear.toFixed(2))}`,
        `Upfront cost = ${fmt(c!)} × $${fmt(r!)} + $${fmt(g!)} = $${fmt(+upfront.toFixed(2))}`,
        `Payback = $${fmt(+upfront.toFixed(2))} ÷ $${fmt(+dispYear.toFixed(2))} × 12 = ${fmt(+payback.toFixed(1))} months`,
        `Net saving over ${fmt(y!)} years = $${fmt(+dispYear.toFixed(2))} × ${fmt(y!)} − $${fmt(+upfront.toFixed(2))} = $${fmt(+net.toFixed(2))}`,
        `Charge cycles last = ${fmt(c!)} × ${fmt(cy!)} ÷ ${fmt(u!)} = ${fmt(+cycleYears.toFixed(1))} years`,
      ],
      note: 'The electricity used to charge is tiny and is not counted. This assumes each recharge replaces one disposable battery. In practice rechargeables wear out or get lost sooner than the rated cycles, so treat the cycle figure as a ceiling.',
    };
  },
  content: {
    formula: [
      'Disposables a year = batteries used × price each',
      'Upfront cost = rechargeables × price each + charger price',
      'Payback months = upfront cost ÷ disposables a year × 12',
      'Net saving = disposables a year × years − upfront cost',
      'Charge cycles last (years) = rechargeables × rated cycles ÷ batteries used a year',
    ],
    body: [
      'Rechargeable batteries cost more at the start but each one can replace hundreds of disposables. This calculator compares what you spend now on disposables with the upfront cost of a set of rechargeables and a charger.',
      'The result depends mostly on how many batteries you really use. Count the cells in remotes, toys, controllers and flashlights over a year. Low-use items such as a wall clock rarely justify the switch.',
      'Everything runs in your browser and nothing is stored. To see how long a battery lasts in a device, try the battery runtime calculator.',
    ],
    sections: [],
    faq: [
      { q: 'What do I spend on disposables each year?', a: '48 batteries × $0.60 is $28.80 a year.' },
      { q: 'What does the rechargeable setup cost?', a: '8 cells × $3.50 plus a $15 charger is $43.' },
      { q: 'How long until it pays back?', a: '$43 ÷ $28.80 × 12 is about 17.9 months.' },
      { q: 'What is the net saving over 5 years?', a: '$28.80 × 5 − $43 is $101.' },
      { q: 'How long do the charge cycles last?', a: '8 cells × 500 cycles ÷ 48 batteries a year is about 83.3 years, so in practice other wear, not cycles, sets the limit.' },
    ],
    sources: [],
  },
  related: ['battery-runtime', 'cost-per-use', 'unit-price', 'toll-transponder-payback'],
  examples: [
    // disp/yr 48*.6=28.8; upfront 8*3.5+15=43; payback 43/28.8*12=17.9167; net 144-43=101; cycles 8*500/48=83.333
    { values: { used: 48, disp: 0.6, count: 8, rech: 3.5, charger: 15, cycles: 500, years: 5 }, expect: { dispYear: 28.8, upfront: 43, payback: 17.916666666666668, net: 101, cycleYears: 83.33333333333333 }, tolerance: 1e-6 },
    // disp/yr 120*.5=60; upfront 12*4+20=68; payback 13.6; net 180-68=112; cycles 12*300/120=30
    { values: { used: 120, disp: 0.5, count: 12, rech: 4, charger: 20, cycles: 300, years: 3 }, expect: { dispYear: 60, upfront: 68, payback: 13.6, net: 112, cycleYears: 30 }, tolerance: 1e-6 },
  ],
});
