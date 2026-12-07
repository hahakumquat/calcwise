import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'plywood-sheets-needed',
  title: 'Plywood Sheets Needed Calculator',
  category: 'construction',
  description: 'Work out how many 4x8 plywood sheets you need for your cut pieces, by area with waste and by how many pieces fit on a sheet.',
  keywords: ['how many sheets of plywood do i need', 'plywood sheet calculator', '4x8 sheets needed', 'sheet goods calculator', 'plywood cut list sheets'],
  updated: '2026-12-01',
  inputs: [
    { id: 'pieces', label: 'Pieces', type: 'number', default: 12, min: 1, step: 1, info: 'How many identical pieces you need to cut.' },
    { id: 'w', label: 'Piece width', type: 'number', default: 24, min: 0.25, step: 0.25, suffix: 'in', info: 'Width of one piece in inches.' },
    { id: 'l', label: 'Piece length', type: 'number', default: 36, min: 0.25, step: 0.25, suffix: 'in', info: 'Length of one piece in inches.' },
    { id: 'sw', label: 'Sheet width', type: 'number', default: 48, min: 1, step: 1, suffix: 'in', info: 'A standard sheet is 48 inches wide.' },
    { id: 'sl', label: 'Sheet length', type: 'number', default: 96, min: 1, step: 1, suffix: 'in', info: 'A standard sheet is 96 inches long.' },
    { id: 'waste', label: 'Waste', type: 'number', default: 15, min: 0, max: 100, step: 1, suffix: '%', info: 'Extra for offcuts and mistakes. 10 to 15% is common.' },
  ],
  outputs: [
    { id: 'sheets', label: 'Sheets to buy', format: 'integer', primary: true, info: 'The larger of the area and layout counts.' },
    { id: 'byArea', label: 'By area (with waste)', format: 'integer', info: 'Total piece area × (1 + waste) ÷ sheet area, rounded up.' },
    { id: 'byLayout', label: 'By layout', format: 'integer', info: 'Pieces ÷ pieces that fit on one sheet, rounded up.' },
    { id: 'perSheet', label: 'Pieces per sheet', format: 'integer', info: 'Whole pieces across the width times whole pieces along the length.' },
  ],
  compute: (v) => {
    const n = num(v.pieces), w = num(v.w), l = num(v.l), sw = num(v.sw), sl = num(v.sl), wa = num(v.waste);
    if (n === null || w === null || l === null || sw === null || sl === null || wa === null || n <= 0 || w <= 0 || l <= 0 || sw <= 0 || sl <= 0 || wa < 0) return { sheets: null };
    const area = n * w * l;
    const byArea = ceilSafe((area * (1 + wa / 100)) / (sw * sl));
    const perSheet = Math.floor(sw / w + 1e-9) * Math.floor(sl / l + 1e-9);
    if (perSheet < 1) return { sheets: null, error: 'A piece is larger than the sheet in this orientation. Try rotating the piece or check the sizes.' };
    const byLayout = ceilSafe(n / perSheet);
    const sheets = Math.max(byArea, byLayout);
    return {
      sheets, byArea, byLayout, perSheet,
      tone: 'good',
      badge: `${sheets} ${sheets === 1 ? 'sheet' : 'sheets'}`,
      note: 'Ignores saw kerf and grain direction. Buy the larger count to be safe.',
      chart: {
        type: 'bar',
        title: 'Sheets by method',
        categories: ['By area', 'By layout'],
        series: [{ name: 'Sheets', values: [byArea, byLayout] }],
        format: { format: 'integer' },
        highlight: byArea >= byLayout ? 0 : 1,
      },
      steps: [
        `Piece area = ${n} × ${fmt(w)} × ${fmt(l)} = ${fmt(area)} sq in; with ${fmt(wa, 1)}% waste = ${fmt(area * (1 + wa / 100))} sq in`,
        `By area = ${fmt(area * (1 + wa / 100))} ÷ ${fmt(sw * sl)} = ${fmt((area * (1 + wa / 100)) / (sw * sl))}, rounded up to ${byArea}`,
        `Per sheet = ${Math.floor(sw / w + 1e-9)} × ${Math.floor(sl / l + 1e-9)} = ${perSheet}; by layout = ${n} ÷ ${perSheet} = ${byLayout}`,
      ],
    };
  },
  content: {
    formula: ['By area = ceiling of pieces × w × l × (1 + waste) ÷ (sheet w × sheet l)', 'By layout = ceiling of pieces ÷ (floor(sheet w ÷ w) × floor(sheet l ÷ l))', 'Sheets = the larger of the two'],
    body: [
      'There are two ways to count sheets. Area looks at total square inches plus a waste allowance. Layout looks at how many whole pieces fit on one sheet. The larger answer is the safer buy.',
      'Example: 12 pieces of 24 × 36 inches is 10,368 square inches. With 15% waste that is 11,923.2, and a 4 × 8 sheet is 4,608, giving 2.59 so 3 sheets by area. Two pieces fit across and two along, so 4 per sheet and 12 ÷ 4 = 3 sheets by layout.',
      'This ignores saw kerf and grain direction. For wall sheets, see the drywall calculator.',
    ],
    faq: [
      { q: 'How many sheets of plywood for 12 pieces of 24 by 36 inches?', a: '3 sheets, by both area (2.59 rounded up) and layout (4 pieces per sheet).' },
      { q: 'Why show two counts?', a: 'Area can undercount when pieces do not tile a sheet neatly. Layout catches that, so use the larger.' },
      { q: 'Does it include kerf?', a: 'No. Saw kerf and grain direction are ignored, so keep some waste.' },
    ],
  },
  related: ['drywall', 'baluster-spacing', 'gutter-length-needed', 'sandbox-sand-needed'],
  examples: [
    // 12x24x36=10368; x1.15=11923.2; /4608=2.59 ->3; layout 2x2=4 -> 3
    { values: { pieces: 12, w: 24, l: 36, sw: 48, sl: 96, waste: 15 }, expect: { byArea: 3, perSheet: 4, byLayout: 3, sheets: 3 } },
  ],
});
