import { defineCalculator } from '../../lib/types';
import { sum } from '../../lib/math';

export default defineCalculator({
  slug: 'golf-stableford-points',
  title: 'Golf Stableford Points Calculator',
  category: 'sports',
  description: 'Score a golf round in net Stableford points from each hole\'s par and your net strokes: bogey 1 point, par 2, birdie 3, with a hole-by-hole chart.',
  keywords: ['stableford points calculator', 'golf stableford score', 'stableford scoring', 'net stableford points', 'how to calculate stableford', 'stableford points per hole'],
  updated: '2026-12-11',
  inputs: [
    { id: 'pars', label: 'Par for each hole', type: 'list', default: '4, 4, 3, 5, 4, 4', placeholder: 'e.g. 4, 4, 3, 5', info: 'The par of each hole you played, in order. Separate with commas, spaces or new lines.' },
    { id: 'net', label: 'Net strokes for each hole', type: 'list', default: '5, 4, 2, 5, 6, 3', placeholder: 'e.g. 5, 4, 2, 5', info: 'Your strokes on each hole after taking off the handicap strokes you receive there, in the same order as the pars.' },
  ],
  outputs: [
    { id: 'total', label: 'Stableford points', primary: true, format: 'integer', info: 'The sum of the points for every hole. Each hole scores max(0, 2 + par - net strokes).' },
    { id: 'holes', label: 'Holes scored', format: 'integer', info: 'How many holes were entered.' },
    { id: 'perHole', label: 'Points per hole', format: 'code', info: 'The points on each hole in order.' },
  ],
  compute: (v) => {
    const pars = Array.isArray(v.pars) ? (v.pars as number[]) : [];
    const net = Array.isArray(v.net) ? (v.net as number[]) : [];
    if (!pars.length || !net.length) return { total: null };
    if (pars.length !== net.length) return { total: null, error: 'Enter the same number of pars and net strokes.' };
    if (pars.length > 18) return { total: null, error: 'Enter at most 18 holes.' };
    if (pars.some((p) => p < 3 || p > 6)) return { total: null, error: 'Each par must be between 3 and 6.' };
    if (net.some((s) => s < 1)) return { total: null, error: 'Net strokes must be at least 1 on every hole.' };
    const pts = pars.map((p, i) => Math.max(0, 2 + p - net[i]));
    const total = sum(pts);
    return {
      total,
      holes: pts.length,
      perHole: pts.join(', '),
      chart: {
        type: 'bar' as const,
        title: 'Points on each hole',
        categories: pts.map((_, i) => `Hole ${i + 1}`),
        series: [{ name: 'Points', values: pts }],
        format: { format: 'integer' as const },
      },
      tone: 'ok',
      badge: `${total} points`,
      steps: [
        'Points on a hole = 2 + par - net strokes, never below 0.',
        `Hole by hole: ${pts.join(', ')}.`,
        `Total = ${pts.join(' + ')} = ${total}.`,
      ],
      note: 'Enter net strokes, meaning strokes after your handicap allowance on that hole. This page does not work out which holes you receive strokes on.',
    };
  },
  content: {
    formula: ['Points on a hole = max(0, 2 + par - net strokes)', 'Total = sum of the points on every hole'],
    body: [
      'Stableford is a golf scoring format that counts points instead of strokes. A net par earns 2 points, a net bogey 1, a net birdie 3 and a net eagle 4. A net double bogey or worse earns nothing, so one bad hole cannot ruin the round.',
      'This calculator uses net scoring: your strokes on each hole after your handicap strokes are taken off. Enter the par and the net strokes for every hole and the points are added up for you.',
      'Higher is better. A rough rule of thumb is that 36 points over 18 holes means you played to your handicap.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Six holes with pars 4, 4, 3, 5, 4, 4 and net strokes 5, 4, 2, 5, 6, 3 score 1, 2, 3, 2, 0 and 3 points. The total is 11.',
        ],
      },
    ],
    faq: [
      { q: 'How many points is a par in Stableford?', a: 'A net par scores 2 points, a net bogey 1 and a net birdie 3. A net double bogey or worse scores 0.' },
      { q: 'How do you calculate Stableford points?', a: 'For each hole, take 2 + par - net strokes and floor it at 0, then add the holes together. Pars 4, 4, 3, 5, 4, 4 with net strokes 5, 4, 2, 5, 6, 3 give 11 points.' },
      { q: 'What is a good Stableford score?', a: '36 points over 18 holes means you played to your handicap. Higher scores beat it.' },
      { q: 'Does this work out my handicap strokes?', a: 'No. Enter strokes after your handicap allowance for each hole.' },
    ],
    sources: [
      { label: 'Rules of Handicapping, USGA and The R&A: Stableford scoring and net scores.' },
    ],
  },
  related: ['golf-course-handicap', 'golf-score-differential', 'golf-round-cost'],
  examples: [
    // points 1,2,3,2,0,3 = 11
    { values: { pars: [4, 4, 3, 5, 4, 4], net: [5, 4, 2, 5, 6, 3] }, expect: { total: 11, holes: 6, perHole: '1, 2, 3, 2, 0, 3' } },
    // three net pars = 3 x 2
    { values: { pars: [4, 4, 4], net: [4, 4, 4] }, expect: { total: 6 } },
    { values: { pars: [4, 4], net: [4] }, expect: { error: 'Enter the same number of pars and net strokes.' } },
  ],
});
