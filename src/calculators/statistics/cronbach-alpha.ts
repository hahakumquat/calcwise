import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'cronbach-alpha',
  title: "Cronbach's Alpha Calculator",
  category: 'statistics',
  description: "Calculate Cronbach's alpha from the number of items, the sum of item variances and the total score variance, to gauge a scale's internal consistency.",
  keywords: ["cronbach's alpha calculator", 'cronbach alpha formula', 'internal consistency reliability', 'scale reliability', 'alpha from variances', 'questionnaire reliability'],
  updated: '2026-12-07',
  inputs: [
    { id: 'k', label: 'Number of items (k)', type: 'number', default: 4, min: 2, step: 1, info: 'How many questions or items make up the scale. At least 2.' },
    { id: 'sumvar', label: 'Sum of item variances', type: 'number', default: 4.7, min: 0, step: 0.1, info: 'Add up the variance of each individual item across respondents.' },
    { id: 'totvar', label: 'Variance of total score', type: 'number', default: 10.4, min: 0, step: 0.1, info: 'The variance of each respondent\'s total score across all items. Use the same variance type (sample or population) as for the items.' },
  ],
  outputs: [
    { id: 'alpha', label: "Cronbach's alpha", format: 'number', precision: 3, primary: true, info: 'k ÷ (k − 1) × (1 − sum of item variances ÷ total variance). Higher means the items vary together more.' },
  ],
  compute: (v) => {
    const k = num(v.k), sv = num(v.sumvar), tv = num(v.totvar);
    if (k === null || sv === null || tv === null) return { alpha: null };
    if (k < 2) return { alpha: null, error: 'You need at least 2 items.' };
    if (sv <= 0 || tv <= 0) return { alpha: null, error: 'Both variances must be above 0.' };
    const a = (k / (k - 1)) * (1 - sv / tv);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= 10; i++) {
      const s = (tv * i) / 10;
      xs.push(+s.toFixed(4));
      ys.push(+((k / (k - 1)) * (1 - s / tv)).toFixed(6));
    }
    return {
      alpha: a,
      badge: a < 0 ? 'Negative alpha' : undefined,
      tone: a < 0 ? 'bad' : undefined,
      note: a < 0
        ? 'The item variances add up to more than the total variance, which makes alpha negative. Check your inputs, or whether some items are reverse-scored.'
        : `Alpha of ${fmt(+a.toFixed(3))}. It depends on both the number of items and how they correlate, and it is not proof that a scale is valid.`,
      chart: {
        type: 'line',
        title: 'Alpha at different sums of item variances',
        x: xs,
        xLabel: 'Sum of item variances',
        yLabel: "Cronbach's alpha",
        yFormat: { format: 'number' },
        series: [{ name: 'Alpha', values: ys }],
        markers: [{ x: +sv.toFixed(4), label: 'You' }],
      },
      steps: [
        `k ÷ (k − 1) = ${fmt(k)} ÷ ${fmt(k - 1)} = ${fmt(+(k / (k - 1)).toFixed(6))}`,
        `1 − ${fmt(sv)} ÷ ${fmt(tv)} = ${fmt(+(1 - sv / tv).toFixed(6))}`,
        `Alpha = ${fmt(+(k / (k - 1)).toFixed(6))} × ${fmt(+(1 - sv / tv).toFixed(6))} = ${fmt(+a.toFixed(6))}`,
      ],
    };
  },
  content: {
    formula: ['α = k ÷ (k − 1) × (1 − Σσᵢ² ÷ σₜ²)', 'k = number of items, Σσᵢ² = sum of item variances, σₜ² = variance of the total score'],
    body: [
      "Cronbach's alpha measures internal consistency: whether the items of a test or questionnaire move together, so that they plausibly measure one underlying thing. It is one of the most reported reliability statistics in psychology, education and survey research.",
      'You need the number of items, the variance of each item added together, and the variance of respondents\' total scores. Statistics software or a spreadsheet gives these. Use the same kind of variance (sample or population) for all of them.',
      'Alpha rises with more items and with stronger correlations between them. It does not prove that a scale is valid or measures a single trait, and no single cut-off applies to every field, so this page does not grade the result.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A 4-item scale has item variances adding to 4.7 and a total score variance of 10.4. Alpha = 4 ÷ 3 × (1 − 4.7 ÷ 10.4) = 1.3333 × 0.54808 = 0.731. A 5-item scale with 5.0 and 15.0 gives 5 ÷ 4 × (1 − 1 ÷ 3) = 0.833.'],
      },
    ],
    faq: [
      { q: "What is Cronbach's alpha for 4 items, item variances summing to 4.7 and total variance 10.4?", a: 'About 0.731. It is 4 ÷ 3 × (1 − 4.7 ÷ 10.4).' },
      { q: 'What is alpha for 5 items, 5.0 and 15.0?', a: 'About 0.833. It is 5 ÷ 4 × (1 − 5 ÷ 15) = 1.25 × 0.6667.' },
      { q: 'Why is my alpha negative?', a: 'When the item variances add up to more than the total variance, the items are on average negatively related. Check for reverse-scored items or a data error.' },
      { q: 'What is a good alpha?', a: 'Opinions differ by field and purpose, so this page does not give a cut-off. Values nearer 1 mean more internal consistency.' },
      { q: 'Does adding items raise alpha?', a: 'Yes, other things equal, because the k ÷ (k − 1) factor and the total variance both grow with more related items.' },
    ],
    sources: [
      { label: 'Cronbach, L. J. (1951). Coefficient alpha and the internal structure of tests. Psychometrika 16(3):297-334' },
      { label: "Cronbach's alpha (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Cronbach%27s_alpha' },
    ],
  },
  related: ['cohens-kappa', 'correlation', 'standard-error', 'covariance-calculator'],
  examples: [
    // 4/3 * (1 - 4.7/10.4) = 1.33333 * 0.548077 = 0.730769
    { values: { k: 4, sumvar: 4.7, totvar: 10.4 }, expect: { alpha: 0.7307692307692308 }, tolerance: 1e-9 },
    // 5/4 * (1 - 5/15) = 1.25 * 0.666667 = 0.833333
    { values: { k: 5, sumvar: 5, totvar: 15 }, expect: { alpha: 0.8333333333333335 }, tolerance: 1e-9 },
  ],
});
