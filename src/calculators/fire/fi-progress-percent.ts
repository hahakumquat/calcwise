import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';
import { FIRE_UPDATED, SOURCES } from '../../lib/helpers/fire';

export default defineCalculator({
  slug: 'fi-progress-percent',
  title: 'FI Progress Calculator: Percent Funded',
  seoTitle: 'FI Progress: How Close Am I to FI?',
  metaDescription: 'See what percent of your FI number you have funded, how many years of expenses your portfolio covers, and the gap left to close.',
  category: 'fire',
  description: 'Check how far along you are: percent of your FI number funded, years of expenses covered, income at your withdrawal rate and the gap left.',
  keywords: ['FI progress', 'how close am I to FI', 'percent funded', 'progress to financial independence', 'years of expenses covered', 'FIRE progress check'],
  updated: FIRE_UPDATED,
  inputs: [
    { id: 'portfolio', label: 'Invested portfolio', type: 'number', prefix: '$', default: 250000, min: 0, step: 1000, info: 'Everything invested for the long term. Leave out your home equity and emergency fund.' },
    { id: 'expenses', label: 'Annual expenses', type: 'number', prefix: '$', default: 40000, min: 0, step: 1000, info: 'What you expect to spend per year once you no longer work, in today\'s dollars.' },
    { id: 'swr', label: 'Withdrawal rate', type: 'number', suffix: '%', default: 4, min: 0.5, max: 15, step: 0.05, info: 'The share of your portfolio you plan to draw each year. 4% is the classic rule; a lower rate means a bigger FI number.' },
  ],
  outputs: [
    { id: 'percent', label: 'Percent funded', format: 'percent', precision: 1, primary: true, info: 'Your portfolio divided by your FI number.' },
    { id: 'fiNumber', label: 'FI number', format: 'currency', precision: 0, info: 'Annual expenses divided by the withdrawal rate.' },
    { id: 'yearsCovered', label: 'Years of expenses covered', precision: 2, suffix: 'years', info: 'Portfolio divided by annual expenses: how long it would last if you stopped investing and drew it down with no growth.' },
    { id: 'incomeYear', label: 'Income at your rate, per year', format: 'currency', precision: 0, info: 'Portfolio times the withdrawal rate.' },
    { id: 'incomeMonth', label: 'Income at your rate, per month', format: 'currency', precision: 2, info: 'The yearly figure divided by 12.' },
    { id: 'gap', label: 'Gap to FI', format: 'currency', precision: 0, info: 'FI number minus portfolio. Zero once you are there.' },
    { id: 'fiLow', label: 'FI number at a rate 0.5 points lower', format: 'currency', precision: 0, info: 'Annual expenses divided by your withdrawal rate minus 0.5 percentage points (never below 0.5%).' },
    { id: 'pctLow', label: 'Percent funded at the lower rate', format: 'percent', precision: 1, info: 'Your portfolio divided by the lower-rate FI number.' },
    { id: 'fiHigh', label: 'FI number at a rate 0.5 points higher', format: 'currency', precision: 0, info: 'Annual expenses divided by your withdrawal rate plus 0.5 percentage points.' },
    { id: 'pctHigh', label: 'Percent funded at the higher rate', format: 'percent', precision: 1, info: 'Your portfolio divided by the higher-rate FI number.' },
    { id: 'm25', label: 'Portfolio at 25% funded', format: 'currency', precision: 0, info: 'A quarter of your FI number.' },
    { id: 'm50', label: 'Portfolio at 50% funded', format: 'currency', precision: 0, info: 'Half of your FI number.' },
    { id: 'm75', label: 'Portfolio at 75% funded', format: 'currency', precision: 0, info: 'Three quarters of your FI number.' },
  ],
  compute: (v) => {
    const p = num(v.portfolio) ?? 0;
    const e = num(v.expenses);
    const w = num(v.swr);
    if (e === null || w === null) return { percent: null };
    if (e <= 0) return { percent: null, error: 'Enter annual expenses above 0.' };
    if (w <= 0) return { percent: null, error: 'Enter a withdrawal rate above 0%.' };
    if (p < 0) return { percent: null };
    const rate = w / 100;
    const fi = e / rate;
    const frac = p / fi;
    const gap = Math.max(0, fi - p);
    const pctText = `${+(frac * 100).toFixed(1)}%`;
    const lowRate = Math.max(0.5, w - 0.5) / 100;
    const highRate = (w + 0.5) / 100;
    const fiLow = e / lowRate;
    const fiHigh = e / highRate;
    const marks = [0.25, 0.5, 0.75].map((m) => fi * m);
    return {
      percent: frac,
      fiNumber: fi,
      yearsCovered: p / e,
      incomeYear: p * rate,
      incomeMonth: (p * rate) / 12,
      gap,
      fiLow,
      pctLow: p / fiLow,
      fiHigh,
      pctHigh: p / fiHigh,
      m25: marks[0],
      m50: marks[1],
      m75: marks[2],
      tone: frac >= 1 ? 'good' : frac >= 0.5 ? 'ok' : frac >= 0.25 ? 'warn' : 'bad',
      badge: frac >= 1 ? 'Fully funded' : `${pctText} of the way to FI`,
      chart: {
        type: 'bar' as const,
        title: 'Portfolio against the FI milestones',
        categories: ['You today', '25%', '50%', '75%', 'FI number'],
        format: { format: 'currency' as const, precision: 0 },
        highlight: 0,
        series: [{ name: 'Dollars', values: [p, ...marks, fi] }],
      },
      steps: [
        `FI number = ${money(e, 0)} ÷ ${w}% = ${money(fi, 0)}`,
        `Percent funded = ${money(p, 0)} ÷ ${money(fi, 0)} = ${pctText}`,
        `Years of expenses covered = ${money(p, 0)} ÷ ${money(e, 0)} = ${+(p / e).toFixed(2)}`,
        `Income at ${w}% = ${money(p, 0)} × ${w}% = ${money(p * rate, 0)} a year, or ${money((p * rate) / 12)} a month`,
      ],
      note: 'This is a snapshot of where you stand today, not a forecast. The withdrawal rate is a rule of thumb, not a guarantee, and expenses are in today\'s dollars.',
    };
  },
  content: {
    formula: [
      'FI number = annual expenses ÷ withdrawal rate',
      'Percent funded = portfolio ÷ FI number × 100',
      'Years of expenses covered = portfolio ÷ annual expenses',
      'Income at your rate = portfolio × withdrawal rate',
    ],
    body: [
      'A New Year net-worth check-in usually ends with one question: how close am I? This page answers it with a single percent. Your FI number is your yearly expenses divided by your withdrawal rate, and your percent funded is your portfolio as a share of it.',
      'It also shows the same progress in two other ways. Years of expenses covered is your portfolio divided by a year of spending, which feels more concrete than a percent. Income at your rate is what the portfolio could pay you each year and each month if you started drawing today.',
      'The 25%, 50% and 75% marks give you dollar targets to aim at. Progress is rarely a straight line, so smaller checkpoints are easier to celebrate than one distant number.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['With $250,000 invested, $40,000 of annual expenses and a 4% withdrawal rate, the FI number is $40,000 ÷ 0.04 = $1,000,000. You are 25.0% funded, your portfolio covers 6.25 years of expenses, and at 4% it would pay $10,000 a year, which is $833.33 a month. The gap is $750,000, and the 50% mark is $500,000.'],
      },
    ],
    faq: [
      { q: 'What does percent funded mean?', a: 'It is your portfolio divided by your FI number. With $250,000 against a $1,000,000 FI number, you are 25.0% funded.' },
      { q: 'How is the FI number worked out?', a: 'Annual expenses divided by the withdrawal rate. At $40,000 of expenses and 4%, it is $1,000,000.' },
      { q: 'What are years of expenses covered?', a: 'Your portfolio divided by a year of expenses. $250,000 against $40,000 a year is 6.25 years. It ignores growth, so it is a rough sense of runway, not a retirement length.' },
      { q: 'How much income would my portfolio pay?', a: 'The portfolio times the withdrawal rate. $250,000 at 4% is $10,000 a year, or $833.33 a month.' },
      { q: 'What if I am past 100%?', a: 'The badge says you are fully funded and the gap shows zero. The percent still climbs above 100%, which is extra margin.' },
      { q: 'Why does a 0.5 point change move the target so much?', a: 'The FI number is expenses divided by the rate, so small rate changes have a large effect. At $40,000 of expenses, 3.5% gives $1,142,857 (21.9% funded for $250,000), 4.0% gives $1,000,000 (25.0%) and 4.5% gives $888,889 (28.1%). Half a point moves the target by about 12 to 14 percent. The rate is your own choice, not advice; if you enter a rate at or below 1%, the lower comparison is held at 0.5%.' },
      { q: 'Should I use a different withdrawal rate?', a: 'Try it. A lower rate such as 3.5% raises the FI number and lowers your percent funded. The 4% figure is a rule of thumb from past US data, not a guarantee.' },
    ],
    sources: [SOURCES.bengen, SOURCES.trinity, SOURCES.mmm],
  },
  related: ['safe-withdrawal-rate', 'fire-number', 'withdrawal-guardrails', 'net-worth-milestones', 'years-to-fi', 'fi-crossover-point'],
  examples: [
    // FI = 40000/0.04 = 1,000,000; 250000/1e6 = 0.25; 250000/40000 = 6.25; 250000*0.04 = 10000; /12 = 833.3333; gap 750000; 50% = 500000.
    { values: { portfolio: 250000, expenses: 40000, swr: 4 }, expect: { percent: 0.25, fiNumber: 1000000, yearsCovered: 6.25, incomeYear: 10000, incomeMonth: 833.3333, gap: 750000, m25: 250000, m50: 500000, m75: 750000 }, tolerance: 0.0001 },
    // 40000/0.035 = 1,142,857.14 -> 250000/that = 0.21875; 40000/0.045 = 888,888.89 -> 0.28125
    { values: { portfolio: 250000, expenses: 40000, swr: 4 }, expect: { fiLow: 1142857.1429, pctLow: 0.21875, fiHigh: 888888.8889, pctHigh: 0.28125 }, tolerance: 0.0001 },
    // swr 1: lower rate floors at 0.5% -> 40000/0.005 = 8,000,000; higher 1.5% -> 2,666,666.67
    { values: { portfolio: 250000, expenses: 40000, swr: 1 }, expect: { fiLow: 8000000, fiHigh: 2666666.6667 }, tolerance: 0.0001 },
    // FI = 30000/0.03 = 1,000,000; 1.2M is 120%; gap clamps to 0; 1.2M/30000 = 40 years; 1.2M*0.03 = 36000.
    { values: { portfolio: 1200000, expenses: 30000, swr: 3 }, expect: { percent: 1.2, fiNumber: 1000000, yearsCovered: 40, incomeYear: 36000, gap: 0 }, tolerance: 0.0001 },
  ],
});
