import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'baby-food-puree-savings',
  title: 'Homemade Baby Food Savings Calculator',
  category: 'food',
  description: 'See what homemade baby food costs per jar from the produce you buy, and how much you save against shop-bought jars per batch and over the months you feed it.',
  keywords: ['homemade baby food cost', 'homemade vs store bought baby food', 'baby food puree savings', 'cost per jar of baby food', 'is making baby food cheaper'],
  updated: '2026-12-11',
  inputs: [
    { id: 'produceLb', label: 'Produce per batch', type: 'number', suffix: 'lb', default: 3, min: 0.1, step: 0.5, info: 'Pounds of raw fruit or vegetables you buy for one batch.' },
    { id: 'pricePerLb', label: 'Produce price per lb', type: 'number', prefix: '$', default: 1.5, min: 0, step: 0.1, info: 'What a pound of the produce costs you.' },
    { id: 'yieldPct', label: 'Usable puree', type: 'number', suffix: '%', default: 70, min: 1, max: 100, step: 5, info: 'Share of the raw weight that ends up as puree after peeling, coring and cooking. Use your own weigh-in if you have one.' },
    { id: 'jarOz', label: 'Jar size', type: 'number', suffix: 'oz', default: 4, min: 0.5, step: 0.5, info: 'Size of the shop jar you would otherwise buy. Many are 4 oz.' },
    { id: 'jarPrice', label: 'Shop price per jar', type: 'number', prefix: '$', default: 1.25, min: 0, step: 0.05, info: 'What one shop-bought jar costs.' },
    { id: 'batchesMonth', label: 'Batches per month', type: 'number', default: 4, min: 0, step: 1, info: 'How many batches you make in a month.' },
    { id: 'months', label: 'Months of purees', type: 'number', default: 6, min: 0, step: 1, info: 'How long you expect to feed purees.' },
  ],
  outputs: [
    { id: 'perJar', label: 'Homemade cost per jar', format: 'currency', primary: true, info: 'Batch cost ÷ whole jar-sized portions per batch.' },
    { id: 'batchCost', label: 'Cost per batch', format: 'currency', info: 'Produce pounds × price per pound.' },
    { id: 'jars', label: 'Jar portions per batch', format: 'number', precision: 0, info: 'Puree ounces ÷ jar size, rounded down.' },
    { id: 'savePerBatch', label: 'Saving per batch', format: 'currency', info: 'Jar portions × shop price − batch cost.' },
    { id: 'saveTotal', label: 'Saving over the months', format: 'currency', info: 'Saving per batch × batches per month × months.' },
  ],
  compute: (v) => {
    const produceLb = num(v.produceLb), pricePerLb = num(v.pricePerLb), yieldPct = num(v.yieldPct), jarOz = num(v.jarOz);
    const jarPrice = num(v.jarPrice), batchesMonth = num(v.batchesMonth), months = num(v.months);
    const all = [produceLb, pricePerLb, yieldPct, jarOz, jarPrice, batchesMonth, months];
    if (all.some((x) => x === null)) return { perJar: null };
    if (produceLb! <= 0 || jarOz! <= 0 || yieldPct! <= 0 || yieldPct! > 100 || pricePerLb! < 0 || jarPrice! < 0 || batchesMonth! < 0 || months! < 0) {
      return { perJar: null, error: 'Enter produce, jar size and a usable share above 0 (up to 100%), and prices and counts of 0 or more.' };
    }
    const batchCost = produceLb! * pricePerLb!;
    const pureeOz = produceLb! * 16 * (yieldPct! / 100);
    // Round before flooring so exact divisions do not land just under a whole number.
    const jars = Math.floor(Math.round((pureeOz / jarOz!) * 1e9) / 1e9);
    if (jars < 1) return { perJar: null, error: 'The batch is smaller than one jar. Use more produce or a smaller jar size.' };
    const perJar = batchCost / jars;
    const shopTotal = jars * jarPrice!;
    const savePerBatch = shopTotal - batchCost;
    const saveTotal = savePerBatch * batchesMonth! * months!;
    const saves = savePerBatch > 0.005;
    const costs = savePerBatch < -0.005;
    return {
      perJar, batchCost, jars, savePerBatch, saveTotal,
      tone: saves ? ('good' as const) : costs ? ('warn' as const) : ('ok' as const),
      badge: saves ? 'Cheaper than jars' : costs ? 'Pricier than jars' : 'About the same',
      note: saves
        ? `$${fmt(batchCost, 2)} of produce makes ${jars} portions of ${fmt(jarOz!, 1)} oz at $${fmt(perJar, 2)} each, against $${fmt(jarPrice!, 2)} a jar. That saves $${fmt(savePerBatch, 2)} a batch, or $${fmt(saveTotal, 2)} over ${fmt(months!, 0)} months. Storage containers and your time are not counted.`
        : `$${fmt(batchCost, 2)} of produce makes ${jars} portions of ${fmt(jarOz!, 1)} oz at $${fmt(perJar, 2)} each, against $${fmt(jarPrice!, 2)} a jar, so making it ${costs ? `costs $${fmt(-savePerBatch, 2)} more per batch` : 'saves nothing'} at these prices.`,
      chart: {
        type: 'bar',
        title: 'Cost per jar',
        categories: ['Homemade', 'Shop'],
        series: [{ name: 'Per jar', values: [perJar, jarPrice!] }],
        format: { format: 'currency' },
        highlight: perJar <= jarPrice! ? 0 : 1,
      },
      steps: [
        `Batch cost = ${fmt(produceLb!, 1)} lb × $${fmt(pricePerLb!, 2)} = $${fmt(batchCost, 2)}`,
        `Puree = ${fmt(produceLb!, 1)} lb × 16 oz × ${fmt(yieldPct!, 0)}% = ${fmt(pureeOz, 1)} oz`,
        `Portions = ${fmt(pureeOz, 1)} oz ÷ ${fmt(jarOz!, 1)} oz = ${jars} (rounded down)`,
        `Per jar = $${fmt(batchCost, 2)} ÷ ${jars} = $${fmt(perJar, 2)}`,
        `Saving per batch = ${jars} × $${fmt(jarPrice!, 2)} − $${fmt(batchCost, 2)} = $${fmt(savePerBatch, 2)}; over ${fmt(months!, 0)} months = $${fmt(saveTotal, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Batch cost = produce pounds × price per pound',
      'Puree ounces = produce pounds × 16 × usable share',
      'Portions = floor(puree ounces ÷ jar ounces)',
      'Saving per batch = portions × shop price per jar − batch cost',
      'Saving over the months = saving per batch × batches per month × months',
    ],
    body: [
      'Making your own purees can cost a fraction of shop jars, because much of the shop price pays for packaging and distribution. This calculator turns the produce you buy into jar-sized portions and compares the cost with the jars you would buy.',
      'Not all of the raw weight becomes puree, since peel, cores and cooking water are lost. Set the usable share to match your own results. Portions are rounded down because a partial jar is not worth counting.',
      'Only produce is counted. Freezer trays, pouches and your time are not. This is a cost calculator only. For advice on what and when to feed a baby, ask a paediatrician or health visitor.',
    ],
    faq: [
      { q: 'How much does homemade baby food cost per jar?', a: 'With the defaults, 3 lb of produce at $1.50 per lb costs $4.50. At 70% usable that is 33.6 oz of puree, or 8 portions of 4 oz, so $0.56 each.' },
      { q: 'How much do I save against shop jars?', a: '8 shop jars at $1.25 cost $10.00, so you save $5.50 a batch. At 4 batches a month for 6 months that is $132.00.' },
      { q: 'Why is the usable share not 100%?', a: 'Peeling, coring, stones and cooking lose weight. Weigh your puree once to find the share for your produce.' },
      { q: 'Does it include freezer trays or my time?', a: 'No. Only the produce is counted.' },
    ],
  },
  related: ['baby-formula-cost', 'diaper-cost', 'recipe-cost'],
  examples: [
    // batch 3×1.5=4.5; puree 3×16×0.7=33.6 oz; jars floor(33.6÷4=8.4)=8; per jar 4.5÷8=0.5625; shop 8×1.25=10; save 5.5; total 5.5×4×6=132
    { values: { produceLb: 3, pricePerLb: 1.5, yieldPct: 70, jarOz: 4, jarPrice: 1.25, batchesMonth: 4, months: 6 }, expect: { batchCost: 4.5, jars: 8, perJar: 0.5625, savePerBatch: 5.5, saveTotal: 132 }, tolerance: 1e-6 },
    // exact division: 2×16×1=32 oz ÷ 4 = 8 jars; batch 2×2=4; per jar 0.5; shop 8×0.75=6; save 2; total 2×2×3=12
    { values: { produceLb: 2, pricePerLb: 2, yieldPct: 100, jarOz: 4, jarPrice: 0.75, batchesMonth: 2, months: 3 }, expect: { batchCost: 4, jars: 8, perJar: 0.5, savePerBatch: 2, saveTotal: 12 }, tolerance: 1e-6 },
    // shop cheaper: batch 1×5=5; puree 16×0.5=8 oz; 2 jars; per jar 2.5; shop 2×1=2; save −3; total −3×1×2=−6
    { values: { produceLb: 1, pricePerLb: 5, yieldPct: 50, jarOz: 4, jarPrice: 1, batchesMonth: 1, months: 2 }, expect: { batchCost: 5, jars: 2, perJar: 2.5, savePerBatch: -3, saveTotal: -6 }, tolerance: 1e-6 },
  ],
});
