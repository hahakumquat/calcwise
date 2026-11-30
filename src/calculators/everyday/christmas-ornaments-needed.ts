import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'christmas-ornaments-needed',
  title: 'Christmas Ornaments Needed for Your Tree',
  category: 'everyday',
  description: 'How many ornaments does your tree need? Enter its height and how full you like it, subtract what you own, and get how many to buy, boxes and cost.',
  keywords: ['how many ornaments for a christmas tree', 'ornaments per foot of tree', 'christmas tree ornament calculator', 'how many ornaments do i need', 'ornament budget'],
  updated: '2026-11-30',
  inputs: [
    { id: 'height', label: 'Tree height', type: 'number', suffix: 'ft', default: 7.5, min: 0, step: 0.5, info: 'Height of the tree in feet.' },
    { id: 'perFoot', label: 'Ornaments per foot of height', type: 'number', default: 12, min: 0, step: 1, info: 'Your own style choice. Around 8 is sparse, 12 is full and 20 or more is packed. This is a rule of thumb, not a standard.' },
    { id: 'owned', label: 'Ornaments you already own', type: 'number', default: 60, min: 0, step: 1, info: 'Count the ones you will actually hang.' },
    { id: 'price', label: 'Price per new ornament', type: 'number', prefix: '$', default: 1.5, min: 0, step: 0.25, info: 'Average price per ornament, including any box discount.' },
    { id: 'boxSize', label: 'Ornaments per box', type: 'number', default: 12, min: 1, step: 1, info: 'How many come in one pack.' },
  ],
  outputs: [
    { id: 'toBuy', label: 'Ornaments to buy', format: 'integer', primary: true, info: 'Ornaments needed minus ornaments owned, never below 0.' },
    { id: 'needed', label: 'Ornaments needed in total', format: 'integer', info: 'Height × ornaments per foot, rounded up.' },
    { id: 'boxes', label: 'Boxes to buy', format: 'integer', info: 'Ornaments to buy ÷ ornaments per box, rounded up.' },
    { id: 'cost', label: 'Cost of the boxes', format: 'currency', info: 'Boxes × ornaments per box × price per ornament.' },
  ],
  compute: (v) => {
    const h = num(v.height), pf = num(v.perFoot), own = num(v.owned), price = num(v.price), box = num(v.boxSize);
    if ([h, pf, own, price, box].some((x) => x === null)) return { toBuy: null };
    if (h! <= 0 || pf! <= 0 || own! < 0 || price! < 0 || box! < 1) return { toBuy: null, error: 'Enter a tree height, ornaments per foot and a box size of at least 1.' };
    const needed = Math.ceil(h! * pf! - 1e-9);
    const toBuy = Math.max(0, needed - Math.floor(own!));
    const boxes = Math.ceil(toBuy / Math.floor(box!) - 1e-9);
    const cost = boxes * Math.floor(box!) * price!;
    const covered = Math.min(needed, Math.floor(own!));
    return {
      toBuy,
      needed,
      boxes,
      cost,
      tone: toBuy === 0 ? 'good' : 'ok',
      badge: toBuy === 0 ? 'You have enough' : `${toBuy} to buy`,
      chart: {
        type: 'donut',
        title: 'Ornaments on the tree',
        slices: [
          { label: 'Already own', value: covered },
          { label: 'To buy', value: toBuy },
        ].filter((s) => s.value > 0),
        format: { format: 'integer' },
        centerLabel: 'total',
        centerValue: fmt(needed),
      },
      steps: [
        `Needed = ${fmt(h!)} ft × ${fmt(pf!)} per ft = ${fmt(+(h! * pf!).toFixed(2))}, rounded up to ${fmt(needed)}`,
        `To buy = ${fmt(needed)} − ${fmt(Math.floor(own!))} owned = ${fmt(toBuy)}`,
        `Boxes = ${fmt(toBuy)} ÷ ${fmt(Math.floor(box!))} per box, rounded up to ${fmt(boxes)}`,
        `Cost = ${fmt(boxes)} × ${fmt(Math.floor(box!))} × $${fmt(price!)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: boxes * Math.floor(box!) > toBuy ? `Buying whole boxes leaves ${fmt(boxes * Math.floor(box!) - toBuy)} spare ornaments.` : undefined,
    };
  },
  content: {
    formula: [
      'Ornaments needed = tree height × ornaments per foot, rounded up',
      'To buy = needed − owned (not below 0)',
      'Boxes = to buy ÷ ornaments per box, rounded up',
      'Cost = boxes × ornaments per box × price per ornament',
    ],
    body: [
      'There is no official number of ornaments for a tree, so this calculator uses a simple density: ornaments per foot of height. About 8 per foot looks sparse, 12 looks full and 20 or more looks packed. Pick the look you want and it does the rest.',
      'Enter the tree height, how many ornaments you already own and what a pack costs. It subtracts what you have, rounds up to whole boxes and shows the spend. Wide trees need more than tall thin ones, so nudge the density up for a wide tree.',
      'Pair it with the tree light strands calculator and the garland length calculator to plan the whole tree. Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'How many ornaments for a 7.5 foot tree?', a: 'At 12 per foot you need 90 ornaments. If you own 60, you buy 30, which is 3 boxes of 12 and costs $54 at $1.50 each because you pay for all 36.' },
      { q: 'How many ornaments per foot is normal?', a: 'There is no standard. Around 8 per foot is sparse, 12 is full and 20 or more is packed.' },
      { q: 'What if I already own more than I need?', a: 'The calculator shows 0 to buy. A 6 foot tree at 10 per foot needs 60, so 80 owned is plenty.' },
      { q: 'Why is the cost more than ornaments to buy times price?', a: 'Ornaments come in whole boxes. 30 to buy in boxes of 12 means 3 boxes, which is 36 ornaments, so you pay for 36.' },
    ],
    sources: [],
  },
  related: ['christmas-tree-height', 'tree-light-strands', 'garland-length', 'christmas-tree-cost', 'ribbon-length'],
  examples: [
    // 7.5*12 = 90; 90-60 = 30; ceil(30/12) = 3 boxes; 3*12*1.5 = 54
    { values: { height: 7.5, perFoot: 12, owned: 60, price: 1.5, boxSize: 12 }, expect: { toBuy: 30, needed: 90, boxes: 3, cost: 54 }, tolerance: 1e-6 },
    // 6*10 = 60; owned 80 -> 0 to buy
    { values: { height: 6, perFoot: 10, owned: 80, price: 2, boxSize: 6 }, expect: { toBuy: 0, needed: 60, boxes: 0, cost: 0 }, tolerance: 1e-6 },
  ],
});
