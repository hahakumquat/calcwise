import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'storage-unit-break-even',
  title: 'Storage Unit vs Sell and Replace Calculator',
  category: 'everyday',
  description: 'Find the month where renting a storage unit costs more than selling your stuff now and buying it again later, with the total saved by selling.',
  keywords: ['is my storage unit worth it', 'storage unit vs selling', 'self storage break even', 'sell and rebuy furniture', 'storage unit cost calculator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'rent', label: 'Monthly rent', type: 'number', default: 120, min: 0.01, step: 5, prefix: '$', info: 'What the unit costs each month. Fold insurance in here if you pay it. Use the normal rate after any promo month.' },
    { id: 'months', label: 'Months you would keep it', type: 'number', default: 12, min: 1, step: 1, info: 'How long the items would sit in storage before you need them again.' },
    { id: 'fee', label: 'Move-in fee and lock', type: 'number', default: 30, min: 0, step: 5, prefix: '$', info: 'One-off costs to start the rental, such as admin fee and a lock.' },
    { id: 'sale', label: 'What the items would sell for', type: 'number', default: 800, min: 0, step: 50, prefix: '$', info: 'Realistic resale proceeds after fees, not the original price.' },
    { id: 'replace', label: 'What replacing them later would cost', type: 'number', default: 1500, min: 0, step: 50, prefix: '$', info: 'What you would pay to buy equivalent items again when you need them.' },
  ],
  outputs: [
    { id: 'breakEven', label: 'Break-even', format: 'number', precision: 1, primary: true, suffix: 'months', info: '(Replace cost minus sale proceeds minus move-in fee) ÷ monthly rent. Past this point storage costs more than selling and replacing.' },
    { id: 'storageCost', label: 'Storage cost over your stay', format: 'currency', info: 'Rent × months + move-in fee.' },
    { id: 'sellCost', label: 'Sell and replace cost', format: 'currency', info: 'Replacement cost minus sale proceeds.' },
    { id: 'savings', label: 'Saved by the cheaper option', format: 'currency', info: 'The gap between the two costs over your stay.' },
    { id: 'cheaper', label: 'Cheaper option', format: 'text', info: 'Which choice costs less over the months you entered.' },
  ],
  compute: (v) => {
    const r = num(v.rent), m = num(v.months), f = num(v.fee), s = num(v.sale), p = num(v.replace);
    if (r === null || m === null || f === null || s === null || p === null || r <= 0 || m <= 0 || f < 0 || s < 0 || p < 0) return { breakEven: null };
    const storageCost = r * m + f;
    const sellCost = p - s;
    const breakEven = Math.max(0, (sellCost - f) / r);
    const diff = storageCost - sellCost;
    const sellWins = diff > 0;
    const horizon = Math.max(12, Math.ceil(m), Math.ceil(breakEven) + 2);
    const x: number[] = [];
    for (let i = 0; i <= horizon; i++) x.push(i);
    return {
      breakEven, storageCost, sellCost,
      savings: Math.abs(diff),
      cheaper: diff === 0 ? 'Equal' : sellWins ? 'Sell and replace' : 'Keep the storage unit',
      tone: sellWins ? 'good' : 'ok',
      badge: sellWins ? `Selling saves $${fmt(diff, 0)}` : diff === 0 ? 'Equal' : `Storage saves $${fmt(-diff, 0)}`,
      note: 'Ignores insurance unless you add it to the rent, and promo first-month rates. Sentimental value is not in the maths.',
      chart: {
        type: 'line',
        title: 'Cumulative cost: storage vs sell and replace',
        x,
        xLabel: 'Months',
        yFormat: { format: 'currency' },
        series: [
          { name: 'Storage unit', values: x.map((i) => r * i + f) },
          { name: 'Sell and replace', values: x.map(() => sellCost) },
        ],
        markers: breakEven <= horizon && breakEven > 0 ? [{ x: +breakEven.toFixed(2), label: 'Break-even' }] : undefined,
      },
      steps: [
        `Storage = $${fmt(r)} × ${m} + $${fmt(f)} = $${fmt(storageCost)}`,
        `Sell and replace = $${fmt(p)} − $${fmt(s)} = $${fmt(sellCost)}`,
        `Break-even = ($${fmt(sellCost)} − $${fmt(f)}) ÷ $${fmt(r)} = ${fmt(breakEven)} months`,
      ],
    };
  },
  content: {
    formula: ['Storage cost = monthly rent × months + move-in fee', 'Sell and replace cost = replacement cost − sale proceeds', 'Break-even months = (sell and replace cost − move-in fee) ÷ monthly rent'],
    body: [
      'Storage is a running cost, while selling and buying again is a one-off. The break-even month is when the rent you have paid catches up with what you would lose by selling cheap and rebuying at full price.',
      'Example: rent $120, 12 months, $30 to start. Storage costs 120 × 12 + 30 = $1,470. Selling for $800 and replacing for $1,500 costs $700. Break-even is (700 − 30) ÷ 120 = 5.58 months, so from month 6 on storage costs more, and selling saves $770 over the year.',
      'Run it with your own resale price, which is usually well below what you paid. If the items are one-offs you could not replace, or you will need them in a few months, storage can still win. See the resale profit calculator for selling costs and the cost per use calculator for items you actually use.',
    ],
    faq: [
      { q: 'When does a storage unit stop being worth it?', a: 'With the defaults, after about 5.6 months: (1,500 − 800 − 30) ÷ 120. From month 6 the unit costs more than selling and replacing.' },
      { q: 'How much would I save by selling instead?', a: 'Over 12 months the unit costs $1,470 and sell-and-replace costs $700, so selling saves $770.' },
      { q: 'Does it include insurance?', a: 'No. Add monthly insurance to the rent, and enter the normal rent rather than a promo first-month rate.' },
    ],
  },
  related: ['resale-profit-calculator', 'cost-per-use'],
  examples: [
    // storage 120*12+30 = 1470; sell 1500-800 = 700; break-even (700-30)/120 = 5.5833; saved 770
    { values: { rent: 120, months: 12, fee: 30, sale: 800, replace: 1500 }, expect: { storageCost: 1470, sellCost: 700, breakEven: 670 / 120, savings: 770, cheaper: 'Sell and replace' }, tolerance: 1e-9 },
    // 2 months: storage 270 < 700, storage cheaper by 430
    { values: { rent: 120, months: 2, fee: 30, sale: 800, replace: 1500 }, expect: { storageCost: 270, savings: 430, cheaper: 'Keep the storage unit' }, tolerance: 1e-9 },
  ],
});
