import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'kombucha-batch-cost',
  title: 'Kombucha Batch Cost Calculator',
  category: 'food',
  description: 'Work out what a batch of homemade kombucha costs, the price per bottle, and how much you save per batch and per year against shop-bought bottles.',
  keywords: ['kombucha batch cost', 'how much does homemade kombucha cost', 'homemade kombucha vs store bought', 'kombucha cost per bottle', 'brew kombucha at home savings'],
  updated: '2026-12-11',
  inputs: [
    { id: 'litres', label: 'Batch size', type: 'number', suffix: 'litres', default: 3.8, min: 0.1, step: 0.1, info: 'Finished kombucha you bottle per batch. A US gallon is about 3.8 litres.' },
    { id: 'tea', label: 'Tea cost per batch', type: 'number', prefix: '$', default: 1.2, min: 0, step: 0.1, info: 'Tea bags or loose tea used in one batch.' },
    { id: 'sugarG', label: 'Sugar per batch', type: 'number', suffix: 'g', default: 200, min: 0, step: 10, info: 'Grams of sugar added to the sweet tea.' },
    { id: 'sugarPrice', label: 'Sugar price per kg', type: 'number', prefix: '$', default: 1.8, min: 0, step: 0.1, info: 'What a kilogram of sugar costs you.' },
    { id: 'flavour', label: 'Flavour or fruit per batch', type: 'number', prefix: '$', default: 3, min: 0, step: 0.25, info: 'Fruit, juice, ginger or herbs for the second ferment.' },
    { id: 'bottleMl', label: 'Bottle size', type: 'number', suffix: 'ml', default: 473, min: 1, step: 10, info: 'A 16 fl oz bottle is about 473 ml.' },
    { id: 'shopPrice', label: 'Shop price per bottle', type: 'number', prefix: '$', default: 3.75, min: 0, step: 0.25, info: 'What a similar bottle costs in a shop.' },
    { id: 'batches', label: 'Batches per year', type: 'number', default: 26, min: 0, step: 1, info: 'One batch every two weeks is 26.' },
  ],
  outputs: [
    { id: 'perBottle', label: 'Cost per bottle', format: 'currency', primary: true, info: 'Batch cost ÷ whole bottles per batch.' },
    { id: 'batchCost', label: 'Cost per batch', format: 'currency', info: 'Tea + sugar + flavour.' },
    { id: 'bottles', label: 'Bottles per batch', format: 'number', precision: 0, info: 'Batch litres × 1,000 ÷ bottle size, rounded down.' },
    { id: 'savePerBatch', label: 'Saving per batch', format: 'currency', info: 'Bottles × shop price − batch cost.' },
    { id: 'savePerYear', label: 'Saving per year', format: 'currency', info: 'Saving per batch × batches per year.' },
  ],
  compute: (v) => {
    const litres = num(v.litres);
    const tea = num(v.tea);
    const sugarG = num(v.sugarG);
    const sugarPrice = num(v.sugarPrice);
    const flavour = num(v.flavour);
    const bottleMl = num(v.bottleMl);
    const shopPrice = num(v.shopPrice);
    const batches = num(v.batches);
    if ([litres, tea, sugarG, sugarPrice, flavour, bottleMl, shopPrice, batches].some((x) => x === null)) return { perBottle: null };
    if (litres! <= 0 || bottleMl! <= 0 || tea! < 0 || sugarG! < 0 || sugarPrice! < 0 || flavour! < 0 || shopPrice! < 0 || batches! < 0) {
      return { perBottle: null, error: 'Enter a batch and bottle size above 0, and costs of 0 or more.' };
    }
    // Round before flooring so exact divisions such as 3,784 / 473 do not land just under a whole number.
    const bottles = Math.floor(Math.round(((litres! * 1000) / bottleMl!) * 1e9) / 1e9);
    if (bottles < 1) return { perBottle: null, error: 'The batch is smaller than one bottle. Use a smaller bottle or a bigger batch.' };
    const sugarCost = (sugarG! / 1000) * sugarPrice!;
    const batchCost = tea! + sugarCost + flavour!;
    const perBottle = batchCost / bottles;
    const shopTotal = bottles * shopPrice!;
    const savePerBatch = shopTotal - batchCost;
    const savePerYear = savePerBatch * batches!;
    const saves = savePerBatch > 0.005;
    const costs = savePerBatch < -0.005;
    return {
      perBottle,
      batchCost,
      bottles,
      savePerBatch,
      savePerYear,
      tone: saves ? ('good' as const) : costs ? ('warn' as const) : ('ok' as const),
      badge: saves ? 'Cheaper than the shop' : costs ? 'Pricier than the shop' : 'About the same',
      note: saves
        ? `A $${fmt(batchCost, 2)} batch makes ${bottles} bottles at $${fmt(perBottle, 2)} each, against $${fmt(shopPrice!, 2)} in the shop. That saves $${fmt(savePerBatch, 2)} a batch, or $${fmt(savePerYear, 2)} over ${fmt(batches!, 0)} batches. One-off gear such as jars is not included.`
        : `A $${fmt(batchCost, 2)} batch makes ${bottles} bottles at $${fmt(perBottle, 2)} each, against $${fmt(shopPrice!, 2)} in the shop, so brewing ${costs ? `costs $${fmt(-savePerBatch, 2)} more per batch` : 'saves nothing'} at these prices. One-off gear such as jars is not included.`,
      chart: {
        type: 'bar',
        title: 'Cost per bottle',
        categories: ['Homemade', 'Shop'],
        series: [{ name: 'Per bottle', values: [perBottle, shopPrice!] }],
        format: { format: 'currency' },
        highlight: perBottle <= shopPrice! ? 0 : 1,
      },
      steps: [
        `Sugar = ${fmt(sugarG!, 0)} g ÷ 1,000 × $${fmt(sugarPrice!, 2)} = $${fmt(sugarCost, 2)}`,
        `Batch cost = $${fmt(tea!, 2)} + $${fmt(sugarCost, 2)} + $${fmt(flavour!, 2)} = $${fmt(batchCost, 2)}`,
        `Bottles = ${fmt(litres!, 2)} L × 1,000 ÷ ${fmt(bottleMl!, 0)} ml = ${bottles} (rounded down)`,
        `Per bottle = $${fmt(batchCost, 2)} ÷ ${bottles} = $${fmt(perBottle, 2)}`,
        `Saving per batch = ${bottles} × $${fmt(shopPrice!, 2)} − $${fmt(batchCost, 2)} = $${fmt(savePerBatch, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Batch cost = tea + sugar grams ÷ 1,000 × sugar price per kg + flavour',
      'Bottles = floor(batch litres × 1,000 ÷ bottle ml)',
      'Cost per bottle = batch cost ÷ bottles',
      'Saving per batch = bottles × shop price − batch cost',
    ],
    body: [
      'Kombucha is cheap to make from tea, sugar and fruit, and a bottle in the shop often costs several times more. This calculator adds up the ingredients in one batch, divides by the number of whole bottles it fills, and compares that with what you would pay in a shop.',
      'Only ingredients are counted. The jar, bottles and SCOBY are one-off gear, so if you want them in, add a share of their cost to the tea figure. Bottles are rounded down because a partial bottle is not worth selling or serving.',
      'Follow a trusted recipe and good hygiene when you brew. Alcohol content varies and is not modelled here. This is a cost calculator only and not health or medical advice.',
    ],
    faq: [
      { q: 'Does it include the jar and SCOBY?', a: 'No. They are one-off costs. To include them, spread their price over the batches you expect to make and add that to the tea cost.' },
      { q: 'Is homemade kombucha safe?', a: 'Follow a trusted recipe and hygiene and acidity guidance from a reliable source. This calculator only works out cost and is not medical advice.' },
      { q: 'What about alcohol content?', a: 'Fermented drinks contain a little alcohol, and the amount varies with the brew. It is not modelled here.' },
      { q: 'What do the default numbers give?', a: 'Tea $1.20, sugar 200 g at $1.80 per kg ($0.36) and $3.00 of fruit make a $4.56 batch. 3.8 litres fills 8 bottles of 473 ml, so $0.57 each. Against $3.75 in the shop that saves $25.44 a batch, or $661.44 over 26 batches.' },
    ],
  },
  related: ['coffee-cost-per-cup', 'smoothie-vs-cafe-savings', 'latte-factor'],
  examples: [
    // sugar 200÷1000×1.8=0.36; batch 1.2+0.36+3=4.56; bottles floor(3,800÷473=8.034)=8; per bottle 0.57; shop 8×3.75=30; saving 25.44; year 25.44×26=661.44
    { values: { litres: 3.8, tea: 1.2, sugarG: 200, sugarPrice: 1.8, flavour: 3, bottleMl: 473, shopPrice: 3.75, batches: 26 }, expect: { batchCost: 4.56, bottles: 8, perBottle: 0.57, savePerBatch: 25.44, savePerYear: 661.44 }, tolerance: 1e-6 },
    // exact division: 3×1000÷500=6 bottles; batch 1+0+2=3; per bottle 0.5; shop 6×2=12; saving 9; year 0
    { values: { litres: 3, tea: 1, sugarG: 0, sugarPrice: 2, flavour: 2, bottleMl: 500, shopPrice: 2, batches: 0 }, expect: { batchCost: 3, bottles: 6, perBottle: 0.5, savePerBatch: 9, savePerYear: 0 }, tolerance: 1e-6 },
    // shop cheaper than homemade: batch 10; 2 bottles at 1 L; shop 2×3=6; saving −4; year −4×10=−40
    { values: { litres: 2, tea: 4, sugarG: 0, sugarPrice: 0, flavour: 6, bottleMl: 1000, shopPrice: 3, batches: 10 }, expect: { batchCost: 10, bottles: 2, perBottle: 5, savePerBatch: -4, savePerYear: -40 }, tolerance: 1e-6 },
  ],
});
