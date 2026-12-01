import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'water-bottle-refills',
  title: 'Water Bottle Refills Calculator',
  category: 'health',
  description: 'How many times do you need to refill your bottle? Enter your daily water goal and bottle size to get refills per day and how many to drink each waking hour.',
  keywords: ['water bottle refills per day', 'how many bottles of water a day', 'water bottle size calculator', 'daily water goal bottle', 'refills per day'],
  updated: '2026-12-01',
  inputs: [
    { id: 'goal', label: 'Daily water goal', type: 'number', suffix: 'oz', default: 96, min: 0, step: 4, info: 'Your own goal in fluid ounces. This tool does not set one for you.' },
    { id: 'bottle', label: 'Bottle size', type: 'number', suffix: 'oz', default: 32, min: 1, step: 1, info: 'Common sizes are 16, 24, 32 and 40 oz.' },
    { id: 'hours', label: 'Waking hours', type: 'number', suffix: 'h', default: 16, min: 1, max: 24, step: 1, info: 'Hours you are awake and able to drink.' },
  ],
  outputs: [
    { id: 'bottles', label: 'Bottles per day', format: 'number', precision: 1, primary: true, info: 'Goal ÷ bottle size.' },
    { id: 'refills', label: 'Refills after the first fill', format: 'integer', info: 'Bottles per day, rounded up, minus one.' },
    { id: 'perHour', label: 'Ounces per waking hour', format: 'number', precision: 1, suffix: 'oz', info: 'Goal ÷ waking hours.' },
  ],
  compute: (v) => {
    const g = num(v.goal), b = num(v.bottle), h = num(v.hours);
    if ([g, b, h].some((q) => q === null)) return { bottles: null };
    if (g! < 0 || b! < 1 || h! < 1) return { bottles: null, error: 'Enter a goal of 0 or more, a bottle of at least 1 oz and at least 1 waking hour.' };
    const bottles = g! / b!;
    const full = Math.ceil(bottles - 1e-9);
    const refills = Math.max(0, full - 1);
    const perHour = g! / h!;
    return {
      bottles,
      refills,
      perHour,
      chart: {
        type: 'bar',
        title: 'Ounces: goal vs bottles filled',
        categories: ['Goal', 'Bottles filled'],
        series: [{ name: 'Ounces', values: [g!, full * b!] }],
        format: { format: 'number' },
      },
      tone: 'good',
      badge: `${fmt(+bottles.toFixed(1))} bottles, ${refills} refills`,
      steps: [
        `Bottles = ${fmt(g!)} ÷ ${fmt(b!)} = ${fmt(+bottles.toFixed(2))}`,
        `Full bottles, rounded up = ${full}, so ${refills} refills after the first fill`,
        `Per waking hour = ${fmt(g!)} ÷ ${fmt(h!)} = ${fmt(+perHour.toFixed(2))} oz`,
      ],
      note: 'This is arithmetic on a goal you choose. It is not medical advice; needs vary, so ask a clinician if unsure.',
    };
  },
  content: {
    formula: [
      'Bottles per day = daily goal ÷ bottle size',
      'Refills = bottles per day, rounded up, minus 1',
      'Ounces per hour = daily goal ÷ waking hours',
    ],
    body: [
      'Pick a daily goal in ounces, then divide by the size of your bottle to see how many bottles that is. The first fill does not count as a refill, so refills are one fewer than the bottles you finish.',
      'The per-hour figure helps you pace: a bottle every few hours is easier to keep up than catching up at night.',
      'Everything runs in your browser and nothing is stored. See also the water intake calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many 32 oz bottles is 96 oz?', a: '96 ÷ 32 = 3 bottles, which is 2 refills after the first fill.' },
      { q: 'How much is that per waking hour?', a: '96 ÷ 16 = 6 oz an hour.' },
      { q: 'What if the goal is not a whole number of bottles?', a: 'The bottle count rounds up, so a 100 oz goal in 32 oz bottles is 3.1 bottles, or 4 fills.' },
      { q: 'What goal should I use?', a: 'This tool does not say. Use your own goal or the water intake calculator, and ask a clinician if unsure.' },
    ],
    sources: [],
  },
  related: ['water-intake', 'bottled-water-vs-filter'],
  examples: [
    // 96/32 = 3; refills 2; 96/16 = 6
    { values: { goal: 96, bottle: 32, hours: 16 }, expect: { bottles: 3, refills: 2, perHour: 6 }, tolerance: 1e-6 },
    // 100/24 = 4.1667 -> 5 fills -> 4 refills; 100/10 = 10
    { values: { goal: 100, bottle: 24, hours: 10 }, expect: { bottles: 100 / 24, refills: 4, perHour: 10 }, tolerance: 1e-6 },
  ],
});
