import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (x: number, d = 2) => Number(x.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'baluster-spacing',
  title: 'Baluster Spacing and Count Calculator',
  category: 'construction',
  description: 'Work out how many balusters a deck or stair railing section needs and the even gap between them, from the opening, baluster width and your maximum gap.',
  keywords: ['baluster spacing calculator', 'how many balusters do i need', 'deck baluster count', 'spindle spacing calculator', 'railing picket spacing', 'baluster gap'],
  updated: '2026-11-29',
  inputs: [
    { id: 'opening', label: 'Opening between posts', type: 'number', suffix: 'in', default: 72, min: 1, step: 0.25, info: 'The clear distance between the two posts (or from post to wall) that the balusters fill, in inches.' },
    { id: 'width', label: 'Baluster width', type: 'number', suffix: 'in', default: 1.5, min: 0.1, step: 0.125, info: 'The width of one baluster as seen from the front, in inches. A 2x2 is about 1.5 inches.' },
    { id: 'maxGap', label: 'Maximum gap', type: 'number', suffix: 'in', default: 4, min: 0.25, step: 0.25, help: 'Set this to your local code limit. Check it with your building department.', info: 'The widest gap you allow between balusters and posts. Building codes set a limit that varies by place, so look up yours and enter it here.' },
  ],
  outputs: [
    { id: 'count', label: 'Balusters needed', format: 'integer', primary: true, info: 'The fewest balusters that keep every gap at or under your maximum.' },
    { id: 'gap', label: 'Even gap', format: 'number', precision: 2, suffix: 'in', info: 'The space between neighbouring balusters, and between the end balusters and the posts, when spaced evenly.' },
    { id: 'cc', label: 'Center to center', format: 'number', precision: 2, suffix: 'in', info: 'Baluster width plus gap: the distance from the middle of one baluster to the middle of the next, for marking layout.' },
    { id: 'firstMark', label: 'First baluster edge from post', format: 'number', precision: 2, suffix: 'in', info: 'Where the first baluster starts, measured from the post. It equals the even gap.' },
  ],
  compute: (v) => {
    const L = num(v.opening), w = num(v.width), G = num(v.maxGap);
    if (L === null || w === null || G === null) return { count: null };
    if (L <= 0 || w <= 0 || G <= 0) return { count: null, error: 'Opening, baluster width and maximum gap must all be above 0.' };
    // n balusters leave n + 1 equal gaps: n x w + (n + 1) x gap = L. Need gap <= G, so n >= (L - G) / (w + G).
    const n = Math.max(0, Math.ceil((L - G) / (w + G) - 1e-9));
    if (n * w >= L) return { count: null, error: 'The balusters would fill the whole opening. Check the width and opening.' };
    const gap = (L - n * w) / (n + 1);
    const cats: number[] = [];
    for (let k = Math.max(0, n - 1); k <= n + 2; k++) cats.push(k);
    return {
      count: n,
      gap,
      cc: w + gap,
      firstMark: gap,
      tone: 'ok',
      badge: `${n} balusters, ${fmt(gap)} in gaps`,
      chart: {
        type: 'bar' as const,
        title: 'Even gap for different baluster counts (inches)',
        categories: cats.map((k) => `${k}`),
        series: [{ name: 'Gap', values: cats.map((k) => (L - k * w) / (k + 1)) }],
        format: { suffix: 'in' },
        highlight: cats.indexOf(n),
      },
      steps: [
        `n = ceil((${fmt(L)} - ${fmt(G)}) / (${fmt(w)} + ${fmt(G)})) = ceil(${fmt((L - G) / (w + G), 3)}) = ${n} balusters.`,
        `Gap = (${fmt(L)} - ${n} x ${fmt(w)}) / ${n + 1} = ${fmt(gap, 3)} in, which is ${gap <= G + 1e-9 ? 'within' : 'over'} your ${fmt(G)} in maximum.`,
        `Center to center = ${fmt(w)} + ${fmt(gap, 3)} = ${fmt(w + gap, 3)} in.`,
      ],
      note: 'Rules for railing gaps differ by location and by whether it is a deck, a stair or a guard, so confirm the limit with your local building department and enter it as the maximum gap.',
    };
  },
  content: {
    formula: [
      'n balusters leave n + 1 equal gaps: n x width + (n + 1) x gap = opening',
      'Balusters needed n = ceil((opening - max gap) / (width + max gap))',
      'Gap = (opening - n x width) / (n + 1)',
    ],
    body: [
      'Balusters are the vertical pickets between the posts of a deck or stair railing. For a neat look the gaps should all be equal, including the two at the ends next to the posts. With n balusters there are n + 1 gaps.',
      'Enter the opening between posts, the width of one baluster and the biggest gap you are allowed. The calculator finds the fewest balusters that keep the gap at or under that limit, then spreads the leftover space evenly and gives the center-to-center spacing for marking.',
      'The maximum gap is up to you to set. Building codes limit it, and the limit varies by place and by type of railing, so check with your local building department before you cut anything.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 72 in opening, 1.5 in balusters and a 4 in maximum gap: (72 - 4) / (1.5 + 4) = 12.36, rounded up to 13 balusters.',
          'The gap is (72 - 13 x 1.5) / 14 = 52.5 / 14 = 3.75 in, and center to center is 1.5 + 3.75 = 5.25 in. With 12 balusters the gap would be 4.15 in, over the limit.',
        ],
      },
    ],
    faq: [
      { q: 'How many balusters do I need for a 72 inch opening?', a: 'With 1.5 in balusters and a 4 in maximum gap, 13. The gap is then 3.75 in and center to center is 5.25 in.' },
      { q: 'Why n + 1 gaps?', a: 'Each baluster has a gap on both sides, and the end balusters have a gap to the post, so n balusters make n + 1 gaps.' },
      { q: 'What maximum gap should I use?', a: 'Use the limit set by your local building code, which varies by place and railing type. Check with your building department. The default here is only a starting value.' },
      { q: 'Can I use more balusters than the minimum?', a: 'Yes. More balusters give smaller gaps. The chart shows the gap for a few counts around the minimum.' },
    ],
    sources: [],
  },
  related: ['deck-boards', 'fence-calculator', 'stair-calculator', 'picture-hanging'],
  examples: [
    // (72 - 4) / 5.5 = 12.36 -> 13; gap = (72 - 19.5) / 14 = 3.75; cc = 5.25.
    { values: { opening: 72, width: 1.5, maxGap: 4 }, expect: { count: 13, gap: 3.75, cc: 5.25, firstMark: 3.75 } },
    // (36 - 4) / 5.5 = 5.818 -> 6; gap = (36 - 9) / 7 = 3.857143; cc = 5.357143.
    { values: { opening: 36, width: 1.5, maxGap: 4 }, expect: { count: 6, gap: 3.857143, cc: 5.357143 }, tolerance: 0.00001 },
    // Exact fit: (31 - 3) / 4 = 7 -> 7 balusters; gap = (31 - 7) / 8 = 3.
    { values: { opening: 31, width: 1, maxGap: 3 }, expect: { count: 7, gap: 3 } },
    { values: { opening: 72, width: 0, maxGap: 4 }, expect: { error: 'Opening, baluster width and maximum gap must all be above 0.' } },
  ],
});
