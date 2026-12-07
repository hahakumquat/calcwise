import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'bonferroni-correction',
  title: 'Bonferroni Correction Calculator',
  category: 'statistics',
  description: 'Find the Bonferroni and Sidak per-test significance levels for multiple comparisons, and the chance of at least one false positive without any correction.',
  keywords: ['bonferroni correction calculator', 'multiple comparisons correction', 'sidak correction', 'familywise error rate', 'adjusted alpha', 'multiple testing'],
  updated: '2026-12-07',
  inputs: [
    { id: 'alpha', label: 'Overall significance level (α)', type: 'number', default: 0.05, min: 0.0001, max: 0.9999, step: 0.005, info: 'The familywise false positive rate you want to keep across all tests, as a decimal. 0.05 is the usual choice.' },
    { id: 'm', label: 'Number of tests (m)', type: 'number', default: 20, min: 1, step: 1, info: 'How many hypothesis tests or comparisons you run. Whole number.' },
  ],
  outputs: [
    { id: 'bonf', label: 'Bonferroni per-test α', format: 'number', precision: 6, primary: true, info: 'α ÷ m. Declare a result significant only if its p-value is at or below this.' },
    { id: 'sidak', label: 'Sidak per-test α', format: 'number', precision: 6, info: '1 − (1 − α)^(1/m). Slightly less strict than Bonferroni, exact for independent tests.' },
    { id: 'fwerNone', label: 'False positive chance, no correction', format: 'percent', precision: 1, info: '1 − (1 − α)^m. The chance of at least one false positive if you test each at α, assuming independent tests.' },
    { id: 'fwerBonf', label: 'False positive chance, Bonferroni', format: 'percent', precision: 2, info: '1 − (1 − α ÷ m)^m. Never above α.' },
  ],
  compute: (v) => {
    const a = num(v.alpha), m = num(v.m);
    if (a === null || m === null) return { bonf: null };
    if (a <= 0 || a >= 1) return { bonf: null, error: 'Alpha must be strictly between 0 and 1.' };
    if (!Number.isInteger(m) || m < 1) return { bonf: null, error: 'The number of tests must be a whole number of at least 1.' };
    const bonf = a / m;
    const sidak = -Math.expm1(Math.log1p(-a) / m);
    const fwerNone = -Math.expm1(m * Math.log1p(-a));
    const fwerBonf = -Math.expm1(m * Math.log1p(-bonf));
    const xs: number[] = [];
    const ys: number[] = [];
    const ys2: number[] = [];
    const top = Math.max(20, Math.ceil(m * 1.5));
    const stepN = Math.max(1, Math.ceil(top / 25));
    for (let i = 1; i <= top; i += stepN) {
      xs.push(i);
      ys.push(-Math.expm1(i * Math.log1p(-a)));
      ys2.push(-Math.expm1(i * Math.log1p(-a / i)));
    }
    return {
      bonf,
      sidak,
      fwerNone,
      fwerBonf,
      tone: m === 1 ? 'good' : fwerNone > 0.25 ? 'warn' : 'ok',
      badge: m === 1 ? 'Single test, no correction needed' : fwerNone > 0.25 ? 'Correction strongly advised' : 'Correction advised',
      note: m === 1 ? 'With one test the per-test level is just α.' : `Without correction, ${m} tests at α = ${a} give a ${(fwerNone * 100).toFixed(1)}% chance of at least one false positive.`,
      chart: {
        type: 'line',
        title: 'Chance of at least one false positive',
        x: xs,
        xLabel: 'Number of tests',
        yLabel: 'Familywise error rate',
        yFormat: { format: 'percent' },
        series: [
          { name: 'No correction', values: ys },
          { name: 'Bonferroni', values: ys2 },
        ],
      },
      steps: [
        `Bonferroni = ${a} ÷ ${m} = ${bonf.toPrecision(4)}`,
        `Sidak = 1 − (1 − ${a})^(1/${m}) = ${sidak.toPrecision(4)}`,
        `No correction: 1 − (1 − ${a})^${m} = ${(fwerNone * 100).toFixed(2)}%`,
      ],
    };
  },
  content: {
    formula: ['Bonferroni: α_test = α ÷ m', 'Sidak: α_test = 1 − (1 − α)^(1/m)', 'Chance of ≥ 1 false positive = 1 − (1 − α)^m'],
    body: [
      'Every hypothesis test run at α = 0.05 has a 5% chance of a false positive when there is no real effect. Run many tests and those chances add up. With 20 independent tests, the chance of at least one false positive is about 64%. A multiple-comparison correction lowers the bar for each test so the whole family stays near your chosen α.',
      'The Bonferroni correction divides α by the number of tests. It is simple and valid however the tests relate to each other, but it is conservative. The Sidak correction solves exactly for independent tests and is a touch less strict. For small α the two are almost identical.',
      'Both control the familywise error rate. If you run hundreds of tests, a false discovery rate method may suit better. Compare each p-value with the per-test level shown here.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['With α = 0.05 and 20 tests, Bonferroni gives 0.05 ÷ 20 = 0.0025. Sidak gives 1 − 0.95^(1/20) = 0.002561. With no correction the chance of at least one false positive is 1 − 0.95^20 = 64.2%; with Bonferroni it falls to 4.88%.'],
      },
    ],
    faq: [
      { q: 'What is the Bonferroni correction?', a: 'Divide your overall α by the number of tests, and call a result significant only if its p-value is at or below that.' },
      { q: 'What is the Bonferroni level for α = 0.05 and 20 tests?', a: '0.0025. The Sidak level is 0.002561.' },
      { q: 'Why not just test each at 0.05?', a: 'With 20 independent tests that gives a 64.2% chance of at least one false positive.' },
      { q: 'What happens with 5 tests?', a: 'Bonferroni is 0.01, Sidak is 0.010206, and the uncorrected false positive chance is 22.6%.' },
      { q: 'Does one test need a correction?', a: 'No. With m = 1 both methods return α unchanged.' },
    ],
    sources: [
      { label: 'Dunn, O. J. (1961). Multiple comparisons among means. Journal of the American Statistical Association 56(293):52-64' },
      { label: 'Bonferroni correction (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Bonferroni_correction' },
    ],
  },
  related: ['p-value', 'ab-test', 'confidence-interval', 'sample-size'],
  examples: [
    // bonf 0.05/20 = 0.0025; sidak = 1 - 0.95^(1/20) = 0.00256138; none = 1 - 0.95^20 = 0.64151408; bonf fwer = 1 - 0.9975^20 = 0.04883012
    { values: { alpha: 0.05, m: 20 }, expect: { bonf: 0.0025, sidak: 0.0025613788, fwerNone: 0.6415140776, fwerBonf: 0.0488301247 }, tolerance: 1e-9 },
    // m 5: 0.01, 1 - 0.95^0.2 = 0.0102062183, 1 - 0.95^5 = 0.2262190625
    { values: { alpha: 0.05, m: 5 }, expect: { bonf: 0.01, sidak: 0.0102062183, fwerNone: 0.2262190625 }, tolerance: 1e-9 },
  ],
});
