import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'economic-order-quantity',
  title: 'Economic Order Quantity (EOQ) Calculator',
  category: 'finance',
  description: 'Find the economic order quantity that minimises ordering plus holding cost from annual demand, cost per order and holding cost. Shows orders per year.',
  keywords: ['economic order quantity calculator', 'eoq calculator', 'eoq formula', 'optimal order quantity', 'inventory ordering cost', 'holding cost calculator'],
  updated: '2026-12-06',
  inputs: [
    { id: 'demand', label: 'Annual demand', type: 'number', suffix: 'units', default: 12000, min: 0, step: 100, info: 'Units you sell or use in a year.' },
    { id: 'order', label: 'Cost per order', type: 'number', prefix: '$', default: 50, min: 0, step: 5, info: 'Fixed cost of placing and receiving one order, whatever its size.' },
    { id: 'holding', label: 'Holding cost per unit per year', type: 'number', prefix: '$', default: 2.4, min: 0, step: 0.1, info: 'Cost of keeping one unit in stock for a year: storage, insurance, capital tied up.' },
  ],
  outputs: [
    { id: 'eoq', label: 'Economic order quantity', suffix: 'units', precision: 1, primary: true, info: 'The order size that minimises total ordering and holding cost.' },
    { id: 'orders', label: 'Orders per year', precision: 2, info: 'Annual demand divided by the EOQ.' },
    { id: 'ordering', label: 'Yearly ordering cost', format: 'currency', info: 'Orders per year times cost per order.' },
    { id: 'holdingCost', label: 'Yearly holding cost', format: 'currency', info: 'Average stock (EOQ ÷ 2) times holding cost per unit.' },
    { id: 'total', label: 'Total yearly cost', format: 'currency', info: 'Ordering plus holding cost, not counting the price of the goods.' },
  ],
  compute: (v) => {
    const d = num(v.demand), s = num(v.order), h = num(v.holding);
    if (d === null || s === null || h === null) return { eoq: null };
    if (d <= 0 || s <= 0 || h <= 0) return { eoq: null, error: 'Demand, cost per order and holding cost must all be above 0.' };
    const q = Math.sqrt((2 * d * s) / h);
    const orders = d / q;
    const ordering = orders * s;
    const holdingCost = (q / 2) * h;
    const cost = (x: number) => (d / x) * s + (x / 2) * h;
    const xs = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map((k) => k * q);
    return {
      eoq: q,
      orders,
      ordering,
      holdingCost,
      total: ordering + holdingCost,
      note: 'Assumes steady demand, a fixed cost per order and no discounts or stock-outs. Real orders are rounded to practical pack sizes.',
      chart: {
        type: 'bar',
        title: 'Total yearly cost by order size',
        categories: xs.map((x) => Math.round(x).toLocaleString('en-US')),
        series: [{ name: 'Total cost', values: xs.map(cost) }],
        highlight: 3,
        format: { format: 'currency' },
      },
      steps: [
        `EOQ = √(2 × ${d} × ${s} ÷ ${h}) = ${q.toFixed(1)}`,
        `Orders per year = ${d} ÷ ${q.toFixed(1)} = ${orders.toFixed(2)}`,
        `Ordering ${ordering.toFixed(2)} + holding ${holdingCost.toFixed(2)} = ${(ordering + holdingCost).toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['EOQ = √(2 × D × S ÷ H)', 'Total cost = (D ÷ EOQ) × S + (EOQ ÷ 2) × H'],
    body: [
      'The economic order quantity is the order size that balances two opposing costs. Small, frequent orders cost more in ordering fees; large, rare orders cost more to store. The EOQ is the point where the total of the two is lowest.',
      'Enter annual demand, the fixed cost of one order and the yearly cost of holding one unit. At the optimum, yearly ordering cost equals yearly holding cost, which is a handy check on the result.',
      'The model assumes steady demand and no quantity discounts or stock-outs, so treat it as a starting point and round to the pack sizes your supplier uses.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Demand 12,000 units, $50 per order and $2.40 holding cost: EOQ = √(2 × 12,000 × 50 ÷ 2.40) = √500,000 = 707.1 units. That is 16.97 orders a year, with $848.53 ordering cost and $848.53 holding cost, $1,697.06 in total.'] },
    ],
    faq: [
      { q: 'What is the EOQ formula?', a: 'EOQ = √(2DS ÷ H), where D is annual demand, S is the cost per order and H is the holding cost per unit per year.' },
      { q: 'What is the EOQ for 12,000 units, $50 per order, $2.40 holding?', a: 'About 707.1 units, or 16.97 orders per year, for a total of $1,697.06 in ordering and holding cost.' },
      { q: 'Why are ordering and holding costs equal at the EOQ?', a: 'Total cost is lowest where the falling ordering cost meets the rising holding cost, so the two are equal at the optimum.' },
      { q: 'Does EOQ include the price of the goods?', a: 'No. It only compares ordering and holding costs. Quantity discounts need a separate comparison.' },
    ],
    sources: [
      { label: 'Harris, F. W. (1913). How many parts to make at once. Factory, The Magazine of Management, 10(2), 135-136' },
    ],
  },
  related: ['inventory-turnover-calculator', 'bulk-buy-break-even', 'heloc-borrowing-power'],
  examples: [
    // 2 × 12000 × 50 / 2.4 = 500000; √ = 707.1068; orders 16.9706; each cost 848.528; total 1697.056
    { values: { demand: 12000, order: 50, holding: 2.4 }, expect: { eoq: 707.106781, orders: 16.970563, ordering: 848.528137, holdingCost: 848.528137, total: 1697.056275 }, tolerance: 1e-4 },
    // 2 × 1000 × 100 / 5 = 40000; √ = 200; 5 orders; 500 + 500
    { values: { demand: 1000, order: 100, holding: 5 }, expect: { eoq: 200, orders: 5, total: 1000 }, tolerance: 1e-9 },
  ],
});
