import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const BAG_LB = 50;

export default defineCalculator({
  slug: 'driveway-salt-needed',
  title: 'Driveway Salt Needed Calculator',
  category: 'everyday',
  description: 'Estimate how much rock salt your driveway needs per application and per winter, how many 50 lb bags to buy, and what the season will cost.',
  keywords: ['driveway salt calculator', 'how much rock salt for driveway', 'rock salt per season', 'how many bags of salt', 'winter salt cost'],
  updated: '2026-12-02',
  inputs: [
    { id: 'length', label: 'Driveway length', type: 'number', default: 40, min: 0, step: 1, suffix: 'ft', info: 'Length of the area you will treat.' },
    { id: 'width', label: 'Driveway width', type: 'number', default: 12, min: 0, step: 0.5, suffix: 'ft', info: 'Width of the area you will treat.' },
    { id: 'rate', label: 'Application rate', type: 'number', default: 4, min: 0, step: 0.5, suffix: 'lb per 1,000 sq ft', info: 'Rock salt guidance is typically a few pounds per 1,000 sq ft, but check the rate printed on your bag.' },
    { id: 'apps', label: 'Applications per season', type: 'number', default: 8, min: 0, step: 1, info: 'How many times you expect to salt over the winter.' },
    { id: 'price', label: 'Price per 50 lb bag', type: 'number', default: 9, min: 0, step: 0.5, prefix: '$', info: 'What one 50 lb bag costs.' },
  ],
  outputs: [
    { id: 'seasonLb', label: 'Salt per season', format: 'number', precision: 2, suffix: 'lb', primary: true, info: 'Pounds per application × applications per season.' },
    { id: 'area', label: 'Driveway area', format: 'number', precision: 0, suffix: 'sq ft', info: 'Length × width.' },
    { id: 'perApp', label: 'Salt per application', format: 'number', precision: 2, suffix: 'lb', info: 'Area ÷ 1,000 × rate.' },
    { id: 'bags', label: 'Bags needed', format: 'integer', info: 'Season pounds ÷ 50, rounded up to whole bags.' },
    { id: 'cost', label: 'Season cost', format: 'currency', info: 'Whole bags × price per bag.' },
  ],
  compute: (v) => {
    const l = num(v.length), w = num(v.width), r = num(v.rate), a = num(v.apps), p = num(v.price);
    if (l === null || w === null || r === null || a === null || p === null) return { seasonLb: null, note: 'Fill in every field.' };
    if (l < 0 || w < 0 || r < 0 || a < 0 || p < 0) return { seasonLb: null, error: 'Values cannot be negative.' };
    const area = l * w;
    const perApp = (area / 1000) * r;
    const seasonLb = perApp * a;
    const bags = Math.ceil(seasonLb / BAG_LB - 1e-9);
    const cost = bags * p;
    return {
      seasonLb, area, perApp, bags, cost,
      tone: 'ok',
      badge: `${bags} ${bags === 1 ? 'bag' : 'bags'} for the season`,
      note: `A ${l} × ${w} ft driveway is ${area} sq ft. At ${r} lb per 1,000 sq ft that is ${perApp.toFixed(2)} lb a time and ${seasonLb.toFixed(2)} lb over ${a} applications, so ${bags} ${bags === 1 ? 'bag' : 'bags'} costing ${money(cost)}.`,
      chart: { type: 'bar', title: 'Salt used (lb)', categories: ['Per application', 'Per season'], series: [{ name: 'Pounds of salt', values: [+perApp.toFixed(2), +seasonLb.toFixed(2)] }], format: { format: 'number', precision: 2 }, highlight: 1 },
      steps: [
        `Area = ${l} × ${w} = ${area} sq ft`,
        `Per application = ${area} ÷ 1,000 × ${r} = ${perApp.toFixed(2)} lb`,
        `Season = ${perApp.toFixed(2)} × ${a} = ${seasonLb.toFixed(2)} lb, so ${bags} bags × ${money(p)} = ${money(cost)}`,
      ],
    };
  },
  content: {
    formula: ['Area = length × width', 'Pounds per application = area ÷ 1,000 × rate', 'Bags = ceiling(pounds per application × applications ÷ 50)', 'Cost = bags × price per bag'],
    body: [
      'Salt is cheap per bag but easy to over-spread. Enter your driveway size, the application rate and how many times you expect to salt, and the calculator gives pounds per application, pounds per season and the bags to buy.',
      'A 40 by 12 ft driveway is 480 sq ft. At 4 lb per 1,000 sq ft, each application takes 1.92 lb. Eight applications use 15.36 lb, which rounds up to one 50 lb bag at $9.00.',
      'The 4 lb rate is a placeholder. Use the rate on your product label, since products and conditions differ. Rock salt also stops working in very cold weather. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much salt do I need for a driveway?', a: 'A 40 by 12 ft driveway is 480 sq ft. At 4 lb per 1,000 sq ft that is 1.92 lb per application.' },
      { q: 'How much salt will I use in a season?', a: 'At 1.92 lb per application and 8 applications, you use 15.36 lb over the season.' },
      { q: 'How many bags of salt should I buy?', a: '15.36 lb is less than one 50 lb bag, so you need 1 bag, costing $9.00 at $9 per bag.' },
    ],
    sources: [],
  },
  related: ['ice-melt-coverage', 'snow-removal-payback', 'snow-blower-time-fuel', 'moving-boxes-needed'],
  examples: [
    // 40*12 = 480; 480/1000*4 = 1.92; *8 = 15.36; ceil(15.36/50) = 1; 1*9 = 9
    { values: { length: 40, width: 12, rate: 4, apps: 8, price: 9 }, expect: { area: 480, perApp: 1.92, seasonLb: 15.36, bags: 1, cost: 9 }, tolerance: 1e-9 },
    // 100*20 = 2000; 2*5 = 10 lb; *10 = 100 lb; 100/50 = 2 bags exactly; 2*12 = 24
    { values: { length: 100, width: 20, rate: 5, apps: 10, price: 12 }, expect: { area: 2000, perApp: 10, seasonLb: 100, bags: 2, cost: 24 }, tolerance: 1e-9 },
  ],
});
