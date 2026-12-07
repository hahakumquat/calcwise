import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const ids = ['r1', 'r2', 'r3', 'r4', 'r5'];
const defaults = [20, -10, 15, 5, -25];

export default defineCalculator({
  slug: 'average-vs-geometric-return',
  title: 'Average vs Geometric Return Calculator',
  category: 'finance',
  description: 'Enter five yearly returns to see why a positive average can still lose money. Compare the arithmetic average with the true annualised (geometric) return.',
  keywords: ['average vs geometric return', 'arithmetic vs geometric mean return', 'geometric mean return calculator', 'volatility drag calculator', 'average return vs actual return', 'why average return is higher than actual'],
  updated: '2026-11-30',
  popular: false,
  inputs: [
    ...ids.map((id, i) => ({ id, label: `Year ${i + 1} return`, type: 'number' as const, suffix: '%', default: defaults[i], min: -99.99, max: 1000, step: 1, info: `The percentage your investment gained or lost in year ${i + 1}. Use a negative number for a loss. It must be above -100.` })),
    { id: 'start', label: 'Starting amount', type: 'number', prefix: '$', default: 10000, min: 0, step: 100, info: 'What you had at the start of year 1.' },
  ],
  outputs: [
    { id: 'geo', label: 'Annualised (geometric) return', format: 'percent', precision: 4, primary: true, info: '(product of (1 + each return))^(1/5) − 1. The steady yearly rate that gives the same ending balance.' },
    { id: 'avg', label: 'Arithmetic average', format: 'percent', precision: 2, info: 'The five returns added up and divided by 5.' },
    { id: 'gap', label: 'Gap (average minus geometric)', format: 'number', precision: 4, suffix: 'points', info: 'How many percentage points the simple average overstates the true yearly return.' },
    { id: 'end', label: 'Actual ending balance', format: 'currency', precision: 2, info: 'Starting amount × the product of (1 + each return).' },
    { id: 'implied', label: 'Balance the average wrongly implies', format: 'currency', precision: 2, info: 'Starting amount × (1 + average)^5. It is what you would have if the average were a steady yearly return.' },
  ],
  compute: (v) => {
    const rs = ids.map((id) => num(v[id]));
    const start = num(v.start);
    if (rs.some((r) => r === null) || start === null) return { geo: null };
    const r = (rs as number[]).map((x) => x / 100);
    if (rs.some((x) => (x as number) <= -100)) return { geo: null, error: 'Each return must be above -100%. A loss of 100% or more wipes out the balance.' };
    if (start < 0) return { geo: null, error: 'Enter a starting amount of 0 or more.' };
    const n = r.length;
    const avg = r.reduce((a, b) => a + b, 0) / n;
    const factor = r.reduce((a, b) => a * (1 + b), 1);
    const geo = Math.pow(factor, 1 / n) - 1;
    const end = start * factor;
    const implied = start * Math.pow(1 + avg, n);
    const gap = (avg - geo) * 100;

    const actual = [start];
    const wrong = [start];
    r.forEach((x, i) => {
      actual.push(actual[i] * (1 + x));
      wrong.push(start * Math.pow(1 + avg, i + 1));
    });
    const round = (a: number[]) => a.map((x) => +x.toFixed(2));

    const tone = geo >= 0.05 ? 'good' : geo >= 0 ? 'ok' : geo >= -0.05 ? 'warn' : 'bad';
    const badge = avg > 0 && geo < 0 ? 'Positive average, but you lost money' : geo >= 0 ? 'Growing, but less than the average says' : 'Shrinking';

    return {
      geo,
      avg,
      gap,
      end,
      implied,
      tone,
      badge,
      chart: {
        type: 'line',
        title: 'Actual balance vs what the average implies',
        x: [0, 1, 2, 3, 4, 5],
        xLabel: 'Year',
        yFormat: { format: 'currency' },
        series: [
          { name: 'Actual balance', values: round(actual) },
          { name: 'Implied by the average', values: round(wrong) },
        ],
      },
      steps: [
        `Arithmetic average = (${rs.map((x) => fmt(x as number)).join(' + ')}) ÷ ${n} = ${fmt(avg * 100, 4)}%`,
        `Growth factor = ${r.map((x) => fmt(1 + x, 4)).join(' × ')} = ${fmt(factor, 6)}`,
        `Geometric return = ${fmt(factor, 6)}^(1/${n}) − 1 = ${fmt(geo * 100, 4)}%`,
        `Actual ending balance = ${fmt(start)} × ${fmt(factor, 6)} = ${fmt(end)}`,
        `Balance the average implies = ${fmt(start)} × (1 + ${fmt(avg, 4)})^${n} = ${fmt(implied)}`,
      ],
      note: `Your average return is ${fmt(avg * 100)}% a year, but your money actually grew at ${fmt(geo * 100, 2)}% a year, so ${fmt(start)} became ${fmt(end)}, not ${fmt(implied)}. Past returns do not predict future returns.`,
    };
  },
  content: {
    formula: [
      'Arithmetic average = (r1 + r2 + r3 + r4 + r5) ÷ 5',
      'Growth factor = (1 + r1) × (1 + r2) × (1 + r3) × (1 + r4) × (1 + r5)',
      'Geometric (annualised) return = growth factor^(1/5) − 1',
      'Ending balance = starting amount × growth factor',
    ],
    body: [
      'A simple average adds the yearly returns and divides by the number of years. It treats each year as if it were separate. Your money is not: each year\'s gain or loss is applied to the balance left by the year before, so returns multiply rather than add.',
      'That is why a +20% year followed by a -20% year does not leave you even. $100 becomes $120, then $96. The average is 0%, but you lost 4%. The more your returns swing around, the wider the gap between the average and the true annualised (geometric) return. This gap is often called volatility drag.',
      'With returns of 20%, -10%, 15%, 5% and -25%, the average is 1.00% a year, yet $10,000 ends at $9,780.75, a geometric return of about -0.44% a year. If the average were a steady rate, you would expect $10,510.10.',
      'Use the geometric return to describe what your money actually did. Use the average only to describe a typical single year. Past returns do not predict future returns, so treat this as a way to read history, not a forecast.',
    ],
    faq: [
      { q: 'Why can my average return be positive while my balance is down?', a: 'Because losses hurt more than equal gains help. With 20%, -10%, 15%, 5% and -25% the average is +1.00%, but the growth factor is 0.978075, so $10,000 ends at $9,780.75.' },
      { q: 'Which is the real return, average or geometric?', a: 'The geometric return is the steady yearly rate that gives your actual ending balance. In the example it is about -0.44% a year. The average is +1.00%, which overstates it by about 1.44 points.' },
      { q: 'What is volatility drag?', a: 'It is the gap between the arithmetic average and the geometric return. It grows when returns swing widely. With returns of 30%, -20%, 10%, 25% and -15%, the average is 6.00% and the geometric return is about 3.98%.' },
      { q: 'Can I enter a return of -100% or worse?', a: 'No. A loss of 100% leaves nothing to grow, and the geometric return is undefined. Each return must be above -100%.' },
      { q: 'Does a past return predict the next one?', a: 'No. Past returns do not predict future returns. This calculator describes what already happened to a balance.' },
    ],
    sources: [
      { label: 'Investor.gov (SEC): compound interest and investing basics', url: 'https://www.investor.gov/introduction-investing' },
    ],
  },
  related: ['cagr-calculator', 'geometric-harmonic-mean', 'loss-recovery', 'investment', 'year-in-review-return'],
  examples: [
    // avg = 1/5 = 0.01; factor = 1.2*0.9*1.15*1.05*0.75 = 0.978075; geo = 0.978075^0.2 - 1 = -0.004424; end = 9780.75; implied = 10000*1.01^5 = 10510.10
    { values: { r1: 20, r2: -10, r3: 15, r4: 5, r5: -25, start: 10000 }, expect: { avg: 0.01, geo: -0.004424, gap: 1.4424, end: 9780.75, implied: 10510.10 }, tolerance: 0.001 },
    // avg = 30/5 = 0.06; factor = 1.3*0.8*1.1*1.25*0.85 = 1.2155; geo = 1.2155^0.2 - 1 = 0.039803; implied = 10000*1.06^5 = 13382.26
    { values: { r1: 30, r2: -20, r3: 10, r4: 25, r5: -15, start: 10000 }, expect: { avg: 0.06, geo: 0.039803, end: 12155, implied: 13382.26 }, tolerance: 0.001 },
  ],
});
