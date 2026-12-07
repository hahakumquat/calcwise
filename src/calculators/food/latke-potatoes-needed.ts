import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'latke-potatoes-needed',
  title: 'Latke Potatoes Needed Calculator',
  category: 'food',
  description: 'Find how many pounds of potatoes, onions and skillet batches you need for latkes at a Hanukkah party, plus the total frying time.',
  keywords: ['how many potatoes for latkes', 'how many latkes per person', 'latke calculator', 'hanukkah party food', 'latke frying time'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 10, min: 1, step: 1, info: 'How many people you are feeding.' },
    { id: 'each', label: 'Latkes per guest', type: 'number', default: 4, min: 0.5, step: 0.5, info: 'Three to four latkes each is a common serving at a party with other food.' },
    { id: 'perLb', label: 'Latkes per lb of potatoes (editable)', type: 'number', default: 6, min: 1, step: 0.5, info: 'Size and thickness change this. Smaller, thinner latkes give more per pound.' },
    { id: 'lbPerOnion', label: 'Pounds of potatoes per onion', type: 'number', default: 2, min: 0.5, step: 0.5, suffix: 'lb', info: 'One onion for every 2 pounds of potatoes is a common ratio. Check your recipe.' },
    { id: 'perBatch', label: 'Latkes per skillet batch', type: 'number', default: 8, min: 1, step: 1, info: 'How many latkes fit in your pan at once.' },
    { id: 'minutes', label: 'Minutes per batch', type: 'number', default: 8, min: 1, step: 1, suffix: 'min', info: 'Frying time for one batch, both sides.' },
  ],
  outputs: [
    { id: 'buy', label: 'Potatoes to buy', format: 'integer', primary: true, suffix: 'lb', info: 'Potatoes needed, rounded up to whole pounds.' },
    { id: 'latkes', label: 'Latkes', format: 'integer', info: 'Guests × latkes per guest, rounded up.' },
    { id: 'potatoes', label: 'Potatoes needed', format: 'number', precision: 2, suffix: 'lb', info: 'Latkes ÷ latkes per pound.' },
    { id: 'onions', label: 'Onions', format: 'integer', info: 'Potatoes ÷ pounds per onion, rounded up.' },
    { id: 'batches', label: 'Skillet batches', format: 'integer', info: 'Latkes ÷ latkes per batch, rounded up.' },
    { id: 'fryMin', label: 'Frying time', format: 'integer', suffix: 'min', info: 'Batches × minutes per batch.' },
  ],
  compute: (v) => {
    const g = num(v.guests), e = num(v.each), pl = num(v.perLb), lo = num(v.lbPerOnion), pb = num(v.perBatch), m = num(v.minutes);
    if (g === null || e === null || pl === null || lo === null || pb === null || m === null || g <= 0 || e <= 0 || pl <= 0 || lo <= 0 || pb <= 0 || m <= 0) return { buy: null };
    const latkes = ceilSafe(g * e);
    const potatoes = latkes / pl;
    const buy = ceilSafe(potatoes);
    const onions = ceilSafe(potatoes / lo);
    const batches = ceilSafe(latkes / pb);
    const fryMin = batches * m;
    return {
      buy, latkes, potatoes, onions, batches, fryMin,
      tone: 'good',
      badge: `${buy} lb potatoes`,
      note: 'Size, thickness and pan all change the numbers. For the rest of the menu, see the party food quantity calculator.',
      chart: {
        type: 'bar',
        title: 'Potatoes needed vs bought (lb)',
        categories: ['Needed', 'Buy'],
        series: [{ name: 'Pounds', values: [+potatoes.toFixed(2), buy] }],
        format: { format: 'number', suffix: 'lb' },
        highlight: 1,
      },
      steps: [
        `Latkes = ${fmt(g, 0)} × ${fmt(e)} = ${latkes}`,
        `Potatoes = ${latkes} ÷ ${fmt(pl)} = ${fmt(potatoes)} lb, buy ${buy} lb`,
        `Onions = ${fmt(potatoes)} ÷ ${fmt(lo)}, rounded up to ${onions}`,
        `Batches = ${latkes} ÷ ${fmt(pb, 0)}, rounded up to ${batches}; frying = ${batches} × ${fmt(m, 0)} = ${fryMin} min`,
      ],
    };
  },
  content: {
    formula: ['Latkes = guests × latkes per guest', 'Potatoes (lb) = latkes ÷ latkes per lb', 'Onions = ceiling of potatoes ÷ lb per onion', 'Frying minutes = ceiling of latkes ÷ per batch × minutes per batch'],
    body: [
      'Multiply guests by latkes each, then divide by how many latkes a pound of potatoes makes. Round the pounds up when you shop, and work out onions and frying batches from the same count.',
      'Example: 10 guests at 4 latkes is 40 latkes. At 6 latkes a pound that is 6.67 pounds, so buy 7 pounds. You need 4 onions (6.67 ÷ 2 rounded up) and 5 batches of 8, which is 5 × 8 = 40 minutes of frying.',
      'Latke size and thickness vary, so edit the latkes per pound. See the Hanukkah candles calculator for the evenings, and the party food quantity calculator for the rest of the menu.',
    ],
    faq: [
      { q: 'How many potatoes for 40 latkes?', a: '40 ÷ 6 is 6.67 pounds, so buy 7 pounds at 6 latkes per pound.' },
      { q: 'How many latkes per person?', a: 'The default is 4 each. Change it for your menu.' },
      { q: 'How long will frying take?', a: '40 latkes in batches of 8 is 5 batches. At 8 minutes each that is 40 minutes.' },
    ],
  },
  related: ['hanukkah-candles', 'party-food-quantity', 'chicken-wings-needed'],
  examples: [
    // 10x4=40; 40/6=6.667 -> buy 7; onions ceil(3.33)=4; batches 5; 40 min
    { values: { guests: 10, each: 4, perLb: 6, lbPerOnion: 2, perBatch: 8, minutes: 8 }, expect: { latkes: 40, potatoes: 40 / 6, buy: 7, onions: 4, batches: 5, fryMin: 40 }, tolerance: 1e-9 },
  ],
});
