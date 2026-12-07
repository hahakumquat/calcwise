import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';
import { ceilSafe } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'deck-screws-needed',
  title: 'Deck Screws Needed Calculator',
  category: 'construction',
  description: 'Estimate how many deck screws and boxes you need for a deck surface from board width, gap, joist spacing, screws per joist and a waste allowance.',
  keywords: ['how many deck screws do I need', 'deck screw calculator', 'screws per square foot decking', 'deck fasteners needed', 'boxes of deck screws'],
  updated: '2026-12-01',
  inputs: [
    { id: 'width', label: 'Deck width (board run)', type: 'number', suffix: 'ft', default: 12, min: 0, step: 0.5, help: 'The length of each board, crossing the joists.', info: 'The deck dimension that boards run along, so each board crosses the joists. Measured in feet.' },
    { id: 'length', label: 'Deck length', type: 'number', suffix: 'ft', default: 16, min: 0, step: 0.5, info: 'The other deck dimension, across which the rows of boards stack, in feet.' },
    { id: 'boardWidth', label: 'Board face width', type: 'number', suffix: 'in', default: 5.5, min: 0, step: 0.125, info: 'Actual board width. A 5/4x6 or 2x6 board is about 5.5 in wide.' },
    { id: 'gap', label: 'Gap between boards', type: 'number', suffix: 'in', default: 0.125, min: 0, step: 0.0625, info: 'Spacing between boards. Follow the decking maker’s instructions.' },
    { id: 'spacing', label: 'Joist spacing (on centre)', type: 'number', suffix: 'in', default: 16, min: 0, step: 1, info: 'Distance from the centre of one joist to the next. 16 in is common; 12 in is used for some composites and diagonal layouts.' },
    { id: 'perJoist', label: 'Screws per board per joist', type: 'number', default: 2, min: 1, step: 1, info: 'Usually 2 for boards about 5.5 in wide, one near each edge. Check your decking instructions.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 5, min: 0, step: 1, info: 'Extra for dropped, stripped or bent screws. 5% is an example; adjust as you like.' },
    { id: 'box', label: 'Screws per box', type: 'number', default: 350, min: 1, step: 1, help: 'Check the box.', info: 'Count printed on the box or tub. It varies by screw size and brand, so the default is only an example.' },
  ],
  outputs: [
    { id: 'order', label: 'Screws to buy', format: 'integer', primary: true, info: 'Screws for the deck plus the waste allowance, rounded up.' },
    { id: 'boxes', label: 'Boxes to buy', format: 'integer', info: 'Screws to buy ÷ screws per box, rounded up.' },
    { id: 'rows', label: 'Rows of boards', format: 'integer', info: 'Deck length ÷ (board width + gap), rounded up.' },
    { id: 'crossings', label: 'Joists crossed per board', format: 'integer', info: 'Whole joist spaces across the deck width, plus 1.' },
    { id: 'screws', label: 'Screws before waste', format: 'integer', info: 'Rows × joists crossed × screws per joist.' },
  ],
  compute: (v) => {
    const width = num(v.width);
    const length = num(v.length);
    const bw = num(v.boardWidth);
    const gap = num(v.gap) ?? 0;
    const spacing = num(v.spacing);
    const per = num(v.perJoist);
    const waste = num(v.waste) ?? 0;
    const box = num(v.box);
    if (width === null || length === null || bw === null || spacing === null || per === null || box === null) return { order: null };
    if (width < 0 || length < 0 || gap < 0 || waste < 0 || per < 0) return { order: null, error: 'Enter values of 0 or more.' };
    if (bw + gap <= 0) return { order: null, error: 'Board width must be more than 0.' };
    if (spacing <= 0) return { order: null, error: 'Joist spacing must be more than 0.' };
    if (box <= 0) return { order: null, error: 'Screws per box must be more than 0. Check the box.' };
    const rows = ceilSafe((length * 12) / (bw + gap));
    const crossings = Math.floor((width * 12) / spacing + 1e-9) + 1;
    const screws = rows * crossings * per;
    const order = ceilSafe(screws * (1 + waste / 100));
    const boxes = ceilSafe(order / box);
    return {
      order,
      boxes,
      rows,
      crossings,
      screws,
      tone: 'ok',
      badge: `${fmt(boxes)} ${boxes === 1 ? 'box' : 'boxes'}`,
      chart: {
        type: 'donut',
        title: 'Where the screws go',
        slices: [
          { label: 'Screws for the deck', value: screws },
          { label: 'Waste allowance', value: order - screws },
        ],
        centerValue: fmt(order),
        centerLabel: 'screws',
      },
      steps: [
        `Rows = ceil(${fmt(+(length * 12).toFixed(2))} in ÷ (${fmt(bw)} + ${fmt(gap)}) in) = ${fmt(rows)}`,
        `Joists crossed = floor(${fmt(+(width * 12).toFixed(2))} ÷ ${fmt(spacing)}) + 1 = ${fmt(crossings)}`,
        `Screws = ${fmt(rows)} × ${fmt(crossings)} × ${fmt(per)} = ${fmt(screws)}`,
        `To buy = ceil(${fmt(screws)} × ${fmt(+(1 + waste / 100).toFixed(4))}) = ${fmt(order)}, which is ${fmt(boxes)} ${boxes === 1 ? 'box' : 'boxes'} of ${fmt(box)}`,
      ],
      note: 'Covers the deck surface only. Rim, stair and railing fasteners are extra, and hidden fastener systems use clips instead.',
    };
  },
  content: {
    formula: ['Rows = ceil(deck length × 12 ÷ (board width + gap))', 'Joists crossed = floor(deck width × 12 ÷ joist spacing) + 1', 'Screws = rows × joists crossed × screws per joist', 'To buy = ceil(screws × (1 + waste)); boxes = ceil(to buy ÷ screws per box)'],
    body: [
      'Every board is screwed down at each joist it crosses, so the count comes from two things: how many rows of boards there are, and how many joists each board passes over. A 12 ft board run on 16 in centres crosses 10 joists, because 144 in ÷ 16 in is 9 spaces and a board sits on the joist at each end of them.',
      'For the default 12 ft by 16 ft deck, with 5.5 in boards and a 1/8 in gap, there are ceil(192 ÷ 5.625) = 35 rows. At 10 joists and 2 screws each, that is 35 × 10 × 2 = 700 screws. With 5% waste you buy 735, which is 3 boxes of 350.',
      'This covers the deck surface only. Add fasteners for the rim, stairs and railings separately, and check the box for the real screw count. To count the boards themselves, use the deck boards calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many deck screws for a 12 by 16 ft deck?', a: 'With 5.5 in boards, a 1/8 in gap, joists 16 in on centre and 2 screws per joist, the surface takes 700 screws. With 5% waste you buy 735, or 3 boxes of 350.' },
      { q: 'How many screws per board per joist?', a: 'Two is typical for boards about 5.5 in wide, one near each edge. Follow the decking maker’s instructions, since some products need different fastening.' },
      { q: 'Does this include stairs and railings?', a: 'No. It counts the deck surface only. Add rim, stair and railing fasteners separately.' },
      { q: 'Why do I need more screws on 12 in joist spacing?', a: 'Closer joists mean each board crosses more of them. On 12 in centres, a 12 ft run crosses 13 joists instead of 10, so you need about 30% more screws.' },
    ],
    sources: [],
  },
  related: ['deck-boards', 'floor-joist-count', 'deck-stain-gallons', 'plywood-sheets-needed'],
  examples: [
    // rows = ceil(192/5.625)=ceil(34.13)=35; crossings = floor(144/16)+1=10; screws=35*10*2=700; 700*1.05=735; boxes=ceil(735/350)=3
    { values: { width: 12, length: 16, boardWidth: 5.5, gap: 0.125, spacing: 16, perJoist: 2, waste: 5, box: 350 }, expect: { order: 735, boxes: 3, rows: 35, crossings: 10, screws: 700 }, tolerance: 1e-6 },
    // rows = ceil(240/5.625)=ceil(42.67)=43; crossings = floor(120/12)+1=11; screws=43*11*2=946; 946*1.1=1040.6 -> 1041; boxes=ceil(1041/100)=11
    { values: { width: 10, length: 20, boardWidth: 5.5, gap: 0.125, spacing: 12, perJoist: 2, waste: 10, box: 100 }, expect: { order: 1041, boxes: 11, rows: 43, crossings: 11, screws: 946 }, tolerance: 1e-6 },
    // 12x16 again with no waste: 700 screws / 350 = exactly 2 boxes
    { values: { width: 12, length: 16, boardWidth: 5.5, gap: 0.125, spacing: 16, perJoist: 2, waste: 0, box: 350 }, expect: { order: 700, boxes: 2, rows: 35, crossings: 10, screws: 700 }, tolerance: 1e-6 },
  ],
});
