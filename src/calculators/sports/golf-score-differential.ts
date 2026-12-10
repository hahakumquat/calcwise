import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'golf-score-differential',
  title: 'Golf Score Differential Calculator (WHS)',
  category: 'sports',
  description: 'Turn a golf round into a World Handicap System score differential from your adjusted gross score, course rating, slope rating and PCC adjustment.',
  keywords: ['golf score differential calculator', 'whs score differential', 'handicap differential', 'how to calculate golf differential', 'adjusted gross score differential', 'slope and course rating'],
  updated: '2026-12-10',
  inputs: [
    { id: 'ags', label: 'Adjusted gross score', type: 'number', default: 90, min: 18, step: 1, info: 'Your score for the round after any adjustments such as net double bogey on each hole.' },
    { id: 'cr', label: 'Course rating', type: 'number', default: 71.2, min: 50, max: 90, step: 0.1, info: 'The course rating for the tees you played, on the scorecard.' },
    { id: 'slope', label: 'Slope rating', type: 'number', default: 130, min: 55, max: 155, step: 1, info: 'The slope rating for the tees you played. 113 is the standard slope.' },
    { id: 'pcc', label: 'PCC adjustment', type: 'number', default: 0, min: -1, max: 3, step: 1, info: 'Playing Conditions Calculation, from -1 to +3. Use 0 unless your club or handicap app says otherwise.' },
  ],
  outputs: [
    { id: 'diff', label: 'Score differential', primary: true, format: 'number', precision: 1, info: '(113 / slope) x (adjusted gross score - course rating - PCC), shown to one decimal.' },
    { id: 'exact', label: 'Unrounded differential', format: 'number', precision: 4, info: 'The value before rounding to one decimal.' },
  ],
  compute: (v) => {
    const ags = num(v.ags);
    const cr = num(v.cr);
    const slope = num(v.slope);
    const pcc = num(v.pcc) ?? 0;
    if (ags === null || cr === null || slope === null) return { diff: null };
    if (slope < 55 || slope > 155) return { diff: null, error: 'Slope rating must be between 55 and 155.' };
    if (pcc < -1 || pcc > 3) return { diff: null, error: 'PCC adjustment must be between -1 and 3.' };
    const exact = (113 / slope) * (ags - cr - pcc);
    const diff = Math.round(exact * 10) / 10;
    return {
      diff,
      exact,
      chart: {
        type: 'bar' as const,
        title: 'From score to differential',
        categories: ['Adjusted gross score', 'Course rating', 'Differential'],
        series: [{ name: 'Strokes', values: [ags, cr, diff] }],
        format: { format: 'number' as const, precision: 1 },
        highlight: 2,
      },
      tone: 'ok',
      badge: `Differential ${diff.toFixed(1)}`,
      steps: [
        `Strokes over rating = ${ags} - ${cr} - ${pcc} = ${(ags - cr - pcc).toFixed(1)}.`,
        `Scale by slope: 113 / ${slope} x ${(ags - cr - pcc).toFixed(1)} = ${exact.toFixed(4)}.`,
        `Rounded to one decimal: ${diff.toFixed(1)}.`,
      ],
      note: 'A Handicap Index is the average of the best 8 of your last 20 differentials, so one round is only one input. Your club or national association calculates the official index.',
    };
  },
  content: {
    formula: ['Score differential = (113 / slope rating) x (adjusted gross score - course rating - PCC adjustment)'],
    body: [
      'A score differential tells you how well you played a round once the difficulty of the course is taken out. It is the building block of the World Handicap System. 113 is the slope of a course of standard difficulty, so the formula rescales your strokes over the course rating to that standard.',
      'Your Handicap Index is built from the best 8 differentials of your last 20 rounds. This page calculates the differential for a single round only; it does not compute an index.',
      'The adjusted gross score caps each hole at net double bogey, and the PCC adjustment accounts for unusually hard or easy playing conditions on the day. Both come from your scoring record or handicap app.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'A score of 90 on a 71.2 course with slope 130 and PCC 0: 113 / 130 x (90 - 71.2) = 0.86923 x 18.8 = 16.34, which rounds to 16.3.',
          'A score of 85 on a 70.1 course with slope 125 and PCC 1: 113 / 125 x (85 - 70.1 - 1) = 0.904 x 13.9 = 12.57, which rounds to 12.6.',
        ],
      },
    ],
    faq: [
      { q: 'How do you calculate a golf score differential?', a: 'Subtract the course rating and PCC from your adjusted gross score, multiply by 113, and divide by the slope rating. 90 on a 71.2 / 130 course gives 16.3.' },
      { q: 'Why is 113 in the formula?', a: '113 is the slope rating of a course of standard difficulty, so the formula converts your result to that standard.' },
      { q: 'Does this give my Handicap Index?', a: 'No. Your index averages the best 8 of your last 20 differentials, and your club or national association issues the official figure.' },
      { q: 'What is the PCC?', a: 'The Playing Conditions Calculation adjusts for conditions that made scoring unusually hard or easy that day. It ranges from -1 to +3 and is usually 0.' },
    ],
    sources: [
      { label: 'World Handicap System, Rules of Handicapping, Rule 5.1 (Calculation of a Score Differential), USGA and The R&A.' },
    ],
  },
  related: ['golf-course-handicap', 'golf-round-cost', 'bowling-average'],
  examples: [
    // 113/130 * 18.8 = 16.34154 -> 16.3
    { values: { ags: 90, cr: 71.2, slope: 130, pcc: 0 }, expect: { diff: 16.3, exact: 16.3415 }, tolerance: 1e-3 },
    // 113/125 * 13.9 = 12.5656 -> 12.6
    { values: { ags: 85, cr: 70.1, slope: 125, pcc: 1 }, expect: { diff: 12.6, exact: 12.5656 }, tolerance: 1e-3 },
    { values: { ags: 90, cr: 71.2, slope: 20, pcc: 0 }, expect: { error: 'Slope rating must be between 55 and 155.' } },
  ],
});
