import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'shiplap-boards-needed',
  title: 'Shiplap Calculator: Boards Needed for a Wall',
  category: 'construction',
  description: 'Find how many shiplap boards cover a wall from its size, openings, the exposed face width of each board, board length and a waste allowance.',
  keywords: ['shiplap calculator', 'how much shiplap do i need', 'shiplap boards needed', 'shiplap wall calculator', 'shiplap coverage', 'shiplap square footage'],
  updated: '2026-12-13',
  inputs: [
    { id: 'width', label: 'Wall width', type: 'number', suffix: 'ft', default: 12, min: 0, step: 0.5, info: 'The width of the wall, in feet.' },
    { id: 'height', label: 'Wall height', type: 'number', suffix: 'ft', default: 8, min: 0, step: 0.5, info: 'The height of the wall, in feet.' },
    { id: 'openings', label: 'Openings (windows, doors)', type: 'number', suffix: 'sq ft', default: 21, min: 0, step: 1, info: 'The total area of windows and doors you will not cover. A standard door is about 21 sq ft.' },
    { id: 'face', label: 'Exposed face width', type: 'number', suffix: 'in', default: 5.25, min: 0, step: 0.125, help: 'The width you see once boards overlap, not the width on the label.', info: 'Shiplap overlaps at the edges, so the exposed width is less than the stated width. Check the package or measure a fitted pair.' },
    { id: 'length', label: 'Board length', type: 'number', suffix: 'ft', default: 8, min: 0, step: 0.5, info: 'The length of each board, in feet.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 10, min: 0, step: 1, info: 'Extra for cuts and bad boards. About 10 percent is a common allowance for a plain wall; angles and many openings need more.' },
  ],
  outputs: [
    { id: 'boards', label: 'Boards needed', format: 'integer', primary: true, info: 'Area plus waste divided by the coverage of one board, rounded up.' },
    { id: 'area', label: 'Wall area to cover', format: 'number', precision: 2, suffix: 'sq ft', info: 'Width times height minus the openings.' },
    { id: 'perBoard', label: 'Coverage per board', format: 'number', precision: 2, suffix: 'sq ft', info: 'Exposed face width in feet times board length.' },
    { id: 'exact', label: 'Boards before rounding', format: 'number', precision: 2, info: 'The exact figure, with waste, before rounding up.' },
    { id: 'covered', label: 'Area the boards cover', format: 'number', precision: 2, suffix: 'sq ft', info: 'Whole boards times coverage per board.' },
  ],
  compute: (v) => {
    const W = num(v.width), H = num(v.height), o = num(v.openings), f = num(v.face), L = num(v.length), w = num(v.waste);
    if (W === null || H === null || o === null || f === null || L === null || w === null) return { boards: null };
    if (W <= 0 || H <= 0 || f <= 0 || L <= 0 || o < 0 || w < 0) return { boards: null, error: 'Wall size, face width and board length must be above 0. Openings and waste cannot be negative.' };
    const area = W * H - o;
    if (area <= 0) return { boards: null, error: 'The openings are as large as the wall, so there is nothing to cover.' };
    const per = (f / 12) * L;
    const exact = (area * (1 + w / 100)) / per;
    const boards = Math.ceil(exact - 1e-9);
    return {
      boards,
      area,
      perBoard: per,
      exact,
      covered: boards * per,
      tone: 'ok',
      badge: `${boards} boards`,
      chart: {
        type: 'bar' as const,
        title: 'Boards needed at different waste allowances',
        categories: ['0%', '5%', '10%', '15%', '20%'],
        series: [{ name: 'Boards', values: [0, 5, 10, 15, 20].map((p) => Math.ceil((area * (1 + p / 100)) / per - 1e-9)) }],
        format: { format: 'integer' },
      },
      steps: [
        `Area = ${fmt(W)} x ${fmt(H)} - ${fmt(o)} = ${fmt(area)} sq ft.`,
        `Coverage per board = ${fmt(f, 3)} / 12 x ${fmt(L)} = ${fmt(per)} sq ft.`,
        `Boards = ${fmt(area)} x ${fmt(1 + w / 100, 3)} / ${fmt(per)} = ${fmt(exact)}, rounded up to ${boards}.`,
      ],
      note: 'Use the exposed face width, not the nominal width on the package, because the overlap is hidden. Check the maker\'s coverage figure and buy all boards at once so the finish matches.',
    };
  },
  content: {
    formula: [
      'Wall area = width x height - openings',
      'Coverage per board = exposed face width / 12 x board length',
      'Boards = ceil(area x (1 + waste / 100) / coverage per board)',
    ],
    body: [
      'Shiplap boards overlap along their edges, so the part you see is narrower than the width on the label. A board sold as 6 in wide might show only 5.25 in. Use the exposed face width for an honest count.',
      'Enter the wall size, take off the area of windows and doors, add a waste allowance, and the calculator divides by what one board covers, rounding up to whole boards.',
      'If the boards run vertically or the wall has angles, cuts waste more, so raise the waste figure. Always check the coverage printed on the package.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 12 ft by 8 ft wall with 21 sq ft of openings has 96 - 21 = 75 sq ft to cover. An 8 ft board with a 5.25 in exposed face covers 5.25 / 12 x 8 = 3.5 sq ft.',
          'With 10 percent waste, 75 x 1.10 / 3.5 = 23.57, so 24 boards. Those cover 84 sq ft.',
        ],
      },
    ],
    faq: [
      { q: 'How much shiplap do I need for a 12 by 8 wall?', a: 'With 21 sq ft of openings, 5.25 in exposed boards 8 ft long and 10 percent waste, 24 boards.' },
      { q: 'Why is the exposed width smaller than the stated width?', a: 'The boards overlap at the edges, and that hidden lap does not show on the wall. Check the package for the exposed or coverage width.' },
      { q: 'How much waste should I allow?', a: 'About 10 percent is a common starting point for a plain wall. Use more for angles, many openings or boards that need careful matching.' },
      { q: 'Does this work for other plank walls?', a: 'Yes, for any boards where you know the exposed width and length, such as tongue and groove or nickel gap boards.' },
    ],
    sources: [],
  },
  related: ['flooring', 'plywood-sheets-needed', 'paint'],
  examples: [
    // area = 12 x 8 - 21 = 75; per = 5.25/12 x 8 = 3.5; 75 x 1.1 / 3.5 = 23.5714 -> 24; covered = 84.
    { values: { width: 12, height: 8, openings: 21, face: 5.25, length: 8, waste: 10 }, expect: { area: 75, perBoard: 3.5, exact: 23.5714, boards: 24, covered: 84 }, tolerance: 1e-3 },
    // area = 10 x 8 = 80; per = 6/12 x 10 = 5; 80 / 5 = 16 exactly -> 16 boards.
    { values: { width: 10, height: 8, openings: 0, face: 6, length: 10, waste: 0 }, expect: { boards: 16, covered: 80 }, tolerance: 1e-9 },
    { values: { width: 4, height: 5, openings: 20, face: 5.25, length: 8, waste: 10 }, expect: { error: 'The openings are as large as the wall, so there is nothing to cover.' } },
  ],
});
