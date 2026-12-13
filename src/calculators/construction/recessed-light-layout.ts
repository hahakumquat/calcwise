import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'recessed-light-layout',
  title: 'Recessed Light Layout Calculator',
  category: 'construction',
  description: 'Plan a grid of recessed lights for a room: how many fit, the spacing between them and the distance from each wall, using a ceiling height rule of thumb.',
  keywords: ['recessed light layout calculator', 'how many recessed lights', 'can light spacing calculator', 'downlight spacing', 'recessed lighting grid', 'pot light layout'],
  updated: '2026-12-13',
  inputs: [
    { id: 'length', label: 'Room length', type: 'number', suffix: 'ft', default: 14, min: 0, step: 0.5, info: 'The long side of the room, in feet.' },
    { id: 'width', label: 'Room width', type: 'number', suffix: 'ft', default: 12, min: 0, step: 0.5, info: 'The short side of the room, in feet.' },
    { id: 'height', label: 'Ceiling height', type: 'number', suffix: 'ft', default: 8, min: 0, step: 0.5, help: 'Target spacing is half the ceiling height.', info: 'A common rule of thumb puts recessed lights about half the ceiling height apart. It is a starting point, not a standard.' },
  ],
  outputs: [
    { id: 'total', label: 'Lights in the grid', format: 'integer', primary: true, info: 'Columns times rows.' },
    { id: 'grid', label: 'Grid (columns x rows)', format: 'text', info: 'Columns run along the length, rows along the width.' },
    { id: 'spacingL', label: 'Spacing along length', format: 'number', precision: 2, suffix: 'ft', info: 'Room length divided by columns.' },
    { id: 'spacingW', label: 'Spacing along width', format: 'number', precision: 2, suffix: 'ft', info: 'Room width divided by rows.' },
    { id: 'edgeL', label: 'First light from end wall', format: 'number', precision: 2, suffix: 'ft', info: 'Half the length spacing.' },
    { id: 'edgeW', label: 'First light from side wall', format: 'number', precision: 2, suffix: 'ft', info: 'Half the width spacing.' },
  ],
  compute: (v) => {
    const L = num(v.length), W = num(v.width), H = num(v.height);
    if (L === null || W === null || H === null) return { total: null };
    if (L <= 0 || W <= 0 || H <= 0) return { total: null, error: 'Length, width and ceiling height must all be above 0.' };
    const target = H / 2; // rule of thumb
    const cols = Math.max(1, Math.ceil(L / target - 1e-9));
    const rows = Math.max(1, Math.ceil(W / target - 1e-9));
    const sL = L / cols, sW = W / rows;
    const total = cols * rows;
    const heights = [7, 8, 9, 10, 12];
    const countAt = (h: number) => Math.max(1, Math.ceil(L / (h / 2) - 1e-9)) * Math.max(1, Math.ceil(W / (h / 2) - 1e-9));
    return {
      total,
      grid: `${cols} x ${rows}`,
      spacingL: sL,
      spacingW: sW,
      edgeL: sL / 2,
      edgeW: sW / 2,
      tone: 'ok',
      badge: `${total} lights, ${cols} x ${rows}`,
      chart: {
        type: 'bar' as const,
        title: 'Lights needed at different ceiling heights',
        categories: heights.map((h) => `${h} ft`),
        series: [{ name: 'Lights', values: heights.map(countAt) }],
        format: { format: 'integer' },
      },
      steps: [
        `Target spacing = ${fmt(H)} / 2 = ${fmt(target)} ft (rule of thumb).`,
        `Columns = ceil(${fmt(L)} / ${fmt(target)}) = ${cols}; rows = ceil(${fmt(W)} / ${fmt(target)}) = ${rows}.`,
        `Spacing = ${fmt(L)} / ${cols} = ${fmt(sL)} ft by ${fmt(W)} / ${rows} = ${fmt(sW)} ft; edge distance is half of each: ${fmt(sL / 2)} and ${fmt(sW / 2)} ft.`,
      ],
      note: 'Half the ceiling height is a rule of thumb for an even spread of light, not a code requirement. Brightness depends on the fixtures, so check lumens for the room. Keep clear of joists and obstructions, and follow local electrical rules for any wiring.',
    };
  },
  content: {
    formula: [
      'Target spacing = ceiling height / 2 (rule of thumb)',
      'Columns = ceil(length / target), rows = ceil(width / target)',
      'Actual spacing = length / columns and width / rows',
      'Edge distance = half the spacing',
    ],
    body: [
      'A common rule of thumb puts recessed lights about half the ceiling height apart. With an 8 ft ceiling that is 4 ft. It is a starting point for an even spread of light, not a standard.',
      'The calculator rounds up the number of lights along each side, then divides the room evenly. Each light sits in the middle of its own share of the room, so the distance from a wall is half the spacing between lights.',
      'Use it to sketch a layout, then adjust for joists, beams and furniture. The result says nothing about brightness, so check the lumens of your fixtures separately.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 14 ft by 12 ft room with an 8 ft ceiling has a target spacing of 4 ft. Columns = ceil(14 / 4) = 4 and rows = ceil(12 / 4) = 3, so 12 lights.',
          'Actual spacing is 14 / 4 = 3.5 ft along the length and 12 / 3 = 4 ft along the width. The first light is 1.75 ft from the end walls and 2 ft from the side walls.',
        ],
      },
    ],
    faq: [
      { q: 'How many recessed lights for a 14 by 12 ft room?', a: 'With an 8 ft ceiling, 12 lights in a 4 by 3 grid, spaced 3.5 ft by 4 ft apart.' },
      { q: 'How far from the wall should recessed lights be?', a: 'This layout puts them half the spacing from the wall: 1.75 ft from the end walls and 2 ft from the side walls in the example.' },
      { q: 'Is half the ceiling height a rule?', a: 'No. It is a rule of thumb. Fixture beam angle, brightness and what the room is used for all matter, so adjust to suit.' },
      { q: 'Does this tell me how bright the room will be?', a: 'No. It only lays out a grid. Check the lumens on the fixtures for the light level you want.' },
    ],
    sources: [],
  },
  related: ['ceiling-fan-size', 'holiday-lights'],
  examples: [
    // spacing 8/2 = 4; cols ceil(14/4) = 4; rows ceil(12/4) = 3; 14/4 = 3.5; 12/3 = 4; edges 1.75 and 2
    { values: { length: 14, width: 12, height: 8 }, expect: { total: 12, spacingL: 3.5, spacingW: 4, edgeL: 1.75, edgeW: 2 }, tolerance: 0.01 },
    { values: { length: 14, width: 12, height: 0 }, expect: { error: 'Length, width and ceiling height must all be above 0.' } },
  ],
});
