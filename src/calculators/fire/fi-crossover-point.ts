import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';
import { FIRE_UPDATED, SOURCES } from '../../lib/helpers/fire';

/** First whole year n (year-end contributions) where the balance reaches `target`, or null within `cap` years. */
function yearsTo(p: number, c: number, r: number, target: number, cap = 100): number | null {
  let b = p;
  if (b >= target) return 0;
  for (let n = 1; n <= cap; n++) {
    b = b * (1 + r) + c;
    if (b >= target - 1e-9) return n;
  }
  return null;
}

export default defineCalculator({
  slug: 'fi-crossover-point',
  title: 'FI Crossover Point Calculator',
  seoTitle: 'FI Crossover Point: When Returns Cover Bills',
  metaDescription: 'Find the year your investment returns cover your yearly expenses, the FIRE crossover point, and compare it with the 4% withdrawal rule target.',
  category: 'fire',
  description: 'Find the year your portfolio earns enough each year to pay your expenses, and compare it with the withdrawal-rate target.',
  keywords: ['crossover point', 'FI crossover point', 'your money or your life crossover', 'when does investment income cover expenses', 'FIRE crossover calculator'],
  updated: FIRE_UPDATED,
  inputs: [
    { id: 'portfolio', label: 'Invested today', type: 'number', prefix: '$', default: 400000, min: 0, step: 1000, info: 'Everything invested for the long term. Leave out your home equity and emergency fund.' },
    { id: 'contribution', label: 'Added each year', type: 'number', prefix: '$', default: 20000, min: 0, step: 1000, info: 'What you invest per year, assumed to arrive at the end of each year, in today\'s dollars.' },
    { id: 'expenses', label: 'Annual expenses', type: 'number', prefix: '$', default: 30000, min: 0, step: 1000, info: 'What you spend per year, in today\'s dollars. The crossover is when returns alone pay this.' },
    { id: 'rate', label: 'Real return', type: 'number', suffix: '% / yr', default: 5, min: 0, step: 0.1, info: 'Yearly return after inflation. Because it is a real return, every figure stays in today\'s dollars.' },
    { id: 'swr', label: 'Compare with withdrawal rate', type: 'number', suffix: '%', default: 4, min: 0.5, max: 15, step: 0.05, info: 'Your FIRE number under the withdrawal-rate rule is expenses divided by this rate. 4% is the classic figure.' },
  ],
  outputs: [
    { id: 'years', label: 'Years to the crossover point', format: 'integer', suffix: 'years', primary: true, info: 'The first whole year whose end-of-year balance is at least the crossover target.' },
    { id: 'target', label: 'Crossover target', format: 'currency', precision: 0, info: 'Expenses divided by the real return. At this balance, a year of returns equals a year of expenses.' },
    { id: 'swrTarget', label: 'Withdrawal-rate target', format: 'currency', precision: 0, info: 'Expenses divided by the withdrawal rate you entered.' },
    { id: 'swrYears', label: 'Years to the withdrawal-rate target', format: 'integer', suffix: 'years', info: 'The first whole year whose balance reaches the withdrawal-rate target.' },
    { id: 'balance', label: 'Balance at the crossover year', format: 'currency', precision: 0, info: 'Portfolio value at the end of the crossover year.' },
  ],
  compute: (v) => {
    const p = num(v.portfolio) ?? 0;
    const c = num(v.contribution) ?? 0;
    const e = num(v.expenses);
    const rPct = num(v.rate);
    const w = num(v.swr);
    if (e === null || rPct === null || w === null) return { years: null };
    if (e <= 0) return { years: null, error: 'Enter annual expenses above 0.' };
    if (rPct <= 0) return { years: null, error: 'Enter a real return above 0%. The crossover target is expenses divided by the return.' };
    if (w <= 0) return { years: null, error: 'Enter a withdrawal rate above 0%.' };
    if (p < 0 || c < 0) return { years: null };
    const r = rPct / 100;
    const target = e / r;
    const swrTarget = e / (w / 100);
    const years = yearsTo(p, c, r, target);
    const swrYears = yearsTo(p, c, r, swrTarget);
    const bal = (n: number) => p * (1 + r) ** n + (c ? (c * ((1 + r) ** n - 1)) / r : 0);
    const span = Math.min(60, Math.max(years ?? 0, swrYears ?? 0, 5) + 3);
    const x = Array.from({ length: span + 1 }, (_, i) => i);
    const steps = [
      `Crossover target = ${money(e, 0)} ÷ ${rPct}% = ${money(target, 0)}`,
      `Balance after n years = P × (1 + r)^n + C × ((1 + r)^n − 1) ÷ r, with r = ${rPct}%`,
    ];
    if (years !== null && years > 0) steps.push(`After ${years} year${years === 1 ? '' : 's'} the balance is ${money(bal(years), 0)}, at or above ${money(target, 0)}`);
    const gap = swrYears !== null && years !== null ? swrYears - years : null;
    return {
      years,
      target,
      swrTarget,
      swrYears,
      balance: years === null ? null : bal(years),
      tone: years === null ? 'bad' : years === 0 ? 'good' : years <= 10 ? 'good' : years <= 20 ? 'ok' : 'warn',
      badge: years === null ? 'Not reached in 100 years' : years === 0 ? 'Already at the crossover point' : `Crossover in ${years} year${years === 1 ? '' : 's'}`,
      chart: {
        type: 'line' as const,
        title: 'Portfolio against the two targets',
        x,
        xLabel: 'Years from now',
        yFormat: CURRENCY,
        series: [
          { name: 'Portfolio', values: x.map(bal) },
          { name: 'Crossover target', values: x.map(() => target) },
          { name: `${w}% rule target`, values: x.map(() => swrTarget) },
        ],
        markers: years !== null && years > 0 && years <= span ? [{ x: years, label: `Crossover, year ${years}` }] : [],
      },
      steps,
      note:
        'The crossover target assumes you never draw down the principal, so it is more conservative than the withdrawal-rate rule when the real return is above the withdrawal rate. It is a planning heuristic, not a guarantee.' +
        (gap !== null && gap > 0 ? ` The ${w}% rule target arrives ${gap} year${gap === 1 ? '' : 's'} later.` : gap !== null && gap < 0 ? ` The ${w}% rule target arrives ${-gap} year${gap === -1 ? '' : 's'} earlier.` : ''),
    };
  },
  content: {
    formula: [
      'Crossover target = annual expenses ÷ real return',
      'Balance after n years = P × (1 + r)^n + C × ((1 + r)^n − 1) ÷ r',
      'Years = the first whole n where the balance is at least the target',
    ],
    body: [
      'The crossover point comes from Your Money or Your Life: the moment your investments earn more each year than you spend. From then on returns alone pay the bills, and your principal does not have to shrink.',
      'It differs from the usual FIRE number. A FIRE number divides expenses by a withdrawal rate such as 4%, and plans to spend some principal over about 30 years. The crossover target divides expenses by the real return, so it only spends growth. At a 5% real return that is expenses times 20, against times 25 at 4%, which makes the crossover target the smaller number here. If the real return is below the withdrawal rate it becomes the larger one.',
      'This tool counts whole years, adds your contribution at the end of each year, and works in today\'s dollars through a real return. Treat it as a planning heuristic: returns vary from year to year.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Start with $400,000, add $20,000 a year, spend $30,000 and earn a 5% real return. The target is $30,000 ÷ 0.05 = $600,000. Year-end balances are $440,000, $482,000, $526,100, $572,405 and $621,025, so you cross in year 5. The 4% rule target of $750,000 is reached in year 8.'],
      },
    ],
    faq: [
      { q: 'What is the crossover point?', a: 'The point where yearly investment returns equal yearly expenses. With a 5% real return and $30,000 of expenses it is a $600,000 portfolio.' },
      { q: 'How is it different from the 4% rule?', a: 'The 4% rule divides expenses by 4% and allows some principal to be spent. The crossover divides by the real return and spends only growth. With $30,000 of expenses the 4% target is $750,000, against $600,000 at a 5% real return.' },
      { q: 'How long does the default example take?', a: 'Five years. Balances run $440,000, $482,000, $526,100, $572,405 and $621,025, and the $600,000 target is passed in year 5. The $750,000 4% target is reached in year 8.' },
      { q: 'Why use a real return?', a: 'It removes inflation, so your expenses and targets stay in today\'s dollars. Enter your expected return minus inflation.' },
    ],
    sources: [SOURCES.mmm, SOURCES.bengen],
  },
  related: ['fire-number', 'years-to-fi', 'safe-withdrawal-rate'],
  examples: [
    // target 30000/0.05 = 600000; year 5 balance 621,025; 4% target 750000, year 8 (year 7 = 725,680 < 750000).
    { values: { portfolio: 400000, contribution: 20000, expenses: 30000, rate: 5, swr: 4 }, expect: { years: 5, target: 600000, swrTarget: 750000, swrYears: 8, balance: 621025.0 }, tolerance: 0.001 },
    // Already past: 700000 >= 600000; 4% target 750000: year 1 = 735000 (short), year 2 = 771750.
    { values: { portfolio: 700000, contribution: 0, expenses: 30000, rate: 5, swr: 4 }, expect: { years: 0, swrYears: 2 }, tolerance: 0.001 },
  ],
});
