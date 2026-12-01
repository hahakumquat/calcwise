import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fl = (x: number) => Math.floor(x + 1e-9);

export default defineCalculator({
  slug: 'fudge-pieces-per-pan',
  title: 'Fudge Pieces Per Pan Calculator',
  category: 'food',
  description: 'Count how many fudge squares you get from a pan at your cut size, and how many gift tins that fills, from pan width, length and piece size.',
  keywords: ['how many pieces of fudge in a 9x13 pan', 'fudge pieces per pan', 'fudge cutting calculator', 'candy gift tin calculator', 'brownie squares per pan', 'fudge squares'],
  updated: '2026-12-01',
  inputs: [
    { id: 'panW', label: 'Pan width', type: 'number', default: 9, min: 1, step: 0.5, suffix: 'in', info: 'The short side of the pan in inches. A 9x13 pan is 9 wide.' },
    { id: 'panL', label: 'Pan length', type: 'number', default: 13, min: 1, step: 0.5, suffix: 'in', info: 'The long side of the pan in inches.' },
    { id: 'pieceW', label: 'Piece width', type: 'number', default: 1, min: 0.25, step: 0.25, suffix: 'in', info: 'Width of one cut piece in inches.' },
    { id: 'pieceL', label: 'Piece length', type: 'number', default: 1, min: 0.25, step: 0.25, suffix: 'in', info: 'Length of one cut piece in inches.' },
    { id: 'perTin', label: 'Pieces per gift tin', type: 'number', default: 12, min: 1, step: 1, info: 'How many pieces go in each gift tin or box.' },
  ],
  outputs: [
    { id: 'pieces', label: 'Pieces per pan', format: 'integer', primary: true, info: 'Whole pieces across the width times whole pieces along the length.' },
    { id: 'tins', label: 'Full gift tins', format: 'integer', info: 'Pieces ÷ pieces per tin, rounded down.' },
    { id: 'leftover', label: 'Pieces left over', format: 'integer', info: 'Pieces that do not fill another whole tin.' },
  ],
  compute: (v) => {
    const pw = num(v.panW), pl = num(v.panL), cw = num(v.pieceW), cl = num(v.pieceL), per = num(v.perTin);
    if (pw === null || pl === null || cw === null || cl === null || per === null) return { pieces: null };
    if (pw <= 0 || pl <= 0 || cw <= 0 || cl <= 0 || per < 1) return { pieces: null };
    const across = fl(pw / cw), along = fl(pl / cl);
    const pieces = across * along;
    const tins = fl(pieces / per);
    const leftover = pieces - tins * per;
    return {
      pieces, tins, leftover,
      tone: 'good',
      badge: `${pieces} pieces`,
      note: 'Ignores edge trim. Fudge edges are often uneven, so expect a piece or two fewer.',
      chart: {
        type: 'bar',
        title: 'Pieces from this pan by cut size',
        categories: ['1 in', '1.5 in', '2 in'],
        series: [{ name: 'Pieces', values: [1, 1.5, 2].map((s) => fl(pw / s) * fl(pl / s)) }],
        format: { format: 'integer' },
      },
      steps: [
        `Across = floor(${pw} ÷ ${cw}) = ${across}`,
        `Along = floor(${pl} ÷ ${cl}) = ${along}`,
        `Pieces = ${across} × ${along} = ${pieces}`,
        `Tins = floor(${pieces} ÷ ${per}) = ${tins}, with ${leftover} left over`,
      ],
    };
  },
  content: {
    formula: ['Pieces = floor(pan width ÷ piece width) × floor(pan length ÷ piece length)', 'Tins = floor(pieces ÷ pieces per tin)'],
    body: [
      'Cutting fudge is a grid. Count how many whole pieces fit across, how many fit along, and multiply. A 9 x 13 inch pan cut into 1 inch squares gives 9 × 13 = 117 pieces, which fills 9 tins of 12 with 9 pieces to spare.',
      'A smaller pan works the same way. An 8 x 8 inch pan with 1.5 inch pieces fits 5 across and 5 along, so 25 pieces and 2 tins of 12.',
      'This ignores edge trim, so it is an upper bound. To convert between pan sizes, see the baking pan converter, and for cookie gift plates see the cookie exchange calculator.',
    ],
    faq: [
      { q: 'How many pieces of fudge in a 9x13 pan?', a: 'Cut into 1 inch squares, a 9 x 13 pan gives 117 pieces, enough for 9 tins of 12.' },
      { q: 'How many pieces from an 8x8 pan?', a: 'With 1.5 inch pieces you get 5 × 5 = 25 pieces, which fills 2 tins of 12.' },
      { q: 'Does it account for trimmed edges?', a: 'No. It assumes clean cuts all the way to the edge, so real counts can be a little lower.' },
    ],
  },
  related: ['baking-pan-converter', 'cookie-exchange', 'cake-servings'],
  examples: [
    // 9 x 13 = 117 pieces; floor(117 / 12) = 9 tins; 117 - 108 = 9 left
    { values: { panW: 9, panL: 13, pieceW: 1, pieceL: 1, perTin: 12 }, expect: { pieces: 117, tins: 9, leftover: 9 } },
    // floor(8 / 1.5) = 5; 5 x 5 = 25; floor(25 / 12) = 2; 1 left
    { values: { panW: 8, panL: 8, pieceW: 1.5, pieceL: 1.5, perTin: 12 }, expect: { pieces: 25, tins: 2, leftover: 1 } },
  ],
});
