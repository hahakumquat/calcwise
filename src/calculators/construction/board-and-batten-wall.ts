import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'board-and-batten-wall',
  title: 'Board and Batten Spacing Calculator',
  category: 'construction',
  description: 'Work out how many battens a board and batten accent wall needs, the even gap between them, center to center marks and how many boards to buy.',
  keywords: ['board and batten spacing calculator', 'board and batten calculator', 'how many battens do i need', 'batten spacing', 'accent wall batten layout', 'board and batten wall'],
  updated: '2026-12-13',
  inputs: [
    { id: 'wall', label: 'Wall width', type: 'number', suffix: 'in', default: 144, min: 0, step: 1, info: 'The width of the wall to cover, in inches. 144 in is 12 ft.' },
    { id: 'batten', label: 'Batten width', type: 'number', suffix: 'in', default: 2.5, min: 0, step: 0.125, info: 'The face width of one batten, in inches. A 1x3 is about 2.5 in wide.' },
    { id: 'gap', label: 'Target gap between battens', type: 'number', suffix: 'in', default: 9.5, min: 0, step: 0.25, help: 'The calculator rounds to a whole number of battens, so the real gap will be close to this.', info: 'The space you would like between battens. The result is adjusted so every gap is equal and a batten sits at each end.' },
    { id: 'height', label: 'Wall height', type: 'number', suffix: 'in', default: 96, min: 0, step: 1, info: 'The height each batten must cover, in inches. 96 in is 8 ft.' },
    { id: 'stock', label: 'Board stock length', type: 'number', suffix: 'ft', default: 8, min: 1, step: 1, info: 'The length of the boards you buy, in feet.' },
  ],
  outputs: [
    { id: 'count', label: 'Battens needed', format: 'integer', primary: true, info: 'A batten at each end plus the ones between, so the wall starts and ends with a batten.' },
    { id: 'gapActual', label: 'Even gap', format: 'number', precision: 4, suffix: 'in', info: '(Wall width - battens x batten width) / (battens - 1).' },
    { id: 'cc', label: 'Center to center', format: 'number', precision: 4, suffix: 'in', info: 'Gap plus batten width: the distance between the middle of one batten and the next, for marking.' },
    { id: 'linear', label: 'Batten length total', format: 'number', precision: 2, suffix: 'ft', info: 'Battens times wall height, in feet.' },
    { id: 'boards', label: 'Boards to buy', format: 'integer', info: 'Battens divided by the whole pieces each board gives, rounded up.' },
  ],
  compute: (v) => {
    const W = num(v.wall), b = num(v.batten), g = num(v.gap), H = num(v.height), L = num(v.stock);
    if (W === null || b === null || g === null || H === null || L === null) return { count: null };
    if (W <= 0 || b <= 0 || g < 0 || H <= 0 || L <= 0) return { count: null, error: 'Wall width, batten width, wall height and board length must be above 0, and the gap cannot be negative.' };
    const n = Math.round((W + g) / (b + g));
    if (n < 2) return { count: null, error: 'Wall too narrow for this batten and gap. Try a smaller gap or batten.' };
    const gap = (W - n * b) / (n - 1);
    if (gap < 0) return { count: null, error: 'The battens would not fit across the wall. Try a narrower batten.' };
    const per = Math.floor((L * 12) / H);
    if (per < 1) return { count: null, error: 'The boards are shorter than the wall height. Choose a longer board length.' };
    const boards = Math.ceil(n / per);
    const linear = (n * H) / 12;
    return {
      count: n,
      gapActual: gap,
      cc: gap + b,
      linear,
      boards,
      tone: 'ok',
      badge: `${n} battens, ${fmt(gap, 2)} in gaps`,
      chart: {
        type: 'bar' as const,
        title: 'Even gap for different batten counts (inches)',
        categories: [n - 1, n, n + 1].filter((k) => k >= 2).map((k) => `${k}`),
        series: [{ name: 'Gap', values: [n - 1, n, n + 1].filter((k) => k >= 2).map((k) => (W - k * b) / (k - 1)) }],
        format: { format: 'number', precision: 2 },
        highlight: n - 1 >= 2 ? 1 : 0,
      },
      steps: [
        `Battens = round((${fmt(W)} + ${fmt(g)}) / (${fmt(b)} + ${fmt(g)})) = ${n}.`,
        `Gap = (${fmt(W)} - ${n} x ${fmt(b)}) / ${n - 1} = ${fmt(gap, 4)} in.`,
        `Center to center = ${fmt(gap, 4)} + ${fmt(b)} = ${fmt(gap + b, 4)} in.`,
        `Each ${fmt(L)} ft board gives ${per} piece${per === 1 ? '' : 's'} of ${fmt(H)} in, so ${n} battens need ${boards} board${boards === 1 ? '' : 's'}.`,
      ],
      note: 'This covers the battens only. Add the backing boards, trim, and a little extra for mistakes and bad cuts. Measure around windows, doors and outlets before marking.',
    };
  },
  content: {
    formula: [
      'Battens n = round((wall + gap) / (batten + gap))',
      'Even gap = (wall - n x batten) / (n - 1)',
      'Center to center = gap + batten',
      'Pieces per board = floor(board length x 12 / wall height); boards = ceil(n / pieces)',
    ],
    body: [
      'Board and batten walls look best when every gap is the same and a batten sits at each end. This calculator picks the whole number of battens closest to your target gap, then adjusts the gap so it comes out exactly even.',
      'Enter the wall width, the batten width, the gap you would like and the wall height. The result gives the number of battens, the true gap and the center-to-center distance, which is the number to use when you mark the wall.',
      'The board count assumes every batten is cut to the full wall height from your stock length, and that leftover offcuts are not reused. Buy a spare or two for bad cuts.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 144 in wall with 2.5 in battens and a 9.5 in target gap: (144 + 9.5) / (2.5 + 9.5) = 12.79, which rounds to 13 battens.',
          'The even gap is (144 - 13 x 2.5) / 12 = 111.5 / 12 = 9.2917 in, and center to center is 11.7917 in. With a 96 in wall height that is 13 x 96 / 12 = 104 linear ft, and one 8 ft board gives one batten, so 13 boards.',
        ],
      },
    ],
    faq: [
      { q: 'How many battens for a 12 foot wall?', a: 'With 2.5 in battens, a 9.5 in target gap and a 96 in wall, 13 battens, with an even gap of 9.2917 in and 11.7917 in center to center.' },
      { q: 'Why does the gap differ from my target?', a: 'You can only have a whole number of battens, so the calculator rounds and then shares the leftover space evenly. The gap moves a little from your target.' },
      { q: 'How many boards do I buy?', a: 'Each board gives floor(board length x 12 / wall height) whole battens. For 8 ft boards on a 96 in wall that is one, so 13 battens need 13 boards.' },
      { q: 'What does wall too narrow mean?', a: 'It means fewer than 2 battens fit, so there is no gap to even out. Try a smaller gap or a narrower batten.' },
    ],
    sources: [],
  },
  related: ['baluster-spacing', 'wall-stud-count', 'paint'],
  examples: [
    // n = round(153.5 / 12) = 13; gap = (144 - 32.5) / 12 = 9.291667; cc = 11.791667; 13 x 96 / 12 = 104; 8 ft = 96 in -> 1 piece -> 13 boards.
    { values: { wall: 144, batten: 2.5, gap: 9.5, height: 96, stock: 8 }, expect: { count: 13, gapActual: 9.291667, cc: 11.791667, linear: 104, boards: 13 }, tolerance: 1e-5 },
    // n = round(106 / 11.5) = round(9.217) = 9; gap = (96 - 13.5) / 8 = 10.3125.
    { values: { wall: 96, batten: 1.5, gap: 10, height: 96, stock: 8 }, expect: { count: 9, gapActual: 10.3125 }, tolerance: 1e-6 },
    // 12 ft boards on 48 in wall height: 144 / 48 = 3 pieces; 13 battens -> ceil(13 / 3) = 5 boards.
    { values: { wall: 144, batten: 2.5, gap: 9.5, height: 48, stock: 12 }, expect: { count: 13, boards: 5, linear: 52 }, tolerance: 1e-9 },
    // n = round(4 / 4) = 1 -> too narrow.
    { values: { wall: 3, batten: 2, gap: 1, height: 96, stock: 8 }, expect: { error: 'Wall too narrow for this batten and gap. Try a smaller gap or batten.' } },
  ],
});
