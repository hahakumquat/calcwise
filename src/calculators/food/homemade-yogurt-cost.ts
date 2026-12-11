import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'homemade-yogurt-cost',
  title: 'Homemade Yogurt Cost Calculator',
  category: 'food',
  description: 'Work out what a batch of homemade yogurt costs from the milk you buy, the cost per tub, and your saving per batch and per year against shop-bought yogurt.',
  keywords: ['homemade yogurt cost', 'is it cheaper to make yogurt', 'homemade vs store bought yogurt', 'yogurt cost per tub', 'make yogurt at home savings'],
  updated: '2026-12-11',
  inputs: [
    { id: 'milkL', label: 'Milk per batch', type: 'number', suffix: 'litres', default: 2, min: 0.1, step: 0.25, info: 'Litres of milk heated and cultured. A US half gallon is about 1.9 litres.' },
    { id: 'milkPrice', label: 'Milk price per litre', type: 'number', prefix: '$', default: 1.1, min: 0, step: 0.05, info: 'What a litre of your milk costs.' },
    { id: 'starter', label: 'Starter per batch', type: 'number', prefix: '$', default: 0.5, min: 0, step: 0.05, info: 'A few spoons of live yogurt or a share of a starter culture packet.' },
    { id: 'energy', label: 'Energy per batch', type: 'number', prefix: '$', default: 0.1, min: 0, step: 0.05, info: 'Your estimate of the heat and incubator or oven-light electricity for one batch.' },
    { id: 'tubMl', label: 'Tub size', type: 'number', suffix: 'ml', default: 500, min: 1, step: 50, info: 'The size of the shop tub you would otherwise buy, and the size you portion yours into.' },
    { id: 'shopPrice', label: 'Shop price per tub', type: 'number', prefix: '$', default: 3.2, min: 0, step: 0.1, info: 'What a tub of similar plain yogurt costs in a shop.' },
    { id: 'batchesMonth', label: 'Batches per month', type: 'number', default: 4, min: 0, step: 1, info: 'How many batches you make in a month.' },
    { id: 'months', label: 'Months', type: 'number', default: 12, min: 0, step: 1, info: 'How many months to total the saving over. 12 is a year.' },
  ],
  outputs: [
    { id: 'perTub', label: 'Cost per tub', format: 'currency', primary: true, info: 'Batch cost ÷ whole tubs per batch.' },
    { id: 'batchCost', label: 'Cost per batch', format: 'currency', info: 'Milk + starter + energy.' },
    { id: 'tubs', label: 'Tubs per batch', format: 'number', precision: 0, info: 'Milk litres × 1,000 ÷ tub size, rounded down.' },
    { id: 'savePerBatch', label: 'Saving per batch', format: 'currency', info: 'Tubs × shop price − batch cost.' },
    { id: 'saveTotal', label: 'Saving over the months', format: 'currency', info: 'Saving per batch × batches per month × months.' },
  ],
  compute: (v) => {
    const milkL = num(v.milkL), milkPrice = num(v.milkPrice), starter = num(v.starter), energy = num(v.energy);
    const tubMl = num(v.tubMl), shopPrice = num(v.shopPrice), batchesMonth = num(v.batchesMonth), months = num(v.months);
    const all = [milkL, milkPrice, starter, energy, tubMl, shopPrice, batchesMonth, months];
    if (all.some((x) => x === null)) return { perTub: null };
    if (milkL! <= 0 || tubMl! <= 0 || milkPrice! < 0 || starter! < 0 || energy! < 0 || shopPrice! < 0 || batchesMonth! < 0 || months! < 0) {
      return { perTub: null, error: 'Enter milk and tub size above 0, and prices and counts of 0 or more.' };
    }
    // Round before flooring so exact divisions such as 1,500 / 500 do not land just under a whole number.
    const tubs = Math.floor(Math.round(((milkL! * 1000) / tubMl!) * 1e9) / 1e9);
    if (tubs < 1) return { perTub: null, error: 'The batch is smaller than one tub. Use more milk or a smaller tub size.' };
    const milkCost = milkL! * milkPrice!;
    const batchCost = milkCost + starter! + energy!;
    const perTub = batchCost / tubs;
    const shopTotal = tubs * shopPrice!;
    const savePerBatch = shopTotal - batchCost;
    const saveTotal = savePerBatch * batchesMonth! * months!;
    const saves = savePerBatch > 0.005;
    const costs = savePerBatch < -0.005;
    return {
      perTub, batchCost, tubs, savePerBatch, saveTotal,
      tone: saves ? ('good' as const) : costs ? ('warn' as const) : ('ok' as const),
      badge: saves ? 'Cheaper than the shop' : costs ? 'Pricier than the shop' : 'About the same',
      note: saves
        ? `A $${fmt(batchCost, 2)} batch makes ${tubs} tubs of ${fmt(tubMl!, 0)} ml at $${fmt(perTub, 2)} each, against $${fmt(shopPrice!, 2)} in the shop. That saves $${fmt(savePerBatch, 2)} a batch, or $${fmt(saveTotal, 2)} over ${fmt(months!, 0)} months. Your time and any yogurt maker are not counted.`
        : `A $${fmt(batchCost, 2)} batch makes ${tubs} tubs of ${fmt(tubMl!, 0)} ml at $${fmt(perTub, 2)} each, against $${fmt(shopPrice!, 2)} in the shop, so making it ${costs ? `costs $${fmt(-savePerBatch, 2)} more per batch` : 'saves nothing'} at these prices.`,
      chart: {
        type: 'bar',
        title: 'Cost per tub',
        categories: ['Homemade', 'Shop'],
        series: [{ name: 'Per tub', values: [perTub, shopPrice!] }],
        format: { format: 'currency' },
        highlight: perTub <= shopPrice! ? 0 : 1,
      },
      steps: [
        `Milk = ${fmt(milkL!, 2)} L × $${fmt(milkPrice!, 2)} = $${fmt(milkCost, 2)}`,
        `Batch cost = $${fmt(milkCost, 2)} + $${fmt(starter!, 2)} + $${fmt(energy!, 2)} = $${fmt(batchCost, 2)}`,
        `Tubs = ${fmt(milkL!, 2)} L × 1,000 ÷ ${fmt(tubMl!, 0)} ml = ${tubs} (rounded down)`,
        `Per tub = $${fmt(batchCost, 2)} ÷ ${tubs} = $${fmt(perTub, 2)}`,
        `Saving per batch = ${tubs} × $${fmt(shopPrice!, 2)} − $${fmt(batchCost, 2)} = $${fmt(savePerBatch, 2)}; over ${fmt(months!, 0)} months = $${fmt(saveTotal, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Batch cost = milk litres × milk price + starter + energy',
      'Tubs = floor(milk litres × 1,000 ÷ tub ml)',
      'Cost per tub = batch cost ÷ tubs',
      'Saving per batch = tubs × shop price − batch cost',
      'Saving over the months = saving per batch × batches per month × months',
    ],
    body: [
      'Yogurt is little more than milk and a spoonful of culture, so making it at home is usually cheaper than buying tubs. This calculator adds the milk, starter and a little energy for one batch, divides by the number of tubs it fills, and compares that with the shop price.',
      'It assumes the finished yogurt is about the same volume as the milk you started with, so the number of tubs is the milk volume divided by the tub size, rounded down. Straining for Greek-style yogurt removes whey and gives less yogurt, so for strained yogurt enter the milk each tub needs as the tub size, such as 1,000 ml of milk for a 500 ml tub.',
      'Only milk, starter and energy are counted. A yogurt maker, jars and your time are not. Follow a trusted recipe for temperatures and hygiene. This is a cost calculator only.',
    ],
    faq: [
      { q: 'How much does a batch of homemade yogurt cost?', a: 'With the defaults, 2 litres of milk at $1.10 costs $2.20. Adding $0.50 of starter and $0.10 of energy makes $2.80 a batch.' },
      { q: 'How many tubs does it make?', a: '2 litres is 2,000 ml, which fills 4 tubs of 500 ml, so each costs $2.80 ÷ 4 = $0.70.' },
      { q: 'How much do I save against shop yogurt?', a: '4 shop tubs at $3.20 cost $12.80, so you save $10.00 a batch. At 4 batches a month for 12 months that is $480.00.' },
      { q: 'What about Greek-style strained yogurt?', a: 'Straining removes whey, so you get less yogurt than milk. Enter the milk each tub needs as the tub size, for example 1,000 ml of milk for one 500 ml tub, and the shop price of the strained tub.' },
    ],
  },
  related: ['homemade-bread-cost', 'overnight-oats-batch', 'recipe-cost'],
  examples: [
    // milk 2×1.1=2.2; batch 2.2+0.5+0.1=2.8; tubs floor(2,000÷500)=4; per tub 0.7; shop 4×3.2=12.8; save 10; total 10×4×12=480
    { values: { milkL: 2, milkPrice: 1.1, starter: 0.5, energy: 0.1, tubMl: 500, shopPrice: 3.2, batchesMonth: 4, months: 12 }, expect: { batchCost: 2.8, tubs: 4, perTub: 0.7, savePerBatch: 10, saveTotal: 480 }, tolerance: 1e-6 },
    // exact division 3,000÷750=4 tubs; milk 3×1=3; batch 3; per tub 0.75; shop 4×1=4; save 1; total 1×1×2=2
    { values: { milkL: 3, milkPrice: 1, starter: 0, energy: 0, tubMl: 750, shopPrice: 1, batchesMonth: 1, months: 2 }, expect: { batchCost: 3, tubs: 4, perTub: 0.75, savePerBatch: 1, saveTotal: 2 }, tolerance: 1e-6 },
    // shop cheaper: milk 1.5×2=3; batch 3+1+0.5=4.5; tubs 3; per tub 1.5; shop 3×1=3; save −1.5; total −1.5×2×3=−9
    { values: { milkL: 1.5, milkPrice: 2, starter: 1, energy: 0.5, tubMl: 500, shopPrice: 1, batchesMonth: 2, months: 3 }, expect: { batchCost: 4.5, tubs: 3, perTub: 1.5, savePerBatch: -1.5, saveTotal: -9 }, tolerance: 1e-6 },
  ],
});
