import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const n1 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 });

export default defineCalculator({
  slug: 'hay-bale-feed-duration',
  title: 'Hay Bale Feed Duration Calculator',
  category: 'everyday',
  description: 'Find how many days a stack of hay bales will last, and how many bales you need to get through winter, from bale weight, animals and daily feed.',
  keywords: ['how long will hay bales last', 'hay bale calculator', 'how many hay bales per horse', 'hay feed duration', 'winter hay needed', 'hay bales per day'],
  updated: '2026-12-01',
  inputs: [
    { id: 'bales', label: 'Bales on hand', type: 'number', default: 20, min: 0, max: 100000, step: 1, info: 'How many bales you have in the barn or stack.' },
    { id: 'weight', label: 'Weight per bale', type: 'number', default: 50, min: 1, max: 3000, step: 1, suffix: 'lb', info: 'Average weight of one bale. Weigh a few if you are not sure.' },
    { id: 'animals', label: 'Animals', type: 'number', default: 2, min: 1, max: 1000, step: 1, info: 'How many animals you feed from this stack.' },
    { id: 'feed', label: 'Feed per animal per day', type: 'number', default: 20, min: 0.1, max: 200, step: 0.5, suffix: 'lb', info: 'The hay you give each animal daily. This is your own figure.' },
    { id: 'period', label: 'Days to cover', type: 'number', default: 60, min: 1, max: 730, step: 1, suffix: 'days', info: 'How long you need the hay to last, such as the winter feeding season.' },
  ],
  outputs: [
    { id: 'days', label: 'Your hay lasts', format: 'number', precision: 1, suffix: ' days', primary: true, info: 'Total pounds of hay divided by pounds used per day.' },
    { id: 'totalLb', label: 'Total hay', format: 'number', precision: 0, suffix: ' lb', info: 'Bales times weight per bale.' },
    { id: 'dailyLb', label: 'Used per day', format: 'number', precision: 1, suffix: ' lb', info: 'Animals times feed per animal per day.' },
    { id: 'needed', label: 'Bales needed for the period', format: 'integer', info: 'Days to cover times daily use, divided by bale weight, rounded up.' },
    { id: 'short', label: 'Bales short (or spare)', format: 'integer', info: 'Bales needed minus bales on hand. Negative means you have spare bales.' },
  ],
  compute: (v) => {
    const bales = num(v.bales), w = num(v.weight), a = num(v.animals), f = num(v.feed), p = num(v.period);
    if (bales === null || w === null || a === null || f === null || p === null) return { days: null, note: 'Fill in every field.' };
    if (bales < 0 || w <= 0 || a <= 0 || f <= 0 || p <= 0) return { days: null, error: 'Weight, animals, feed and days must be above 0.' };
    const totalLb = bales * w;
    const daily = a * f;
    const days = totalLb / daily;
    const needed = Math.ceil((p * daily) / w - 1e-9);
    const short = needed - bales;
    return {
      days, totalLb, dailyLb: daily, needed, short,
      tone: short > 0 ? 'warn' : 'good',
      badge: short > 0 ? `${short} bales short` : 'Covered',
      note: 'Feed amounts are your own inputs, not advice. Ask a vet or your local extension office what your animals need.',
      chart: { type: 'bar', title: 'Bales: on hand vs needed', categories: ['On hand', 'Needed'], series: [{ name: 'Bales', values: [bales, needed] }], format: { format: 'integer' }, highlight: 1 },
      steps: [
        `Total = ${n1(bales)} × ${n1(w)} lb = ${n1(totalLb)} lb`,
        `Daily use = ${n1(a)} × ${n1(f)} lb = ${n1(daily)} lb`,
        `Days = ${n1(totalLb)} ÷ ${n1(daily)} = ${n1(days)}`,
        `Needed for ${n1(p)} days = ${n1(p)} × ${n1(daily)} ÷ ${n1(w)} = ${needed} bales (rounded up)`,
      ],
    };
  },
  content: {
    formula: ['Days = (bales × bale weight) ÷ (animals × feed per animal per day)', 'Bales needed = ceil(days to cover × daily use ÷ bale weight)', 'Shortfall = bales needed − bales on hand'],
    body: [
      'Planning winter hay is mostly division. Enter how many bales you have, what they weigh, how many animals you feed and how much each gets a day, and you will see how many days the stack lasts.',
      '20 bales of 50 lb is 1,000 lb. Two animals eating 20 lb a day each use 40 lb a day, so the stack lasts 1,000 ÷ 40 = 25 days. To cover 60 days you need 60 × 40 ÷ 50 = 48 bales, so you are 28 short.',
      'The feed amount is whatever you enter, and this tool gives no feeding advice. Ask a vet or your local extension office how much your animals need. For pet food, see the pet food duration calculator.',
    ],
    faq: [
      { q: 'How long do 20 bales of hay last for 2 animals?', a: 'With 50 lb bales and 20 lb per animal per day, 25 days: 1,000 lb ÷ 40 lb a day.' },
      { q: 'How many bales do I need for 60 days?', a: '48 bales with those numbers (60 × 40 ÷ 50), so 28 more than the 20 on hand.' },
      { q: 'How much hay should one animal eat?', a: 'That depends on the animal, its size and its work. Ask a vet or your extension office, then enter that figure.' },
      { q: 'Why is the bale count rounded up?', a: 'You cannot buy part of a bale, and running short is worse than having a spare.' },
    ],
    sources: [],
  },
  related: ['pet-food-duration', 'unit-price', 'pomodoro-planner'],
  examples: [
    // 20*50 = 1000; 2*20 = 40; 1000/40 = 25; 60*40/50 = 48; 48-20 = 28
    { values: { bales: 20, weight: 50, animals: 2, feed: 20, period: 60 }, expect: { totalLb: 1000, dailyLb: 40, days: 25, needed: 48, short: 28 }, tolerance: 1e-9 },
    // 10*40 = 400; 1*10 = 10; 40 days; 30*10/40 = 7.5 -> 8; 8-10 = -2
    { values: { bales: 10, weight: 40, animals: 1, feed: 10, period: 30 }, expect: { days: 40, needed: 8, short: -2 }, tolerance: 1e-9 },
  ],
});
