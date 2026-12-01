import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'brisket-raw-weight',
  title: 'Brisket Raw Weight Calculator',
  category: 'food',
  description: 'Work out how many pounds of raw brisket to buy for a holiday crowd from guests, cooked portion size, cooking yield and a leftovers allowance.',
  keywords: ['how much brisket per person', 'brisket raw weight', 'how much brisket to buy', 'brisket for 20 people', 'brisket yield calculator', 'holiday brisket'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 12, min: 1, step: 1, info: 'How many people will eat brisket.' },
    { id: 'portion', label: 'Cooked portion per guest', type: 'number', default: 0.5, min: 0.05, step: 0.05, suffix: 'lb', info: 'A holiday serving is about 1/3 to 1/2 pound of cooked brisket.' },
    { id: 'yield', label: 'Cooking yield (editable)', type: 'number', default: 50, min: 10, max: 100, step: 1, suffix: '%', info: 'Brisket loses about half its raw weight to fat trimming and moisture. 50 percent is a common figure.' },
    { id: 'extra', label: 'Extra for leftovers', type: 'number', default: 0, min: 0, max: 200, step: 5, suffix: '%', info: 'Add a percentage on top of the cooked weight if you want leftovers.' },
  ],
  outputs: [
    { id: 'raw', label: 'Raw brisket to buy', format: 'number', precision: 1, suffix: 'lb', primary: true, info: 'Cooked weight needed ÷ cooking yield.' },
    { id: 'cooked', label: 'Cooked brisket needed', format: 'number', precision: 2, suffix: 'lb', info: 'Guests × portion × (1 + leftovers).' },
  ],
  compute: (v) => {
    const g = num(v.guests), p = num(v.portion), y = num(v.yield), x = num(v.extra) ?? 0;
    if (g === null || p === null || y === null || g <= 0 || p <= 0 || y <= 0 || y > 100 || x < 0) return { raw: null };
    const cooked = g * p * (1 + x / 100);
    const raw = cooked / (y / 100);
    return {
      raw, cooked,
      tone: 'good',
      badge: `${fmt(raw, 1)} lb raw`,
      note: 'Yield depends on the cut, how much fat you trim and how long it cooks. For other holiday meats, see the ham and prime rib calculators.',
      chart: {
        type: 'bar',
        title: 'Raw weight by cooking yield (lb)',
        categories: ['40%', '50%', '60%'],
        series: [{ name: 'Raw lb', values: [40, 50, 60].map((q) => +(cooked / (q / 100)).toFixed(1)) }],
        format: { format: 'number', suffix: 'lb' },
        highlight: [40, 50, 60].indexOf(y),
      },
      steps: [
        `Cooked needed = ${fmt(g, 1)} × ${fmt(p)} × ${fmt(1 + x / 100)} = ${fmt(cooked)} lb`,
        `Raw = ${fmt(cooked)} ÷ ${fmt(y / 100)} = ${fmt(raw, 1)} lb`,
      ],
    };
  },
  content: {
    formula: ['Cooked needed = guests × portion × (1 + leftovers %)', 'Raw weight = cooked needed ÷ cooking yield'],
    body: [
      'Brisket shrinks a lot. Between trimming and cooking out fat and water, a raw brisket often ends up at around half its starting weight. To feed a crowd you work backward: decide how much cooked meat each guest gets, then divide by the yield to find what to buy.',
      'Example: 12 guests at 1/2 pound cooked each need 6 pounds cooked. At 50 percent yield that is 12 pounds raw. For 20 guests at 0.4 pounds with a 25 percent leftovers allowance, you need 10 pounds cooked and 20 pounds raw.',
      'Yield varies with the cut and how closely you trim, so change the yield box if you know yours. For cooking time, see the roast cooking time calculator.',
    ],
    faq: [
      { q: 'How much brisket per person?', a: 'Plan about 1/3 to 1/2 pound cooked per guest. At 1/2 pound and 50 percent yield, that is 1 pound raw per guest.' },
      { q: 'How much brisket for 12 guests?', a: '12 × 0.5 = 6 pounds cooked, and 6 ÷ 0.5 = 12 pounds raw.' },
      { q: 'How much for 20 guests with leftovers?', a: 'At 0.4 pounds each with 25 percent extra, you need 10 pounds cooked and 20 pounds raw at 50 percent yield.' },
    ],
  },
  related: ['roast-cooking-time', 'holiday-ham-size', 'prime-rib-size', 'cooked-meat-yield'],
  examples: [
    // 12 x 0.5 = 6 cooked; 6 / 0.5 = 12 raw
    { values: { guests: 12, portion: 0.5, yield: 50, extra: 0 }, expect: { cooked: 6, raw: 12 }, tolerance: 1e-9 },
    // 20 x 0.4 x 1.25 = 10 cooked; / 0.5 = 20 raw
    { values: { guests: 20, portion: 0.4, yield: 50, extra: 25 }, expect: { cooked: 10, raw: 20 }, tolerance: 1e-9 },
  ],
});
