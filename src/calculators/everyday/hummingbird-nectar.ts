import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'hummingbird-nectar',
  title: 'Hummingbird Nectar: Sugar and Water Per Week',
  category: 'everyday',
  description: 'How much sugar and water for hummingbird feeders? Enter feeders, cups, refills and the 4:1 ratio to get water, sugar in cups, grams and pounds.',
  keywords: ['hummingbird food recipe 4 to 1', 'hummingbird nectar calculator', 'how much sugar for hummingbird feeder', 'hummingbird feeder sugar water ratio', 'hummingbird nectar per week'],
  updated: '2026-12-01',
  inputs: [
    { id: 'feeders', label: 'Number of feeders', type: 'number', default: 2, min: 0, step: 1, info: 'Feeders you refill.' },
    { id: 'cups', label: 'Cups per feeder', type: 'number', suffix: 'cups', default: 1.5, min: 0, step: 0.25, info: 'Nectar held by one full feeder.' },
    { id: 'refills', label: 'Refills per week', type: 'number', default: 2, min: 0, step: 1, info: 'Change nectar every few days; in hot weather change it more often.' },
    { id: 'ratio', label: 'Water to sugar ratio', type: 'number', suffix: ': 1', default: 4, min: 1, step: 0.5, info: '4 means 4 parts water to 1 part sugar, the usual recipe.' },
  ],
  outputs: [
    { id: 'sugarCups', label: 'Sugar per week', format: 'number', precision: 2, suffix: 'cups', primary: true, info: 'Water cups ÷ ratio.' },
    { id: 'waterCups', label: 'Water per week', format: 'number', precision: 2, suffix: 'cups', info: 'Feeders × cups per feeder × refills.' },
    { id: 'sugarG', label: 'Sugar by weight', format: 'number', precision: 0, suffix: 'g', info: 'Sugar cups × 200 g, the weight of a cup of granulated sugar.' },
    { id: 'sugarLb', label: 'Sugar in pounds', format: 'number', precision: 2, suffix: 'lb', info: 'Grams ÷ 453.6.' },
  ],
  compute: (v) => {
    const f = num(v.feeders), c = num(v.cups), r = num(v.refills), q = num(v.ratio);
    if ([f, c, r, q].some((x) => x === null)) return { sugarCups: null };
    if (f! < 0 || c! < 0 || r! < 0 || q! < 1) return { sugarCups: null, error: 'Enter a ratio of at least 1 and other values of 0 or more.' };
    const waterCups = f! * c! * r!;
    const sugarCups = waterCups / q!;
    const sugarG = sugarCups * 200;
    const sugarLb = sugarG / 453.6;
    return {
      sugarCups, waterCups, sugarG, sugarLb,
      tone: 'ok',
      badge: `${fmt(+sugarCups.toFixed(2))} cups sugar`,
      note: `${fmt(+waterCups.toFixed(2))} cups of water at ${fmt(q!)}:1 takes ${fmt(+sugarCups.toFixed(2))} cups of plain white sugar, about ${fmt(+sugarG.toFixed(0))} g or ${fmt(+sugarLb.toFixed(2))} lb. Use plain white sugar only: no dye, honey or other sweeteners.`,
      chart: {
        type: 'bar',
        title: 'Cups per week',
        categories: ['Water', 'Sugar'],
        series: [{ name: 'Cups', values: [+waterCups.toFixed(2), +sugarCups.toFixed(2)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Water = ${fmt(f!)} × ${fmt(c!)} × ${fmt(r!)} = ${fmt(+waterCups.toFixed(2))} cups`,
        `Sugar = ${fmt(+waterCups.toFixed(2))} ÷ ${fmt(q!)} = ${fmt(+sugarCups.toFixed(2))} cups`,
        `Weight = ${fmt(+sugarCups.toFixed(2))} × 200 g = ${fmt(+sugarG.toFixed(0))} g = ${fmt(+sugarLb.toFixed(2))} lb`,
      ],
    };
  },
  content: {
    formula: ['Water (cups) = feeders × cups per feeder × refills', 'Sugar (cups) = water ÷ ratio', 'Sugar (g) = cups × 200', 'Sugar (lb) = grams ÷ 453.6'],
    body: [
      'The usual hummingbird nectar recipe is 4 parts water to 1 part plain white sugar. Two feeders holding 1.5 cups each, refilled twice a week, use 6 cups of water. At 4:1 that needs 1.5 cups of sugar, which is about 300 grams or 0.66 pounds.',
      'Use plain white table sugar only. Do not add red dye, honey, brown sugar or artificial sweeteners. Dye is not needed, because the feeder itself is usually red, and honey can grow harmful mold. Do not use store-bought nectar that contains dye or additives either.',
      'Dissolve the sugar in water, let it cool, and clean feeders each time you refill. Change the nectar more often in hot weather. The 200 g per cup figure is for granulated sugar; it varies a little with how it is packed.',
    ],
    sections: [],
    faq: [
      { q: 'How much sugar for 6 cups of water?', a: 'At the usual 4:1 ratio, 1.5 cups of sugar, which is about 300 grams or 0.66 pounds.' },
      { q: 'What is the hummingbird nectar ratio?', a: '4 parts water to 1 part sugar is the common recipe. You can change the ratio in the calculator.' },
      { q: 'Can I use honey, brown sugar or red dye?', a: 'No. Use plain white sugar only. Dye is not needed, and honey can grow harmful mold.' },
      { q: 'How often should I change the nectar?', a: 'Every few days, and more often in hot weather. Clean the feeder at each refill.' },
    ],
    sources: [
      { label: 'Audubon: How to make hummingbird nectar', url: 'https://www.audubon.org/news/how-make-hummingbird-nectar' },
    ],
  },
  related: ['bird-seed-needed', 'aquarium-water-change', 'pet-food-duration'],
  examples: [
    // water 2*1.5*2 = 6; sugar 6/4 = 1.5 cups; 1.5*200 = 300 g; 300/453.6 = 0.66138
    { values: { feeders: 2, cups: 1.5, refills: 2, ratio: 4 }, expect: { waterCups: 6, sugarCups: 1.5, sugarG: 300, sugarLb: 0.6613756613756614 }, tolerance: 1e-9 },
    // water 3*1*3 = 9; sugar 9/3 = 3 cups; 600 g
    { values: { feeders: 3, cups: 1, refills: 3, ratio: 3 }, expect: { waterCups: 9, sugarCups: 3, sugarG: 600 }, tolerance: 1e-9 },
  ],
});
