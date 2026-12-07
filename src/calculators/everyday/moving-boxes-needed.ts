import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const ROOMS: { id: string; label: string; count: number; per: number }[] = [
  { id: 'bed', label: 'Bedrooms', count: 3, per: 15 },
  { id: 'living', label: 'Living rooms', count: 1, per: 15 },
  { id: 'kitchen', label: 'Kitchens', count: 1, per: 25 },
  { id: 'bath', label: 'Bathrooms', count: 1, per: 3 },
  { id: 'other', label: 'Other rooms (office, garage)', count: 1, per: 10 },
];

export default defineCalculator({
  slug: 'moving-boxes-needed',
  title: 'Moving Boxes Needed Calculator',
  category: 'everyday',
  description: 'Estimate how many moving boxes and rolls of tape you need from the rooms in your home, with editable boxes per room and a spare share.',
  keywords: ['how many moving boxes do i need', 'moving boxes calculator', 'moving box estimator', 'boxes needed to move', 'how many boxes to pack a house', 'packing supplies calculator'],
  updated: '2026-11-28',
  inputs: [
    ...ROOMS.flatMap((r): import('../../lib/types').Input[] => [
      { id: `${r.id}Count`, label: r.label, type: 'number', default: r.count, min: 0, max: 50, step: 1, info: `How many ${r.label.toLowerCase()} you are packing.` },
      { id: `${r.id}Per`, label: `Boxes per ${r.id === 'other' ? 'other room' : r.label.toLowerCase().replace(/s$/, '').replace('living room', 'living room')}`, type: 'number', default: r.per, min: 0, max: 200, step: 1, help: 'Your own guess; change it to fit.', info: 'A planning guess, not a standard. A packed-up household varies a lot, so use what you know about your stuff.' },
    ]),
    { id: 'spare', label: 'Spare share', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 1, info: 'Extra boxes on top of the base count, for things you forgot and boxes that turn out too full.' },
    { id: 'perRoll', label: 'Boxes per tape roll', type: 'number', default: 20, min: 1, max: 200, step: 1, info: 'How many boxes one roll of tape seals. It depends on the roll length and how much tape you use, so adjust it.' },
  ],
  outputs: [
    { id: 'boxes', label: 'Boxes to get', format: 'integer', primary: true, info: 'Base boxes plus the spare share, rounded up to a whole box.' },
    { id: 'base', label: 'Base boxes before spares', format: 'integer', info: 'Sum of rooms times boxes per room, with no spare share.' },
    { id: 'rolls', label: 'Rolls of tape', format: 'integer', info: 'Boxes divided by boxes per roll, rounded up.' },
  ],
  compute: (v) => {
    let base = 0;
    const lines: string[] = [];
    const cats: string[] = [];
    const vals: number[] = [];
    for (const r of ROOMS) {
      const c = num(v[`${r.id}Count`]);
      const p = num(v[`${r.id}Per`]);
      if (c === null || p === null) return { boxes: null };
      if (c < 0 || p < 0) return { boxes: null, error: 'Counts and boxes per room cannot be negative.' };
      base += c * p;
      lines.push(`${r.label}: ${c} × ${p} = ${c * p}`);
      cats.push(r.label.replace(' (office, garage)', ''));
      vals.push(c * p);
    }
    const spare = num(v.spare);
    const perRoll = num(v.perRoll);
    if (spare === null || perRoll === null) return { boxes: null };
    if (spare < 0) return { boxes: null, error: 'The spare share cannot be negative.' };
    if (perRoll <= 0) return { boxes: null, error: 'Boxes per tape roll must be more than 0.' };
    if (base <= 0) return { boxes: null, error: 'Enter at least one room with boxes per room above 0.' };
    const exact = base * (1 + spare / 100);
    const boxes = Math.ceil(+exact.toFixed(9));
    const rolls = Math.ceil(+(boxes / perRoll).toFixed(9));
    return {
      boxes, base, rolls,
      tone: 'ok',
      badge: `${boxes} boxes, ${rolls} ${rolls === 1 ? 'roll' : 'rolls'} of tape`,
      note: 'A planning guess only. Heavy items such as books go in small boxes, so you may need more small ones than this suggests. This does not price anything.',
      chart: { type: 'bar', title: 'Base boxes by room type', categories: cats, series: [{ name: 'Boxes', values: vals }], format: { format: 'integer' }, horizontal: true },
      steps: [
        ...lines,
        `Base total = ${base}`,
        `With ${spare}% spare: ${base} × ${1 + spare / 100 === Math.round((1 + spare / 100) * 1e6) / 1e6 ? 1 + spare / 100 : (1 + spare / 100).toFixed(4)} = ${+exact.toFixed(4)}, rounded up to ${boxes} boxes`,
        `Tape: ${boxes} ÷ ${perRoll} = ${+(boxes / perRoll).toFixed(2)}, rounded up to ${rolls} ${rolls === 1 ? 'roll' : 'rolls'}`,
      ],
    };
  },
  content: {
    formula: [
      'Base boxes = sum of (rooms × boxes per room)',
      'Boxes = round up(base × (1 + spare share))',
      'Tape rolls = round up(boxes ÷ boxes per roll)',
    ],
    body: [
      'Running out of boxes halfway through packing is the classic moving-day mistake. This calculator turns the rooms in your home into a box count you can shop for, and adds a spare share so you do not have to make a second trip.',
      'The boxes per room are starting guesses, not standards. A kitchen takes many small boxes, a bathroom takes few, and a garage can swallow anything. Change each number to match your own things: a bookworm needs more, a minimalist needs fewer.',
      'With 3 bedrooms at 15 boxes, a living room at 15, a kitchen at 25, a bathroom at 3 and one other room at 10, the base is 45 + 15 + 25 + 3 + 10 = 98 boxes. Adding 10% gives 107.8, rounded up to 108 boxes, and at 20 boxes per roll that is 5.4, so 6 rolls of tape.',
      'Heavy items such as books and tools belong in small boxes, and light items such as bedding in large ones, so the mix matters as much as the count. For the money side of a move, see the moving cost calculator.',
    ],
    faq: [
      { q: 'How many moving boxes do I need for a 3-bedroom home?', a: 'With the default guesses (3 bedrooms at 15, a living room at 15, a kitchen at 25, a bathroom at 3, one other room at 10) the base is 98 boxes. With a 10% spare share that is 108 boxes. Your own number will differ, so edit the boxes per room.' },
      { q: 'How many rolls of tape will I need?', a: 'The calculator divides the box count by boxes per roll and rounds up. At 108 boxes and 20 boxes per roll that is 5.4, so 6 rolls. Change boxes per roll if your rolls are longer or shorter or you tape generously.' },
      { q: 'Where do the boxes per room come from?', a: 'They are rough guesses that you can edit, not published figures. Nobody knows your belongings better than you do, so count a room or two as you pack and adjust.' },
      { q: 'Why add a spare share?', a: 'Boxes get crushed, things turn up late, and some boxes end up too full. A spare share of about 10% is a cushion you can change or set to 0.' },
      { q: 'Does this include the cost of boxes?', a: 'No. It counts boxes only and does not price anything. Use the moving cost calculator for the budget.' },
    ],
    sources: [],
  },
  related: ['moving-cost', 'renew-vs-move', 'prorated-rent', 'driveway-salt-needed'],
  examples: [
    // base 3*15+15+25+3+10=98; 98*1.1=107.8 -> 108; 108/20=5.4 -> 6
    { values: { bedCount: 3, bedPer: 15, livingCount: 1, livingPer: 15, kitchenCount: 1, kitchenPer: 25, bathCount: 1, bathPer: 3, otherCount: 1, otherPer: 10, spare: 10, perRoll: 20 }, expect: { base: 98, boxes: 108, rolls: 6 }, tolerance: 0 },
    // base 1*15+0+25+3+0=43; 43*1.0=43; 43/20=2.15 -> 3
    { values: { bedCount: 1, bedPer: 15, livingCount: 0, livingPer: 15, kitchenCount: 1, kitchenPer: 25, bathCount: 1, bathPer: 3, otherCount: 0, otherPer: 10, spare: 0, perRoll: 20 }, expect: { base: 43, boxes: 43, rolls: 3 }, tolerance: 0 },
  ],
});
