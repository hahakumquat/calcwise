import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'bird-seed-needed',
  title: 'Winter Bird Seed Needed Calculator',
  category: 'everyday',
  description: 'How much bird seed does a winter of feeding take? Enter feeders, daily cups and days to get pounds of seed, bags to buy and the total cost.',
  keywords: ['how much bird seed do i need', 'winter bird feeding cost', 'bird seed calculator', 'bird feeder seed per day', 'bags of bird seed for winter'],
  updated: '2026-11-30',
  inputs: [
    { id: 'feeders', label: 'Number of feeders', type: 'number', default: 2, min: 0, step: 1, info: 'Feeders you refill.' },
    { id: 'cups', label: 'Seed used per feeder per day', type: 'number', suffix: 'cups', default: 1, min: 0, step: 0.25, info: 'Watch how fast a feeder empties for a week and use that. It varies a lot with the number of birds.' },
    { id: 'lbPerCup', label: 'Weight of a cup of seed', type: 'number', suffix: 'lb', default: 0.4, min: 0.05, step: 0.05, info: 'Seed mixes differ. Weigh one cup of yours on a kitchen scale. Many mixes are roughly 0.3 to 0.5 lb per cup.' },
    { id: 'days', label: 'Days to feed', type: 'number', default: 90, min: 0, step: 1, info: 'For example about 90 days for December to February.' },
    { id: 'bagLb', label: 'Bag size', type: 'number', suffix: 'lb', default: 20, min: 1, step: 1, info: 'Pounds in one bag.' },
    { id: 'bagPrice', label: 'Price per bag', type: 'number', prefix: '$', default: 18, min: 0, step: 0.5, info: 'Price of one bag.' },
  ],
  outputs: [
    { id: 'bags', label: 'Bags to buy', format: 'integer', primary: true, info: 'Total pounds ÷ bag size, rounded up.' },
    { id: 'totalLb', label: 'Seed needed', format: 'number', precision: 1, suffix: 'lb', info: 'Feeders × cups per day × pounds per cup × days.' },
    { id: 'cost', label: 'Total cost', format: 'currency', info: 'Bags × price per bag.' },
    { id: 'perDay', label: 'Seed per day', format: 'number', precision: 2, suffix: 'lb', info: 'Feeders × cups per day × pounds per cup.' },
  ],
  compute: (v) => {
    const f = num(v.feeders), c = num(v.cups), w = num(v.lbPerCup), d = num(v.days), b = num(v.bagLb), p = num(v.bagPrice);
    if ([f, c, w, d, b, p].some((x) => x === null)) return { bags: null };
    if (f! < 0 || c! < 0 || w! <= 0 || d! < 0 || b! < 1 || p! < 0) return { bags: null, error: 'Enter a cup weight above 0 and a bag size of at least 1 lb.' };
    const perDay = f! * c! * w!;
    const totalLb = perDay * d!;
    const bags = Math.ceil(totalLb / b! - 1e-9);
    const cost = bags * p!;
    return {
      bags,
      totalLb,
      cost,
      perDay,
      tone: 'ok',
      badge: `${bags} bag${bags === 1 ? '' : 's'} of seed`,
      chart: {
        type: 'bar',
        title: 'Seed needed vs bought (lb)',
        categories: ['Needed', 'Bought'],
        series: [{ name: 'Pounds', values: [+totalLb.toFixed(2), +(bags * b!).toFixed(2)] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Per day = ${fmt(f!)} feeders × ${fmt(c!)} cups × ${fmt(w!)} lb = ${fmt(+perDay.toFixed(3))} lb`,
        `Total = ${fmt(+perDay.toFixed(3))} lb × ${fmt(d!)} days = ${fmt(+totalLb.toFixed(2))} lb`,
        `Bags = ${fmt(+totalLb.toFixed(2))} ÷ ${fmt(b!)} lb = ${fmt(+(totalLb / b!).toFixed(2))}, rounded up to ${bags}`,
        `Cost = ${bags} × $${fmt(p!)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: 'Use one bag at a time and keep seed dry so it does not mould. Feeder use changes with weather, so recheck after a cold snap.',
    };
  },
  content: {
    formula: [
      'Seed per day = feeders × cups per feeder per day × pounds per cup',
      'Total pounds = seed per day × days',
      'Bags = total pounds ÷ bag size, rounded up',
      'Cost = bags × price per bag',
    ],
    body: [
      'How much seed a feeder uses depends on how many birds visit, so the best number is your own. Watch how many cups disappear per feeder over a week and enter that, together with the weight of a cup of your seed mix.',
      'The calculator multiplies feeders, cups and days, converts to pounds and rounds up to whole bags. A winter of feeding usually costs more than people expect, so it helps to see the number before the first cold snap.',
      'Everything runs in your browser and nothing is stored. For other winter running costs see the heating cost calculator and the firewood cord calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much seed for 2 feeders over 90 days?', a: 'At 1 cup per feeder per day and 0.4 lb per cup, you use 0.8 lb a day and 72 lb in total. That is 4 bags of 20 lb, costing $72 at $18 a bag.' },
      { q: 'How many pounds is a cup of bird seed?', a: 'It varies by mix. Many are roughly 0.3 to 0.5 lb per cup, so weigh a cup of yours on a kitchen scale.' },
      { q: 'Why does it round up the bags?', a: 'Seed is sold in whole bags. 72 lb needs 3.6 bags, so you buy 4.' },
      { q: 'Will my feeders use this much?', a: 'Use is a guess until you measure it. Track a week of refills and enter the average cups per feeder per day.' },
    ],
    sources: [],
  },
  related: ['pet-food-duration', 'heating-cost', 'firewood-cord', 'pet-lifetime-cost', 'cat-litter-cost'],
  examples: [
    // 2*1*0.4 = 0.8 lb/day; *90 = 72 lb; 72/20 = 3.6 -> 4 bags; 4*18 = 72
    { values: { feeders: 2, cups: 1, lbPerCup: 0.4, days: 90, bagLb: 20, bagPrice: 18 }, expect: { bags: 4, totalLb: 72, cost: 72, perDay: 0.8 }, tolerance: 1e-6 },
    // 1*0.5*0.35 = 0.175 lb/day; *30 = 5.25 lb; 5.25/15 -> 1 bag; $12
    { values: { feeders: 1, cups: 0.5, lbPerCup: 0.35, days: 30, bagLb: 15, bagPrice: 12 }, expect: { bags: 1, totalLb: 5.25, cost: 12, perDay: 0.175 }, tolerance: 1e-6 },
  ],
});
