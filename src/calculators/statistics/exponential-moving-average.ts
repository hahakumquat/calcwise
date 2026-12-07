import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'exponential-moving-average',
  title: 'Exponential Moving Average Calculator',
  category: 'statistics',
  description: 'Paste a series, choose alpha or a period N, and get the exponential moving average with every smoothed value and a chart of raw against smoothed.',
  keywords: ['exponential moving average calculator', 'ema calculator', 'how to calculate ema', 'exponential smoothing calculator', 'ema alpha formula', 'weight trend smoothing'],
  updated: '2026-11-28',
  inputs: [
    { id: 'series', label: 'Data series', type: 'list', default: '10, 12, 11, 15, 14', placeholder: 'Numbers in order, separated by commas, spaces or new lines', help: 'Oldest first, newest last.', info: 'The numbers you want to smooth, such as daily weigh-ins, spending or prices.' },
    { id: 'mode', label: 'Smoothing set by', type: 'select', segmented: true, default: 'period', options: [{ value: 'period', label: 'Period N' }, { value: 'alpha', label: 'Alpha' }], info: 'Choose how to set the smoothing. Period N converts to alpha = 2 ÷ (N + 1).' },
    { id: 'period', label: 'Period N', type: 'number', default: 3, min: 1, max: 365, step: 1, showWhen: { input: 'mode', is: 'period' }, info: 'A larger N means smoother and slower. Alpha is calculated as 2 ÷ (N + 1).' },
    { id: 'alpha', label: 'Alpha', type: 'number', default: 0.5, min: 0.001, max: 1, step: 0.05, showWhen: { input: 'mode', is: 'alpha' }, info: 'The weight on the newest value, above 0 and up to 1. Higher reacts faster; 1 means no smoothing.' },
  ],
  outputs: [
    { id: 'latest', label: 'Latest EMA', format: 'number', precision: 4, primary: true, info: 'The smoothed value at the end of your series.' },
    { id: 'alphaUsed', label: 'Alpha used', format: 'number', precision: 4, info: 'The weight on each new value. Equal to 2 ÷ (N + 1) when you chose a period.' },
    { id: 'all', label: 'All EMA values', format: 'text', info: 'The smoothed series, one value per input value, starting with the first value as the seed.' },
    { id: 'change', label: 'Latest EMA minus first value', format: 'number', precision: 4, info: 'How far the smoothed trend has moved from the first value.' },
  ],
  compute: (v) => {
    const xs = nums(v.series);
    if (!xs.length) return { latest: null };
    if (xs.length < 2) return { latest: null, error: 'Enter at least 2 numbers.' };
    let alpha: number;
    let n: number | null = null;
    if (v.mode === 'alpha') {
      const a = num(v.alpha);
      if (a === null) return { latest: null };
      if (a <= 0 || a > 1) return { latest: null, error: 'Alpha must be above 0 and at most 1.' };
      alpha = a;
    } else {
      const p = num(v.period);
      if (p === null) return { latest: null };
      if (p < 1) return { latest: null, error: 'The period N must be at least 1.' };
      n = p;
      alpha = 2 / (p + 1);
    }
    const ema: number[] = [xs[0]];
    for (let i = 1; i < xs.length; i++) ema.push(alpha * xs[i] + (1 - alpha) * ema[i - 1]);
    const latest = ema[ema.length - 1];
    const r = (x: number) => +x.toFixed(4);
    const shown = ema.map((x) => fmt(r(x), 8));
    const idx = xs.map((_, i) => i + 1);
    return {
      latest, alphaUsed: alpha,
      all: shown.join(', '),
      change: latest - xs[0],
      tone: 'ok',
      badge: `Alpha ${fmt(r(alpha), 6)}`,
      note: 'The first EMA value is set to the first data point. Other tools seed differently (for example with a simple average of the first N values), so early values can differ.',
      chart: {
        type: 'line',
        title: 'Raw values vs exponential moving average',
        x: idx,
        xLabel: 'Position in series',
        series: [{ name: 'Raw values', values: xs }, { name: 'EMA', values: ema }],
      },
      steps: [
        n === null ? `Alpha = ${fmt(alpha, 6)}` : `Alpha = 2 ÷ (${n} + 1) = ${fmt(r(alpha), 6)}`,
        `EMA 1 = first value = ${fmt(xs[0])}`,
        ...ema.slice(1, 6).map((e, i) => `EMA ${i + 2} = ${fmt(r(alpha), 6)} × ${fmt(xs[i + 1])} + ${fmt(r(1 - alpha), 6)} × ${fmt(r(ema[i]), 8)} = ${fmt(r(e), 8)}`),
        ...(ema.length > 6 ? [`…and so on to EMA ${ema.length} = ${fmt(r(latest), 8)}`] : []),
      ],
    };
  },
  content: {
    formula: [
      'Alpha = 2 ÷ (N + 1)   (or choose alpha directly)',
      'EMA(1) = x(1)',
      'EMA(t) = alpha × x(t) + (1 − alpha) × EMA(t−1)',
    ],
    body: [
      'An exponential moving average smooths a series by giving the newest value the most weight and older values less and less. Unlike a simple moving average, it has no window edge: every past value still counts, just a little less each step.',
      'You set the smoothing with alpha, the weight on the newest value, or with a period N, which converts to alpha = 2 ÷ (N + 1). A period of 3 gives alpha 0.5, and a period of 9 gives alpha 0.2.',
      'Take 10, 12, 11, 15, 14 with N = 3, so alpha is 0.5. The first EMA is the first value, 10. Then 0.5 × 12 + 0.5 × 10 = 11, then 0.5 × 11 + 0.5 × 11 = 11, then 13 and finally 13.5. With alpha 0.2 the same series gives 10, 10.4, 10.52, 11.416 and 11.9328.',
      'This calculator seeds the average with the first data point. Some tools start with a simple average of the first N values instead, so their early numbers can differ, and the gap fades as the series grows. It is arithmetic on your numbers and not advice. For the simple window version, see the moving average calculator.',
    ],
    faq: [
      { q: 'How do you calculate an exponential moving average?', a: 'Start with the first value, then for each new value take alpha times the new value plus (1 − alpha) times the previous EMA. For 10, 12 with alpha 0.5 the second EMA is 0.5 × 12 + 0.5 × 10 = 11.' },
      { q: 'How do I turn a period N into alpha?', a: 'Alpha = 2 ÷ (N + 1). N = 3 gives 0.5, and N = 9 gives 0.2.' },
      { q: 'What is the result in the example?', a: 'For 10, 12, 11, 15, 14 with N = 3 (alpha 0.5) the EMA values are 10, 11, 11, 13 and 13.5. With alpha 0.2 they are 10, 10.4, 10.52, 11.416 and 11.9328.' },
      { q: 'Why do other tools show different early values?', a: 'This calculator seeds with the first data point. Others seed with a simple average of the first N values. The seed matters most at the start and fades with more data.' },
      { q: 'What alpha should I use?', a: 'A higher alpha follows new data quickly but is noisier. A lower alpha is smoother but slower to react. There is no single right value; try a few on your data.' },
    ],
    sources: [{ label: 'NIST Engineering Statistics Handbook: Single Exponential Smoothing', url: 'https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc431.htm' }],
  },
  related: ['moving-average', 'weight-change-rate', 'standard-deviation', 'kurtosis-calculator'],
  examples: [
    // alpha 0.5: 10, 11, 11, 13, 13.5
    { values: { series: [10, 12, 11, 15, 14], mode: 'period', period: 3 }, expect: { latest: 13.5, alphaUsed: 0.5, change: 3.5 }, tolerance: 1e-9 },
    // alpha 0.2: 10, 10.4, 10.52, 11.416, 11.9328
    { values: { series: [10, 12, 11, 15, 14], mode: 'alpha', alpha: 0.2 }, expect: { latest: 11.9328, alphaUsed: 0.2, change: 1.9328 }, tolerance: 1e-9 },
  ],
});
