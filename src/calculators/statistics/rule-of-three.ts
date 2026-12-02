import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { str } from '../../lib/helpers/text';

const RULE: Record<string, number> = { '90': 2.3, '95': 3, '99': 4.6 };

export default defineCalculator({
  slug: 'rule-of-three',
  title: 'Rule of Three Calculator (Zero Events)',
  category: 'statistics',
  description: 'Seen zero events in n trials? Get the upper confidence bound for the true rate with the rule of three (3/n) and the exact one-sided binomial bound.',
  keywords: ['rule of three calculator', 'zero events confidence interval', 'rule of 3 statistics', 'upper bound zero successes', 'zero failures confidence bound', 'no adverse events upper limit'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'Number of trials (sample size)', type: 'number', default: 100, min: 1, step: 1, info: 'How many independent observations you made, all of which had zero of the event you are counting (no defects, no adverse events, no conversions).' },
    { id: 'conf', label: 'Confidence level', type: 'select', default: '95', segmented: true, options: [{ value: '90', label: '90%' }, { value: '95', label: '95%' }, { value: '99', label: '99%' }], info: 'The one-sided confidence level for the upper bound. The classic rule of three is 95%, where the multiplier is 3. At 90% it is about 2.3 and at 99% about 4.6.' },
  ],
  outputs: [
    { id: 'approx', label: 'Rule-of-three upper bound', format: 'percent', precision: 2, primary: true, info: 'Multiplier ÷ n, where the multiplier is 2.3, 3 or 4.6 for 90%, 95% or 99% confidence.' },
    { id: 'exact', label: 'Exact upper bound', format: 'percent', precision: 2, info: '1 − (1 − confidence)^(1/n): the largest true rate that still gives zero events with at least (1 − confidence) probability.' },
    { id: 'oneIn', label: 'Roughly one in', format: 'number', precision: 0, info: 'The exact upper bound expressed as 1 in N.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { approx: null, exact: null, oneIn: null };
    if (!Number.isInteger(n) || n < 1) return { approx: null, exact: null, oneIn: null, error: 'Trials must be a whole number of at least 1.' };
    const c = str(v.conf) in RULE ? str(v.conf) : '95';
    const alpha = 1 - Number(c) / 100;
    const mult = RULE[c];
    const approx = Math.min(1, mult / n);
    const exact = 1 - Math.pow(alpha, 1 / n);
    const pc = (x: number) => (x * 100).toFixed(2) + '%';
    return {
      approx, exact, oneIn: 1 / exact,
      tone: 'ok',
      badge: `0% to ${pc(exact)}`,
      note: `Zero events in ${n} trials: at ${c}% confidence the true rate could still be as high as ${pc(exact)} (rule of three: ${pc(approx)}).`,
      chart: {
        type: 'bar',
        title: 'Upper bound on the true rate (%)',
        categories: ['Observed', 'Rule of three', 'Exact'],
        series: [{ name: 'Percent', values: [0, +(approx * 100).toFixed(3), +(exact * 100).toFixed(3)] }],
        format: { format: 'number' },
      },
      steps: [
        `Rule of three: ${mult} ÷ ${n} = ${approx.toFixed(5)}`,
        `Exact: 1 − ${alpha.toFixed(2)}^(1/${n}) = ${exact.toFixed(5)}`,
      ],
    };
  },
  content: {
    formula: ['Rule of three (95%): upper bound ≈ 3 ÷ n', 'Exact one-sided bound = 1 − (1 − confidence)^(1/n)', 'General approximation: −ln(1 − confidence) ÷ n (2.3, 3.0, 4.6 for 90%, 95%, 99%)'],
    body: [
      'If you watched n trials and saw no events at all, the observed rate is 0%, but that does not mean the true rate is 0%. The rule of three says that, with 95% confidence, the true rate is at most about 3 divided by n.',
      'It comes from solving (1 − p)^n = 0.05 for p. For small p, ln(1 − p) is about −p, so p is about −ln(0.05) ÷ n = 2.996 ÷ n, which rounds to 3 ÷ n. The exact answer is 1 − 0.05^(1/n), and the two agree closely once n is 30 or more.',
      'The bound assumes independent trials with the same underlying rate and a representative sample. It is a one-sided bound, so the interval is 0 up to the bound.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Zero adverse events in 100 patients: rule of three gives 3 ÷ 100 = 3.00%. The exact bound is 1 − 0.05^(1/100) = 1 − 0.97049 ≈ 2.95%. So at 95% confidence the true rate is below about 3%, or roughly 1 in 34.',
        ],
      },
    ],
    faq: [
      { q: 'What is the rule of three?', a: 'With zero events in n trials, the 95% upper confidence bound for the true rate is about 3 ÷ n.' },
      { q: 'What is the 95% upper bound after 0 events in 100 trials?', a: 'The rule of three gives 3.00%; the exact bound is 2.95%.' },
      { q: 'What about 0 events in 30 trials?', a: 'Rule of three gives 10.00%; the exact 95% bound is 9.50%.' },
      { q: 'Why 3?', a: 'Because −ln(0.05) is about 2.996. For 90% confidence the multiplier is about 2.3 and for 99% it is about 4.6.' },
      { q: 'Does this work if I saw one or more events?', a: 'No. This tool only covers zero observed events. For other counts use a binomial or Wilson interval.' },
    ],
    sources: [
      { label: 'Eypasch E et al. (1995), Probability of adverse events that have not yet occurred: a statistical reminder, BMJ 311:619', url: 'https://doi.org/10.1136/bmj.311.7005.619' },
      { label: 'Hanley JA, Lippman-Hand A (1983), If nothing goes wrong, is everything all right? Interpreting zero numerators. JAMA 249(13):1743-1745', url: 'https://doi.org/10.1001/jama.1983.03330370053031' },
      { label: 'Jovanovic BD, Levy PS (1997), A look at the rule of three, The American Statistician 51(2):137-139' },
    ],
  },
  related: ['wilson-score-interval', 'confidence-interval', 'binomial-probability', 'sample-size'],
  examples: [
    // 3/100 = 0.03; exact 1 - 0.05^(0.01) = 0.0295130; 1/exact = 33.8830
    { values: { n: 100, conf: '95' }, expect: { approx: 0.03, exact: 0.0295130496, oneIn: 33.88 }, tolerance: 1e-2 },
    // 3/30 = 0.1; 1 - 0.05^(1/30) = 0.0950339
    { values: { n: 30, conf: '95' }, expect: { approx: 0.1, exact: 0.0950338529 }, tolerance: 1e-6 },
    // 4.6/100 = 0.046; 1 - 0.01^0.01 = 0.0450074
    { values: { n: 100, conf: '99' }, expect: { approx: 0.046, exact: 0.0450074140 }, tolerance: 1e-6 },
    // 2.3/20 = 0.115; 1 - 0.1^(1/20) = 0.1087491
    { values: { n: 20, conf: '90' }, expect: { approx: 0.115, exact: 0.1087490619 }, tolerance: 1e-6 },
  ],
});
