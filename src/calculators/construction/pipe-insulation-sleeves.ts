import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'pipe-insulation-sleeves',
  title: 'Pipe Insulation Sleeves Needed',
  category: 'construction',
  description: 'Find how many foam pipe insulation sleeves to buy for your pipe runs, with a waste allowance for cuts and corners, plus the total cost and the leftover length.',
  keywords: ['pipe insulation calculator', 'how many pipe insulation sleeves', 'foam pipe insulation length', 'insulate pipes for winter', 'pipe sleeve quantity'],
  updated: '2026-11-30',
  inputs: [
    { id: 'length', label: 'Pipe length to cover', type: 'number', default: 38, min: 0, step: 1, suffix: 'ft', info: 'Total length of all the pipe runs you want to insulate, in feet.' },
    { id: 'sleeveLen', label: 'Sleeve length', type: 'number', default: 6, min: 1, step: 1, suffix: 'ft', info: 'Length of one sleeve. Foam sleeves are commonly sold in 6 ft lengths; check the package.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', default: 10, min: 0, max: 100, step: 1, suffix: '%', info: 'Extra for cuts, elbows and mistakes. 10% is a sensible starting point.' },
    { id: 'price', label: 'Price per sleeve (optional)', type: 'number', prefix: '$', default: 2.5, min: 0, step: 0.25, info: 'Leave at 0 to skip the cost.' },
  ],
  outputs: [
    { id: 'sleeves', label: 'Sleeves to buy', format: 'integer', primary: true, info: 'Pipe length × (1 + waste) ÷ sleeve length, rounded up.' },
    { id: 'bought', label: 'Insulation you will have', format: 'number', precision: 1, suffix: 'ft', info: 'Sleeves × sleeve length.' },
    { id: 'spare', label: 'Spare length', format: 'number', precision: 1, suffix: 'ft', info: 'Insulation bought minus the pipe length.' },
    { id: 'cost', label: 'Total cost', format: 'currency', info: 'Sleeves × price per sleeve.' },
  ],
  compute: (v) => {
    const L = num(v.length), s = num(v.sleeveLen), w = num(v.waste), p = num(v.price) ?? 0;
    if (L === null || s === null || w === null) return { sleeves: null };
    if (L <= 0) return { sleeves: null, error: 'Pipe length must be more than 0.' };
    if (s <= 0 || w < 0 || p < 0) return { sleeves: null, error: 'Sleeve length must be above 0, and waste and price cannot be negative.' };
    const need = L * (1 + w / 100);
    const sleeves = Math.ceil(need / s - 1e-9);
    const bought = sleeves * s;
    const spare = bought - L;
    const cost = sleeves * p;
    return {
      sleeves, bought, spare, cost,
      tone: 'ok',
      badge: `${sleeves} sleeves`,
      note: `${fmt(L)} ft of pipe plus ${fmt(w, 0)}% waste is ${fmt(need, 2)} ft, which takes ${sleeves} sleeves of ${fmt(s)} ft. You will have ${fmt(spare)} ft spare${p > 0 ? ` and spend ${money(cost)}` : ''}.`,
      chart: {
        type: 'bar',
        title: 'Length in feet',
        categories: ['Pipe', 'With waste', 'Bought'],
        series: [{ name: 'Feet', values: [L, need, bought] }],
        format: { format: 'number', precision: 1, suffix: ' ft' },
        highlight: 2,
      },
      steps: [
        `With waste = ${fmt(L)} ft × (1 + ${fmt(w, 0)}%) = ${fmt(need, 2)} ft`,
        `Sleeves = ${fmt(need, 2)} ÷ ${fmt(s)} = ${fmt(need / s, 2)}, rounded up to ${sleeves}`,
        `Bought = ${sleeves} × ${fmt(s)} ft = ${fmt(bought)} ft, spare ${fmt(spare)} ft`,
        ...(p > 0 ? [`Cost = ${sleeves} × ${money(p)} = ${money(cost)}`] : []),
      ],
    };
  },
  content: {
    formula: [
      'Length with waste = pipe length × (1 + waste %)',
      'Sleeves = length with waste ÷ sleeve length, rounded up',
      'Cost = sleeves × price per sleeve',
    ],
    body: [
      'Foam sleeves slip over a pipe and slow heat loss, which helps hot water stay warm and protects exposed cold pipes in a cold basement, crawl space or garage. Measure the runs you can reach, add them up, and this calculator tells you how many sleeves to buy.',
      'Example: 38 ft of pipe with 10% waste is 41.8 ft. With 6 ft sleeves that is 6.97, so you buy 7 sleeves, which gives 42 ft with 4 ft spare. At $2.50 each the total is $17.50.',
      'Check that the sleeve inner size matches your pipe diameter, and seal seams and joints with tape rated for the foam. Insulation slows freezing but does not stop it in a hard freeze, so keep exposed pipes warm or add heat cable if needed. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How many sleeves do I need for 38 ft of pipe?', a: 'With 10% waste that is 41.8 ft. At 6 ft per sleeve you need 7 sleeves, giving 42 ft in total.' },
      { q: 'How much waste should I allow?', a: '10% is a common allowance. Use more if the run has many elbows, tees or tight corners that need cut pieces.' },
      { q: 'Why does the calculator round up?', a: 'Sleeves are sold whole. Buying 6.97 sleeves is not possible, so it rounds up to 7.' },
      { q: 'Does insulation stop pipes freezing?', a: 'No. It slows heat loss, but a pipe in a very cold space can still freeze. See the heat cable calculator for the other option.' },
    ],
  },
  related: ['heat-cable-cost', 'faucet-drip-cost', 'caulk-tubes-needed', 'draft-sealing-payback'],
  examples: [
    // 38*1.10 = 41.8; /6 = 6.967 -> 7; bought 42; spare 4; cost 7*2.5 = 17.5
    { values: { length: 38, sleeveLen: 6, waste: 10, price: 2.5 }, expect: { sleeves: 7, bought: 42, spare: 4, cost: 17.5 }, tolerance: 1e-9 },
    // 30*1.0 = 30; /6 = 5 exactly -> 5; bought 30; spare 0; cost 5*3 = 15
    { values: { length: 30, sleeveLen: 6, waste: 0, price: 3 }, expect: { sleeves: 5, bought: 30, spare: 0, cost: 15 }, tolerance: 1e-9 },
  ],
});
