import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'stepping-stone-spacing',
  title: 'Stepping Stone Spacing Calculator',
  category: 'construction',
  description: 'Find how many stepping stones you need for a garden path from its length, the stone size along the path and the gap you want between stones.',
  keywords: ['how many stepping stones for a path', 'stepping stone spacing', 'stepping stone calculator', 'garden path stones', 'stepping stone gap', 'how far apart stepping stones'],
  updated: '2026-12-11',
  inputs: [
    { id: 'length', label: 'Path length', type: 'number', default: 20, min: 0.5, step: 0.5, suffix: 'ft', info: 'The length of the path from the first stone edge to the last.' },
    { id: 'stone', label: 'Stone width along the path', type: 'number', default: 18, min: 1, step: 1, suffix: 'in', info: 'The size of one stone measured in the direction you walk.' },
    { id: 'gap', label: 'Gap between stones', type: 'number', default: 6, min: 0, step: 0.5, suffix: 'in', info: 'The space between neighbouring stones. Many people choose a gap that matches a comfortable step, often 4 to 8 inches.' },
  ],
  outputs: [
    { id: 'stones', label: 'Stones needed', primary: true, format: 'integer', info: 'floor((path length + gap) / (stone width + gap)): the whole stones that fit with a gap between each.' },
    { id: 'used', label: 'Length used', format: 'number', precision: 1, suffix: 'in', info: 'Stones x stone width + (stones - 1) x gap.' },
    { id: 'leftover', label: 'Leftover length', format: 'number', precision: 1, suffix: 'in', info: 'Path length minus the length used. Spread it across the gaps or leave it at the end.' },
  ],
  compute: (v) => {
    const lengthFt = num(v.length), stone = num(v.stone), gap = num(v.gap);
    if (lengthFt === null || stone === null || gap === null) return { stones: null };
    if (lengthFt <= 0 || stone <= 0 || gap < 0) return { stones: null, error: 'Enter a positive path length and stone width, and a gap of 0 or more.' };
    const L = lengthFt * 12;
    if (L < stone) return { stones: null, error: 'The path is shorter than one stone.' };
    const n = Math.floor((L + gap) / (stone + gap) + 1e-9);
    const used = n * stone + (n - 1) * gap;
    const leftover = L - used;
    return {
      stones: n,
      used,
      leftover,
      chart: {
        type: 'bar' as const,
        title: 'Path length in inches',
        categories: ['Stones', 'Gaps', 'Leftover'],
        series: [{ name: 'Inches', values: [n * stone, (n - 1) * gap, leftover] }],
        format: { format: 'number' as const, precision: 1 },
        highlight: 0,
      },
      tone: 'ok',
      badge: `${n} stones`,
      steps: [
        `Path length = ${lengthFt} ft x 12 = ${L} in.`,
        `Stones = floor((${L} + ${gap}) / (${stone} + ${gap})) = ${n}.`,
        `Length used = ${n} x ${stone} + ${n - 1} x ${gap} = ${used} in, leaving ${leftover} in.`,
      ],
      note: 'Buy a stone or two extra for breakage and layout changes, and lay them out dry before you dig.',
    };
  },
  content: {
    formula: ['Stones n = floor((L + gap) / (stone + gap))', 'Length used = n x stone + (n - 1) x gap', 'Leftover = L - length used'],
    body: [
      'A path of stepping stones has one fewer gap than stones, which is why the formula adds one gap to the path length before dividing. Each stone plus its gap is one repeating step.',
      'Pick the gap to suit how people walk. A gap of about 4 to 8 inches between stones suits a normal stride; wider gaps suit long strides but are harder for children and older walkers.',
      'The leftover is what remains after the whole stones are placed. Spread it evenly over the gaps, or start the path a little further in.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 20 ft path is 240 in. With 18 in stones and 6 in gaps, (240 + 6) / (18 + 6) = 10.25, so 10 stones fit. They use 10 x 18 + 9 x 6 = 234 in, leaving 6 in.',
        ],
      },
    ],
    faq: [
      { q: 'How many stepping stones do I need for a 20 ft path?', a: 'With 18 in stones and 6 in gaps, 10 stones. They cover 234 in of the 240 in path and leave 6 in over.' },
      { q: 'How far apart should stepping stones be?', a: 'Most paths use a gap of about 4 to 8 inches between stone edges, so the step from one stone to the next feels natural.' },
      { q: 'Why is there one fewer gap than stones?', a: 'A gap sits only between two stones, so 10 stones have 9 gaps.' },
      { q: 'Does it count a full path of tiles?', a: 'No. For a filled area, use the paver patio calculator.' },
    ],
    sources: [
      { label: 'Straightforward geometry: stones plus gaps along a straight line. Check local guidance on path width and slip resistance.' },
    ],
  },
  related: ['paver-patio', 'fence-post-concrete', 'gutter-length-needed'],
  examples: [
    // L = 240 in; 246 / 24 = 10.25 -> 10; used 180 + 54 = 234; leftover 6
    { values: { length: 20, stone: 18, gap: 6 }, expect: { stones: 10, used: 234, leftover: 6 } },
    // L = 120; (120+0)/(12+0) = 10 exactly; used 120; leftover 0
    { values: { length: 10, stone: 12, gap: 0 }, expect: { stones: 10, used: 120, leftover: 0 } },
    { values: { length: 1, stone: 18, gap: 6 }, expect: { error: 'The path is shorter than one stone.' } },
  ],
});
