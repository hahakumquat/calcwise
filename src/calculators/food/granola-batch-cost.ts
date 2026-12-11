import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'granola-batch-cost',
  title: 'Granola Batch Cost Calculator',
  category: 'food',
  description: 'Work out what a batch of homemade granola costs, the price per kilogram and per 100 g, and how much you save per batch and per year against shop-bought granola.',
  keywords: ['granola batch cost', 'homemade granola vs store bought', 'is it cheaper to make granola', 'granola cost per kg', 'homemade granola savings'],
  updated: '2026-12-11',
  inputs: [
    { id: 'oatsG', label: 'Oats per batch', type: 'number', suffix: 'g', default: 500, min: 0, step: 50, info: 'Grams of rolled oats in one batch.' },
    { id: 'oatsPrice', label: 'Oats price per kg', type: 'number', prefix: '$', default: 3, min: 0, step: 0.25, info: 'What a kilogram of oats costs you.' },
    { id: 'nutsG', label: 'Nuts and seeds per batch', type: 'number', suffix: 'g', default: 200, min: 0, step: 25, info: 'Grams of nuts, seeds or dried fruit mixed in.' },
    { id: 'nutsPrice', label: 'Nuts and seeds price per kg', type: 'number', prefix: '$', default: 14, min: 0, step: 0.5, info: 'What a kilogram of your nut and seed mix costs.' },
    { id: 'sweetG', label: 'Honey or syrup per batch', type: 'number', suffix: 'g', default: 150, min: 0, step: 10, info: 'Grams of honey, maple syrup or other sweetener.' },
    { id: 'sweetPrice', label: 'Sweetener price per kg', type: 'number', prefix: '$', default: 8, min: 0, step: 0.5, info: 'What a kilogram of your sweetener costs.' },
    { id: 'extras', label: 'Oil, spices and oven energy', type: 'number', prefix: '$', default: 0.6, min: 0, step: 0.1, info: 'A small amount for oil, cinnamon, salt and the oven, per batch.' },
    { id: 'lossPct', label: 'Weight lost in baking', type: 'number', suffix: '%', default: 10, min: 0, max: 90, step: 1, info: 'Moisture that bakes off. 10% is a rough figure; use your own weigh-in if you have one.' },
    { id: 'shopPrice', label: 'Shop price per kg', type: 'number', prefix: '$', default: 10, min: 0, step: 0.5, info: 'What similar granola costs per kilogram in a shop.' },
    { id: 'batches', label: 'Batches per year', type: 'number', default: 12, min: 0, step: 1, info: 'One batch a month is 12.' },
  ],
  outputs: [
    { id: 'perKg', label: 'Cost per kg', format: 'currency', primary: true, info: 'Batch cost ÷ baked weight in kilograms.' },
    { id: 'batchCost', label: 'Cost per batch', format: 'currency', info: 'Oats + nuts and seeds + sweetener + extras.' },
    { id: 'yieldG', label: 'Baked granola per batch', format: 'number', precision: 0, info: 'Ingredient grams × (1 − baking loss).' },
    { id: 'per100', label: 'Cost per 100 g', format: 'currency', info: 'Cost per kg ÷ 10.' },
    { id: 'savePerBatch', label: 'Saving per batch', format: 'currency', info: 'Baked kg × shop price − batch cost.' },
    { id: 'savePerYear', label: 'Saving per year', format: 'currency', info: 'Saving per batch × batches per year.' },
  ],
  compute: (v) => {
    const oatsG = num(v.oatsG), oatsPrice = num(v.oatsPrice), nutsG = num(v.nutsG), nutsPrice = num(v.nutsPrice);
    const sweetG = num(v.sweetG), sweetPrice = num(v.sweetPrice), extras = num(v.extras), lossPct = num(v.lossPct);
    const shopPrice = num(v.shopPrice), batches = num(v.batches);
    const all = [oatsG, oatsPrice, nutsG, nutsPrice, sweetG, sweetPrice, extras, lossPct, shopPrice, batches];
    if (all.some((x) => x === null)) return { perKg: null };
    if (all.some((x) => (x as number) < 0) || (lossPct as number) >= 100) {
      return { perKg: null, error: 'Enter amounts and prices of 0 or more, and a baking loss under 100%.' };
    }
    const rawG = oatsG! + nutsG! + sweetG!;
    if (rawG <= 0) return { perKg: null, error: 'Enter at least some oats, nuts or sweetener by weight.' };
    const oatsCost = (oatsG! / 1000) * oatsPrice!;
    const nutsCost = (nutsG! / 1000) * nutsPrice!;
    const sweetCost = (sweetG! / 1000) * sweetPrice!;
    const batchCost = oatsCost + nutsCost + sweetCost + extras!;
    const yieldG = rawG * (1 - lossPct! / 100);
    const perKg = batchCost / (yieldG / 1000);
    const per100 = perKg / 10;
    const shopTotal = (yieldG / 1000) * shopPrice!;
    const savePerBatch = shopTotal - batchCost;
    const savePerYear = savePerBatch * batches!;
    const saves = savePerBatch > 0.005;
    const costs = savePerBatch < -0.005;
    return {
      perKg, batchCost, yieldG, per100, savePerBatch, savePerYear,
      tone: saves ? ('good' as const) : costs ? ('warn' as const) : ('ok' as const),
      badge: saves ? 'Cheaper than the shop' : costs ? 'Pricier than the shop' : 'About the same',
      note: saves
        ? `A $${fmt(batchCost, 2)} batch bakes ${fmt(yieldG, 0)} g of granola at $${fmt(perKg, 2)} per kg, against $${fmt(shopPrice!, 2)} in the shop. That saves $${fmt(savePerBatch, 2)} a batch, or $${fmt(savePerYear, 2)} over ${fmt(batches!, 0)} batches. Your time is not counted.`
        : `A $${fmt(batchCost, 2)} batch bakes ${fmt(yieldG, 0)} g of granola at $${fmt(perKg, 2)} per kg, against $${fmt(shopPrice!, 2)} in the shop, so baking ${costs ? `costs $${fmt(-savePerBatch, 2)} more per batch` : 'saves nothing'} at these prices.`,
      chart: {
        type: 'bar',
        title: 'Cost per kg',
        categories: ['Homemade', 'Shop'],
        series: [{ name: 'Per kg', values: [perKg, shopPrice!] }],
        format: { format: 'currency' },
        highlight: perKg <= shopPrice! ? 0 : 1,
      },
      steps: [
        `Oats = ${fmt(oatsG!, 0)} g ÷ 1,000 × $${fmt(oatsPrice!, 2)} = $${fmt(oatsCost, 2)}; nuts = $${fmt(nutsCost, 2)}; sweetener = $${fmt(sweetCost, 2)}`,
        `Batch cost = $${fmt(oatsCost, 2)} + $${fmt(nutsCost, 2)} + $${fmt(sweetCost, 2)} + $${fmt(extras!, 2)} = $${fmt(batchCost, 2)}`,
        `Baked weight = ${fmt(rawG, 0)} g × (1 − ${fmt(lossPct!, 0)}%) = ${fmt(yieldG, 0)} g`,
        `Per kg = $${fmt(batchCost, 2)} ÷ ${fmt(yieldG / 1000, 3)} kg = $${fmt(perKg, 2)}`,
        `Saving per batch = ${fmt(yieldG / 1000, 3)} kg × $${fmt(shopPrice!, 2)} − $${fmt(batchCost, 2)} = $${fmt(savePerBatch, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Batch cost = oats g ÷ 1,000 × oat price + nuts g ÷ 1,000 × nut price + sweetener g ÷ 1,000 × sweetener price + extras',
      'Baked weight = total ingredient grams × (1 − baking loss ÷ 100)',
      'Cost per kg = batch cost ÷ (baked weight ÷ 1,000)',
      'Saving per batch = baked kg × shop price per kg − batch cost',
    ],
    body: [
      'Granola is mostly oats, and the nuts and sweetener are where the money goes. This calculator adds up the ingredients in one batch, allows for the weight that bakes off, and shows the price per kilogram next to what a shop charges.',
      'Only ingredients, a small allowance for oil and oven energy, and your own prices are counted. Your time and the baking trays are not. If you buy nuts in bulk, use the bulk price per kilogram for a fair comparison.',
      'Homemade granola is often cheaper than premium brands but can match budget ones, so check with your own numbers. This is a cost calculator only and not nutrition advice.',
    ],
    faq: [
      { q: 'How much does a batch of homemade granola cost?', a: 'With the defaults, oats cost $1.50, nuts and seeds $2.80 and sweetener $1.20. With $0.60 of extras the batch costs $6.10.' },
      { q: 'How much granola does a batch make?', a: '850 g of ingredients losing 10% in the oven leaves 765 g of baked granola, so $6.10 ÷ 0.765 kg is $7.97 per kg, or $0.80 per 100 g.' },
      { q: 'How much do I save against shop granola?', a: 'At $10.00 per kg the same 765 g would cost $7.65, so you save $1.55 a batch, or $18.60 over 12 batches a year.' },
      { q: 'Does it include my time?', a: 'No. Only ingredients, oil and oven energy are counted.' },
    ],
  },
  related: ['oatmeal-vs-cereal-cost', 'trail-mix-batch', 'recipe-cost'],
  examples: [
    // oats .5×3=1.5; nuts .2×14=2.8; sweet .15×8=1.2; batch 1.5+2.8+1.2+0.6=6.1; raw 850 g; yield 850×0.9=765; per kg 6.1÷0.765=7.973856; per 100 g 0.7973856; shop .765×10=7.65; save 1.55; year 1.55×12=18.6
    { values: { oatsG: 500, oatsPrice: 3, nutsG: 200, nutsPrice: 14, sweetG: 150, sweetPrice: 8, extras: 0.6, lossPct: 10, shopPrice: 10, batches: 12 }, expect: { batchCost: 6.1, yieldG: 765, perKg: 7.973856, per100: 0.7973856, savePerBatch: 1.55, savePerYear: 18.6 }, tolerance: 1e-6 },
    // no loss: 1,000 g oats ×2 = 2; +1 extras = 3 for 1 kg; per kg 3; shop 4; save 1; year 10
    { values: { oatsG: 1000, oatsPrice: 2, nutsG: 0, nutsPrice: 0, sweetG: 0, sweetPrice: 0, extras: 1, lossPct: 0, shopPrice: 4, batches: 10 }, expect: { batchCost: 3, yieldG: 1000, perKg: 3, savePerBatch: 1, savePerYear: 10 }, tolerance: 1e-6 },
    // oats .5×4=2; nuts .5×20=10; batch 12; raw 1,000 g, 50% loss → 500 g; per kg 24; shop .5×8=4; save −8; year −8×5=−40
    { values: { oatsG: 500, oatsPrice: 4, nutsG: 500, nutsPrice: 20, sweetG: 0, sweetPrice: 0, extras: 0, lossPct: 50, shopPrice: 8, batches: 5 }, expect: { batchCost: 12, yieldG: 500, perKg: 24, savePerBatch: -8, savePerYear: -40 }, tolerance: 1e-6 },
  ],
});
