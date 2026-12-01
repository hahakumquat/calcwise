import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'trash-bags-per-year',
  title: 'Trash Bags Needed Per Year Calculator',
  category: 'everyday',
  description: 'How many trash bags do you use in a year? Enter bags per week, bags per box and box price to get yearly bags, boxes to buy and the annual cost.',
  keywords: ['how many trash bags per year', 'trash bag cost per year', 'garbage bags boxes needed', 'trash bag usage', 'trash bag budget'],
  updated: '2026-12-01',
  inputs: [
    { id: 'perWeek', label: 'Bags used per week', type: 'number', default: 7, min: 0.5, step: 0.5, info: 'Count every bag you take out: kitchen, bathroom and bins.' },
    { id: 'perBox', label: 'Bags per box', type: 'number', default: 40, min: 1, step: 5, info: 'Check the label. Boxes often hold 20 to 150 bags.' },
    { id: 'price', label: 'Price per box', type: 'number', prefix: '$', default: 12, min: 0, step: 0.5, info: 'What you pay for one box.' },
  ],
  outputs: [
    { id: 'boxes', label: 'Boxes to buy per year', format: 'integer', primary: true, info: 'Bags per year ÷ bags per box, rounded up.' },
    { id: 'bags', label: 'Bags per year', format: 'integer', info: 'Bags per week × 52.' },
    { id: 'annual', label: 'Cost per year', format: 'currency', info: 'Boxes to buy × price per box.' },
    { id: 'weeks', label: 'Weeks per box', format: 'number', precision: 1, suffix: 'weeks', info: 'Bags per box ÷ bags per week.' },
  ],
  compute: (v) => {
    const w = num(v.perWeek), b = num(v.perBox), p = num(v.price);
    if ([w, b, p].some((q) => q === null)) return { boxes: null };
    if (w! <= 0 || b! < 1 || p! < 0) return { boxes: null, error: 'Enter bags per week above 0, at least 1 bag per box, and a price of 0 or more.' };
    const bagsExact = w! * 52;
    const bags = Math.ceil(Math.round(bagsExact * 1e9) / 1e9 - 1e-9);
    const boxes = Math.ceil(bags / b! - 1e-9);
    const annual = boxes * p!;
    const weeks = b! / w!;
    return {
      boxes,
      bags,
      annual,
      weeks,
      chart: {
        type: 'bar',
        title: 'Bags per year vs bought',
        categories: ['Bags used', 'Bags bought'],
        series: [{ name: 'Bags', values: [bags, boxes * b!] }],
        format: { format: 'integer' },
      },
      tone: 'good',
      badge: `${fmt(boxes)} boxes, $${fmt(+annual.toFixed(2))} a year`,
      steps: [
        `Bags per year = ${fmt(w!)} × 52 = ${fmt(bags)}`,
        `Boxes = ${fmt(bags)} ÷ ${fmt(b!)} = ${fmt(+(bags / b!).toFixed(2))}, rounded up = ${fmt(boxes)}`,
        `Cost = ${fmt(boxes)} × $${fmt(p!)} = $${fmt(+annual.toFixed(2))}`,
      ],
      note: 'This assumes 52 weeks and whole boxes. If you buy in bulk, any bags left over carry into next year.',
    };
  },
  content: {
    formula: [
      'Bags per year = bags per week × 52',
      'Boxes = bags per year ÷ bags per box, rounded up',
      'Cost per year = boxes × price per box',
    ],
    body: [
      'Trash bags are a small cost that repeats all year. Count how many bags you take out in a typical week and this tool turns it into boxes and dollars.',
      'Enter your own box size and price. Comparing a few brands by price per bag is easy once you know your yearly total.',
      'Everything runs in your browser and nothing is stored. See also the unit price and paper towel vs cloth calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many bags is 7 a week over a year?', a: '7 × 52 = 364 bags.' },
      { q: 'How many boxes of 40 is that?', a: '364 ÷ 40 = 9.1, so you buy 10 boxes.' },
      { q: 'What does that cost at $12 per box?', a: '10 × $12 = $120 per year.' },
      { q: 'How long does one box last?', a: '40 ÷ 7 = 5.7 weeks at 7 bags a week.' },
    ],
    sources: [],
  },
  related: ['unit-price', 'paper-towel-vs-cloth', 'laundry-cost'],
  examples: [
    // 7*52 = 364 bags; 364/40 = 9.1 -> 10 boxes; 10*12 = 120; weeks 40/7 = 5.714
    { values: { perWeek: 7, perBox: 40, price: 12 }, expect: { boxes: 10, bags: 364, annual: 120 }, tolerance: 1e-6 },
    // 3*52 = 156 bags; 156/50 = 3.12 -> 4 boxes; 4*10 = 40
    { values: { perWeek: 3, perBox: 50, price: 10 }, expect: { boxes: 4, bags: 156, annual: 40 }, tolerance: 1e-6 },
  ],
});
