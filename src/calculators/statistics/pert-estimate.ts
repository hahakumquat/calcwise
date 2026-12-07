import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'pert-estimate',
  title: 'PERT Estimate Calculator',
  category: 'statistics',
  description: 'Turn optimistic, most likely and pessimistic estimates into a PERT expected duration, standard deviation and a 95% range for tasks and project planning.',
  keywords: ['pert calculator', 'pert estimate', 'three point estimate', 'pert formula', 'expected duration', 'pert standard deviation'],
  updated: '2026-12-07',
  inputs: [
    { id: 'o', label: 'Optimistic', type: 'number', default: 2, step: 0.5, info: 'Best case: the shortest time or lowest cost if everything goes well.' },
    { id: 'm', label: 'Most likely', type: 'number', default: 5, step: 0.5, info: 'The single most probable value.' },
    { id: 'p', label: 'Pessimistic', type: 'number', default: 14, step: 0.5, info: 'Worst case: the longest time or highest cost if things go wrong, excluding disasters.' },
  ],
  outputs: [
    { id: 'mean', label: 'Expected value', format: 'number', precision: 3, primary: true, info: '(optimistic + 4 × most likely + pessimistic) ÷ 6.' },
    { id: 'sd', label: 'Standard deviation', format: 'number', precision: 3, info: '(pessimistic − optimistic) ÷ 6.' },
    { id: 'low', label: '95% range, low', format: 'number', precision: 3, info: 'Expected value minus 2 standard deviations, using a normal approximation.' },
    { id: 'high', label: '95% range, high', format: 'number', precision: 3, info: 'Expected value plus 2 standard deviations, using a normal approximation.' },
  ],
  compute: (v) => {
    const o = num(v.o), m = num(v.m), p = num(v.p);
    if (o === null || m === null || p === null) return { mean: null };
    if (!(o <= m && m <= p)) return { mean: null, error: 'Estimates must satisfy optimistic ≤ most likely ≤ pessimistic.' };
    if (!(o < p)) return { mean: null, error: 'Optimistic must be less than pessimistic.' };
    const mean = (o + 4 * m + p) / 6;
    const sd = (p - o) / 6;
    return {
      mean,
      sd,
      low: mean - 2 * sd,
      high: mean + 2 * sd,
      tone: 'ok',
      badge: mean > m ? 'Skewed above most likely' : mean < m ? 'Skewed below most likely' : 'Symmetric',
      note: `The expected value is ${fmt(+mean.toFixed(3))} with a standard deviation of ${fmt(+sd.toFixed(3))}. About 95% of outcomes fall between ${fmt(+(mean - 2 * sd).toFixed(3))} and ${fmt(+(mean + 2 * sd).toFixed(3))}, if the normal approximation holds.`,
      chart: {
        type: 'distribution',
        title: 'Normal approximation of the estimate',
        mean,
        sd,
        shade: [{ from: mean - 2 * sd, to: mean + 2 * sd, label: '95% range' }],
        markers: [{ x: mean, label: 'Expected' }],
        format: { format: 'number' },
      },
      steps: [
        `Expected = (${fmt(o)} + 4 × ${fmt(m)} + ${fmt(p)}) ÷ 6 = ${fmt(+mean.toFixed(6))}`,
        `Standard deviation = (${fmt(p)} − ${fmt(o)}) ÷ 6 = ${fmt(+sd.toFixed(6))}`,
        `95% range = ${fmt(+mean.toFixed(6))} ± 2 × ${fmt(+sd.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['Expected = (O + 4M + P) ÷ 6', 'Standard deviation = (P − O) ÷ 6', '95% range ≈ expected ± 2 standard deviations'],
    body: [
      'PERT (Program Evaluation and Review Technique) estimates a task from three numbers: the optimistic, most likely and pessimistic values. It weights the most likely value four times as much as the extremes and returns an expected value.',
      'The spread is estimated as one sixth of the gap between the extremes. Adding and subtracting two standard deviations gives a rough 95% range, using a normal approximation.',
      'The method is a planning aid built on your judgement. Poor inputs give poor outputs, and the normal range ignores the skew you described.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Optimistic 2, most likely 5, pessimistic 14 days. Expected = (2 + 20 + 14) ÷ 6 = 6.0. Standard deviation = (14 − 2) ÷ 6 = 2.0. The 95% range is 2.0 to 10.0. With estimates 1, 3 and 5, expected = 3.0 and standard deviation = 0.667.'],
      },
    ],
    faq: [
      { q: 'What is the PERT estimate for 2, 5 and 14?', a: '6.0. (2 + 4 × 5 + 14) ÷ 6 = 36 ÷ 6 = 6.' },
      { q: 'What is its standard deviation?', a: '2.0, from (14 − 2) ÷ 6.' },
      { q: 'Why is the expected value above the most likely value?', a: 'The pessimistic estimate is much further from the most likely value than the optimistic one, so the average is pulled up. Here 6.0 compares with 5.' },
      { q: 'What input orders are accepted?', a: 'Optimistic must not exceed most likely, which must not exceed pessimistic, and optimistic must be less than pessimistic.' },
      { q: 'Is the 95% range exact?', a: 'No. It is expected ± 2 standard deviations from a normal approximation, which is a rough guide only.' },
    ],
    sources: [
      { label: 'Malcolm, D. G. et al. (1959). Application of a technique for research and development program evaluation. Operations Research 7(5)' },
      { label: 'Three-point estimation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Three-point_estimation' },
    ],
  },
  related: ['standard-deviation', 'expected-value', 'normal-distribution', 'z-score'],
  examples: [
    // (2 + 20 + 14)/6 = 6; sd = 12/6 = 2; range 2..10
    { values: { o: 2, m: 5, p: 14 }, expect: { mean: 6, sd: 2, low: 2, high: 10 }, tolerance: 1e-9 },
    // (1 + 12 + 5)/6 = 3; sd = 4/6
    { values: { o: 1, m: 3, p: 5 }, expect: { mean: 3, sd: 0.6666666666666666 }, tolerance: 1e-9 },
  ],
});
