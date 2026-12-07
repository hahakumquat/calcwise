import { defineCalculator } from '../../lib/types';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'forecast-error-metrics',
  title: 'Forecast Error Calculator: MAE, RMSE, MAPE',
  category: 'statistics',
  description: 'Compare actual values with your forecast to get MAE, RMSE and MAPE, plus the error for every period, with the formulas and steps shown.',
  keywords: ['rmse calculator', 'mape calculator', 'mae calculator', 'forecast error calculator', 'mean absolute percentage error', 'root mean square error', 'forecast accuracy'],
  updated: '2026-12-02',
  inputs: [
    { id: 'actual', label: 'Actual values', type: 'list', default: '100, 110, 120, 130', placeholder: 'Numbers separated by commas, spaces or new lines', help: 'Same number of values as the forecast list.', info: 'What really happened, one value per period, in the same order as the forecast.' },
    { id: 'forecast', label: 'Forecast values', type: 'list', default: '98, 113, 118, 135', placeholder: 'Numbers separated by commas, spaces or new lines', help: 'Same number of values as the actual list.', info: 'What you predicted for each period, in the same order as the actual values.' },
  ],
  outputs: [
    { id: 'mae', label: 'MAE (mean absolute error)', format: 'number', precision: 4, primary: true, info: 'The average size of the miss, in the same units as your data: the mean of |actual − forecast|.' },
    { id: 'rmse', label: 'RMSE (root mean square error)', format: 'number', precision: 4, info: 'Square the errors, average them, then take the square root. Big misses count for more than in MAE, so RMSE is never smaller than MAE.' },
    { id: 'mape', label: 'MAPE (mean absolute percentage error)', format: 'percent', precision: 3, info: 'The average of |error| ÷ |actual|, shown as a percentage. It cannot be worked out if any actual value is 0.' },
    { id: 'bias', label: 'Mean error (bias)', format: 'number', precision: 4, info: 'The average of actual − forecast. Positive means you forecast too low on average, negative means too high.' },
    { id: 'n', label: 'Periods', format: 'integer', info: 'How many actual and forecast pairs were used.' },
  ],
  compute: (v) => {
    const a = nums(v.actual);
    const f = nums(v.forecast);
    if (!a.length || !f.length) return { mae: null };
    if (a.length !== f.length) return { mae: null, error: `The lists must be the same length: you entered ${a.length} actual and ${f.length} forecast values.` };
    const n = a.length;
    const e = a.map((x, i) => x - f[i]);
    const mae = e.reduce((s, x) => s + Math.abs(x), 0) / n;
    const rmse = Math.sqrt(e.reduce((s, x) => s + x * x, 0) / n);
    const bias = e.reduce((s, x) => s + x, 0) / n;
    const hasZero = a.some((x) => x === 0);
    const mape = hasZero ? null : e.reduce((s, x, i) => s + Math.abs(x) / Math.abs(a[i]), 0) / n;
    const r = (x: number) => +x.toFixed(6);
    return {
      mae, rmse, bias, n, mape,
      tone: 'ok',
      badge: `MAE ${fmt(r(mae), 6)}`,
      note: hasZero ? 'MAPE is not shown because at least one actual value is 0 (it would divide by zero). MAE and RMSE are still valid.' : 'MAE and RMSE use the units of your data; MAPE is a percentage, so it compares series of different sizes.',
      chart: {
        type: 'bar',
        title: 'Error in each period (actual − forecast)',
        categories: a.map((_, i) => `#${i + 1}`),
        series: [{ name: 'Error', values: e.map(r) }],
        format: { format: 'number' },
      },
      steps: [
        `Errors (actual − forecast): ${e.map((x) => fmt(r(x))).join(', ')}`,
        `MAE = ${fmt(r(e.reduce((s, x) => s + Math.abs(x), 0)))} ÷ ${n} = ${fmt(r(mae))}`,
        `RMSE = √(${fmt(r(e.reduce((s, x) => s + x * x, 0)))} ÷ ${n}) = ${fmt(r(rmse))}`,
        hasZero ? 'MAPE: not defined, an actual value is 0' : `MAPE = mean of |error| ÷ |actual| × 100 = ${fmt(r((mape as number) * 100), 6)}%`,
      ],
    };
  },
  content: {
    formula: ['Error e = actual − forecast', 'MAE = (1/n) × Σ|e|', 'RMSE = √((1/n) × Σe²)', 'MAPE = (1/n) × Σ(|e| ÷ |actual|) × 100%'],
    body: [
      'Forecast error metrics score how close a forecast came to what actually happened. MAE, RMSE and MAPE are the three most common, and each answers a slightly different question.',
      'MAE is the plain average miss in your data\'s own units. RMSE squares each error first, so a few large misses push it up more than many small ones. MAPE expresses the miss as a percentage of the actual value, which makes it easy to compare a forecast of small numbers with one of large numbers.',
      'MAPE has a known weakness: it is undefined when an actual value is 0, and it blows up when actuals are close to 0. This calculator leaves MAPE out when any actual is 0 and still gives you MAE and RMSE.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Actual 100, 110, 120, 130 against forecast 98, 113, 118, 135 gives errors 2, −3, 2 and −5. MAE = (2 + 3 + 2 + 5) ÷ 4 = 3. RMSE = √((4 + 9 + 4 + 25) ÷ 4) = √10.5 ≈ 3.240. MAPE = (2/100 + 3/110 + 2/120 + 5/130) ÷ 4 ≈ 2.560%.',
        ],
      },
    ],
    faq: [
      { q: 'What are the MAE, RMSE and MAPE for actual 100, 110, 120, 130 and forecast 98, 113, 118, 135?', a: 'MAE is 3, RMSE is about 3.240 and MAPE is about 2.560%. The errors are 2, −3, 2 and −5.' },
      { q: 'Why is RMSE bigger than MAE?', a: 'RMSE squares the errors before averaging, so larger misses weigh more. RMSE is always at least as large as MAE, and equal only when every error has the same size.' },
      { q: 'Why can I not get a MAPE?', a: 'MAPE divides each error by the actual value, so it cannot be calculated if any actual is 0. MAE and RMSE are still shown.' },
      { q: 'Which metric should I use?', a: 'Use MAE for an easy-to-read average miss, RMSE if large misses are especially costly, and MAPE to compare accuracy across series of different scales.' },
      { q: 'Do the two lists need to be the same length?', a: 'Yes. Each forecast value is paired with the actual value in the same position, so the lists must have the same number of entries.' },
    ],
    sources: [
      { label: 'Mean absolute percentage error (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Mean_absolute_percentage_error' },
      { label: 'Root mean square deviation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Root-mean-square_deviation' },
      { label: 'Hyndman & Koehler (2006), Another look at measures of forecast accuracy, International Journal of Forecasting' },
    ],
  },
  related: ['mean-absolute-deviation', 'standard-deviation', 'coefficient-of-variation', 'diagnostic-test-metrics'],
  examples: [
    // errors 2,-3,2,-5: MAE 12/4=3; RMSE sqrt(42/4)=3.24037; MAPE (.02+.027273+.016667+.038462)/4 = 2.560023%; bias -4/4 = -1
    { values: { actual: [100, 110, 120, 130], forecast: [98, 113, 118, 135] }, expect: { mae: 3, rmse: 3.24037035, mape: 0.0256002331, bias: -1, n: 4 }, tolerance: 1e-6 },
    // errors -2,2,-3: MAE 7/3; RMSE sqrt(17/3); MAPE (.2+.1+.1)/3 = 13.3333%
    { values: { actual: [10, 20, 30], forecast: [12, 18, 33] }, expect: { mae: 2.3333333, rmse: 2.38047614, mape: 0.1333333333, bias: -1 }, tolerance: 1e-6 },
    // perfect forecast
    { values: { actual: [50, 60], forecast: [50, 60] }, expect: { mae: 0, rmse: 0, mape: 0, bias: 0 }, tolerance: 1e-9 },
  ],
});
