import { defineCalculator } from '../../lib/types';
import { num, normalInv } from '../../lib/math';

export default defineCalculator({
  slug: 'safety-stock-reorder-point',
  title: 'Safety Stock & Reorder Point Calculator',
  category: 'finance',
  description: 'Work out safety stock and the reorder point from daily demand, demand variability, lead time and your target service level, with a chart of the stock you need.',
  keywords: ['safety stock calculator', 'reorder point calculator', 'safety stock formula', 'service level z score', 'reorder level inventory', 'lead time demand'],
  updated: '2026-12-07',
  inputs: [
    { id: 'd', label: 'Average daily demand', type: 'number', suffix: 'units', default: 50, min: 0, step: 1, info: 'Average units sold or used per day.' },
    { id: 'sd', label: 'Std. deviation of daily demand', type: 'number', suffix: 'units', default: 12, min: 0, step: 0.5, info: 'How much daily demand typically varies around the average. Use the standard deviation of your daily sales history.' },
    { id: 'lt', label: 'Lead time', type: 'number', suffix: 'days', default: 9, min: 0, step: 1, info: 'Days from placing a replenishment order until the stock arrives. Assumed fixed.' },
    { id: 'sl', label: 'Service level', type: 'number', suffix: '%', default: 95, min: 50, max: 99.99, step: 0.5, info: 'Chance of not running out during one lead time. Must be above 50% and below 99.99%.' },
  ],
  outputs: [
    { id: 'rop', label: 'Reorder point', suffix: 'units', precision: 1, primary: true, info: 'Average demand × lead time + safety stock. Place an order when stock falls to this level.' },
    { id: 'ss', label: 'Safety stock', suffix: 'units', precision: 1, info: 'z × standard deviation × √lead time. The buffer held against demand swings.' },
    { id: 'ssUp', label: 'Safety stock (rounded up)', format: 'integer', suffix: 'units', info: 'Safety stock rounded up to whole units.' },
    { id: 'ropUp', label: 'Order when stock reaches', format: 'integer', suffix: 'units', info: 'Reorder point rounded up to whole units.' },
    { id: 'z', label: 'Z-score for service level', precision: 3, info: 'Standard normal value with that share of probability below it.' },
    { id: 'ltd', label: 'Average lead-time demand', suffix: 'units', precision: 1, info: 'Average daily demand × lead time.' },
  ],
  compute: (v) => {
    const d = num(v.d), sd = num(v.sd), lt = num(v.lt), sl = num(v.sl);
    if (d === null || sd === null || lt === null || sl === null) return { rop: null };
    if (d <= 0) return { rop: null, error: 'Average daily demand must be above 0.' };
    if (sd < 0) return { rop: null, error: 'Standard deviation cannot be negative.' };
    if (lt <= 0) return { rop: null, error: 'Lead time must be above 0 days.' };
    if (sl <= 50 || sl >= 99.99) return { rop: null, error: 'Service level must be above 50% and below 99.99%. At 50% or less the z-score is zero or negative, which would mean holding no buffer.' };
    const z = normalInv(sl / 100);
    const ss = z * sd * Math.sqrt(lt);
    const ltd = d * lt;
    const rop = ltd + ss;
    return {
      rop,
      ss,
      ssUp: Math.ceil(ss - 1e-9),
      ropUp: Math.ceil(rop - 1e-9),
      z,
      ltd,
      tone: sl >= 95 ? 'good' : 'ok',
      badge: `${sl}% service level`,
      note: `Reorder when stock hits ${Math.ceil(rop - 1e-9)} units. Assumes demand is independent from day to day and lead time is fixed.`,
      chart: {
        type: 'bar',
        title: 'Reorder point breakdown (units)',
        categories: ['Lead-time demand', 'Safety stock', 'Reorder point'],
        series: [{ name: 'Units', values: [ltd, ss, rop] }],
        format: { format: 'number' },
      },
      steps: [
        `z for ${sl}% = ${z.toFixed(4)}`,
        `Safety stock = ${z.toFixed(4)} × ${sd} × √${lt} = ${ss.toFixed(2)}`,
        `Reorder point = ${d} × ${lt} + ${ss.toFixed(2)} = ${rop.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: ['Safety stock = z × σ(daily demand) × √(lead time)', 'Reorder point = average daily demand × lead time + safety stock'],
    body: [
      'Safety stock is the extra inventory you hold so that a busy spell during the supplier lead time does not leave you empty. The reorder point is the stock level at which you should place the next order: the demand you expect during the lead time, plus that buffer.',
      'The service level is the chance of getting through one lead time without a stockout. It is turned into a z-score from the normal distribution: 95% gives z of about 1.645 and 99% gives about 2.326. Variation adds up as a square root, so doubling the lead time raises safety stock by about 41%, not 100%.',
      'The method assumes daily demand is independent from day to day and that lead time is fixed. If your supplier is also unreliable, the real buffer needs to be larger. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Demand averages 50 units a day with a standard deviation of 12, lead time is 9 days and the service level is 95%. Safety stock is 1.645 × 12 × 3 = 59.2, so hold 60 units. Lead-time demand is 450, so the reorder point is 509.2 and you order when stock reaches 510.'],
      },
    ],
    faq: [
      { q: 'What is the safety stock formula?', a: 'Safety stock = z × standard deviation of daily demand × square root of lead time in days.' },
      { q: 'What reorder point do I get for 50 units a day, a standard deviation of 12, 9 days and 95%?', a: 'Safety stock is 59.2 units and the reorder point is 509.2, so order at 510.' },
      { q: 'What changes at a 99% service level?', a: 'The z-score rises to 2.326, safety stock to 83.7 units and the reorder point to 533.7 for the same inputs.' },
      { q: 'Why must service level be above 50%?', a: 'At 50% the z-score is 0 and below it is negative, which would mean planning to run short on purpose.' },
      { q: 'Does this cover variable lead times?', a: 'No. It assumes a fixed lead time. Variable lead times need an extra term for lead-time variance.' },
    ],
    sources: [
      { label: 'Silver, E. A., Pyke, D. F. and Thomas, D. J. (2016). Inventory and Production Management in Supply Chains, 4th ed. CRC Press' },
      { label: 'Safety stock (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Safety_stock' },
    ],
  },
  related: ['economic-order-quantity', 'inventory-turnover-calculator', 'stockpile-days-of-supply', 'z-score'],
  examples: [
    // z(0.95) = 1.6448536; ss = z*12*sqrt(9) = 59.2147306; ltd = 450; rop = 509.2147306; ceil 60 / 510
    { values: { d: 50, sd: 12, lt: 9, sl: 95 }, expect: { z: 1.6448536, ss: 59.2147306, rop: 509.2147306, ssUp: 60, ropUp: 510, ltd: 450 }, tolerance: 1e-6 },
    // z(0.99) = 2.3263479; ss = 83.7485235; rop = 533.7485235; ceil 84 / 534
    { values: { d: 50, sd: 12, lt: 9, sl: 99 }, expect: { z: 2.3263479, ss: 83.7485235, rop: 533.7485235, ssUp: 84, ropUp: 534 }, tolerance: 1e-6 },
  ],
});
