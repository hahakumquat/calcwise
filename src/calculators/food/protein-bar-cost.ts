import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'protein-bar-cost',
  title: 'Protein Bar Cost Calculator',
  category: 'food',
  description: 'Work out what homemade protein bars cost each and per 10 g of protein, and how much you save a year against shop-bought bars at the price you pay.',
  keywords: ['protein bar cost', 'homemade protein bars vs store bought', 'cost per protein bar', 'protein bar cost per gram of protein', 'diy protein bar savings'],
  updated: '2026-12-11',
  inputs: [
    { id: 'bars', label: 'Bars per batch', type: 'number', default: 12, min: 1, step: 1, info: 'How many bars one batch makes once cut.' },
    { id: 'powderG', label: 'Protein powder per batch', type: 'number', suffix: 'g', default: 300, min: 0, step: 25, info: 'Grams of protein powder in the batch.' },
    { id: 'powderPrice', label: 'Protein powder price per kg', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'What a kilogram of your protein powder costs.' },
    { id: 'oatsG', label: 'Oats per batch', type: 'number', suffix: 'g', default: 200, min: 0, step: 25, info: 'Grams of oats or other dry base.' },
    { id: 'oatsPrice', label: 'Oats price per kg', type: 'number', prefix: '$', default: 3, min: 0, step: 0.25, info: 'What a kilogram of oats costs.' },
    { id: 'butterG', label: 'Nut butter per batch', type: 'number', suffix: 'g', default: 250, min: 0, step: 25, info: 'Grams of peanut or other nut butter.' },
    { id: 'butterPrice', label: 'Nut butter price per kg', type: 'number', prefix: '$', default: 8, min: 0, step: 0.5, info: 'What a kilogram of nut butter costs.' },
    { id: 'other', label: 'Other ingredients per batch', type: 'number', prefix: '$', default: 2, min: 0, step: 0.25, info: 'Honey, chocolate, milk, vanilla and anything else, per batch.' },
    { id: 'proteinG', label: 'Protein per bar', type: 'number', suffix: 'g', default: 15, min: 0.1, step: 1, info: 'Grams of protein in one homemade bar, from your ingredient labels.' },
    { id: 'shopPrice', label: 'Shop price per bar', type: 'number', prefix: '$', default: 2.5, min: 0, step: 0.1, info: 'What a shop-bought bar costs you.' },
    { id: 'perWeek', label: 'Bars per week', type: 'number', default: 5, min: 0, step: 1, info: 'How many bars you eat in a week.' },
  ],
  outputs: [
    { id: 'perBar', label: 'Cost per bar', format: 'currency', primary: true, info: 'Batch cost ÷ bars per batch.' },
    { id: 'batchCost', label: 'Cost per batch', format: 'currency', info: 'Powder + oats + nut butter + other ingredients.' },
    { id: 'per10g', label: 'Cost per 10 g of protein', format: 'currency', info: 'Cost per bar ÷ protein per bar × 10.' },
    { id: 'savePerBar', label: 'Saving per bar', format: 'currency', info: 'Shop price − homemade cost per bar.' },
    { id: 'savePerYear', label: 'Saving per year', format: 'currency', info: 'Saving per bar × bars per week × 52.' },
  ],
  compute: (v) => {
    const bars = num(v.bars), powderG = num(v.powderG), powderPrice = num(v.powderPrice), oatsG = num(v.oatsG), oatsPrice = num(v.oatsPrice);
    const butterG = num(v.butterG), butterPrice = num(v.butterPrice), other = num(v.other), proteinG = num(v.proteinG);
    const shopPrice = num(v.shopPrice), perWeek = num(v.perWeek);
    const all = [bars, powderG, powderPrice, oatsG, oatsPrice, butterG, butterPrice, other, proteinG, shopPrice, perWeek];
    if (all.some((x) => x === null)) return { perBar: null };
    if (bars! < 1 || proteinG! <= 0 || all.some((x) => (x as number) < 0)) {
      return { perBar: null, error: 'Enter at least 1 bar per batch, protein per bar above 0, and other values of 0 or more.' };
    }
    const powderCost = (powderG! / 1000) * powderPrice!;
    const oatsCost = (oatsG! / 1000) * oatsPrice!;
    const butterCost = (butterG! / 1000) * butterPrice!;
    const batchCost = powderCost + oatsCost + butterCost + other!;
    const perBar = batchCost / bars!;
    const per10g = (perBar / proteinG!) * 10;
    const savePerBar = shopPrice! - perBar;
    const savePerYear = savePerBar * perWeek! * 52;
    const saves = savePerBar > 0.005;
    const costs = savePerBar < -0.005;
    return {
      perBar, batchCost, per10g, savePerBar, savePerYear,
      tone: saves ? ('good' as const) : costs ? ('warn' as const) : ('ok' as const),
      badge: saves ? 'Cheaper than the shop' : costs ? 'Pricier than the shop' : 'About the same',
      note: saves
        ? `A $${fmt(batchCost, 2)} batch makes ${fmt(bars!, 0)} bars at $${fmt(perBar, 2)} each, against $${fmt(shopPrice!, 2)} in the shop. That saves $${fmt(savePerBar, 2)} a bar, or $${fmt(savePerYear, 2)} a year at ${fmt(perWeek!, 0)} bars a week. Your time is not counted.`
        : `A $${fmt(batchCost, 2)} batch makes ${fmt(bars!, 0)} bars at $${fmt(perBar, 2)} each, against $${fmt(shopPrice!, 2)} in the shop, so making them ${costs ? `costs $${fmt(-savePerBar, 2)} more per bar` : 'saves nothing'} at these prices.`,
      chart: {
        type: 'bar',
        title: 'Cost per bar',
        categories: ['Homemade', 'Shop'],
        series: [{ name: 'Per bar', values: [perBar, shopPrice!] }],
        format: { format: 'currency' },
        highlight: perBar <= shopPrice! ? 0 : 1,
      },
      steps: [
        `Powder = ${fmt(powderG!, 0)} g ÷ 1,000 × $${fmt(powderPrice!, 2)} = $${fmt(powderCost, 2)}; oats = $${fmt(oatsCost, 2)}; nut butter = $${fmt(butterCost, 2)}`,
        `Batch cost = $${fmt(powderCost, 2)} + $${fmt(oatsCost, 2)} + $${fmt(butterCost, 2)} + $${fmt(other!, 2)} = $${fmt(batchCost, 2)}`,
        `Per bar = $${fmt(batchCost, 2)} ÷ ${fmt(bars!, 0)} = $${fmt(perBar, 2)}`,
        `Per 10 g protein = $${fmt(perBar, 2)} ÷ ${fmt(proteinG!, 1)} g × 10 = $${fmt(per10g, 2)}`,
        `Saving per year = ($${fmt(shopPrice!, 2)} − $${fmt(perBar, 2)}) × ${fmt(perWeek!, 0)} × 52 = $${fmt(savePerYear, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Batch cost = powder g ÷ 1,000 × powder price + oats g ÷ 1,000 × oat price + nut butter g ÷ 1,000 × butter price + other',
      'Cost per bar = batch cost ÷ bars per batch',
      'Cost per 10 g protein = cost per bar ÷ protein per bar × 10',
      'Saving per year = (shop price − cost per bar) × bars per week × 52',
    ],
    body: [
      'Shop protein bars are convenient but pricey. A batch made from protein powder, oats and nut butter usually costs far less per bar. This calculator adds up your ingredients, divides by the number of bars, and compares the cost with a shop bar.',
      'The cost per 10 g of protein helps when your bars differ in size or protein. Take the protein per bar from your ingredient labels. Only ingredients are counted, not your time, the tin or the fridge space.',
      'This is a cost calculator only and not nutrition advice. Check the labels on shop bars and your ingredients if you have allergies.',
    ],
    faq: [
      { q: 'How much does a homemade protein bar cost?', a: 'With the defaults, powder costs $7.50, oats $0.60 and nut butter $2.00. With $2.00 of other ingredients the batch is $12.10, or $1.01 a bar across 12 bars.' },
      { q: 'How much protein does that cost?', a: 'At 15 g of protein per bar, $1.01 ÷ 15 × 10 is $0.67 per 10 g of protein.' },
      { q: 'How much do I save against a $2.50 shop bar?', a: '$2.50 − $1.01 is $1.49 a bar. At 5 bars a week for 52 weeks that is $387.83 a year.' },
      { q: 'Does it include my time?', a: 'No. Only the ingredients you enter are counted.' },
    ],
  },
  related: ['protein-cost', 'calories-per-dollar', 'trail-mix-batch'],
  examples: [
    // powder .3×25=7.5; oats .2×3=0.6; butter .25×8=2; batch 7.5+0.6+2+2=12.1; per bar 12.1÷12=1.008333; per 10 g 1.008333÷15×10=0.672222; save 2.5−1.008333=1.491667; year 1.491667×5×52=387.833333
    { values: { bars: 12, powderG: 300, powderPrice: 25, oatsG: 200, oatsPrice: 3, butterG: 250, butterPrice: 8, other: 2, proteinG: 15, shopPrice: 2.5, perWeek: 5 }, expect: { batchCost: 12.1, perBar: 1.008333, per10g: 0.672222, savePerBar: 1.491667, savePerYear: 387.833333 }, tolerance: 1e-6 },
    // only powder: 1,000 g × 20 per kg = 20; 10 bars → 2 each; 20 g protein → 1 per 10 g; shop 3 → save 1; year 1×2×52=104
    { values: { bars: 10, powderG: 1000, powderPrice: 20, oatsG: 0, oatsPrice: 0, butterG: 0, butterPrice: 0, other: 0, proteinG: 20, shopPrice: 3, perWeek: 2 }, expect: { batchCost: 20, perBar: 2, per10g: 1, savePerBar: 1, savePerYear: 104 }, tolerance: 1e-6 },
    // shop cheaper: batch 8 over 4 bars = 2 each; 10 g protein → 2 per 10 g; shop 1.5 → save −0.5; year −0.5×3×52=−78
    { values: { bars: 4, powderG: 0, powderPrice: 0, oatsG: 0, oatsPrice: 0, butterG: 0, butterPrice: 0, other: 8, proteinG: 10, shopPrice: 1.5, perWeek: 3 }, expect: { batchCost: 8, perBar: 2, per10g: 2, savePerBar: -0.5, savePerYear: -78 }, tolerance: 1e-6 },
  ],
});
