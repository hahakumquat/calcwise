import { defineCalculator, type ComputeResult } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'perfect-streak-odds',
  title: 'Perfect Streak Odds Calculator',
  category: 'everyday',
  description: 'Find the chance of keeping every single day of a streak, from a gym habit to Dry January, given your daily success rate. Spoiler: it drops fast.',
  keywords: ['perfect streak odds', 'chance of a perfect month', 'habit streak probability', 'new year resolution odds', 'probability of never missing a day'],
  inputs: [
    { id: 'p', label: 'Chance you do it on any given day', type: 'number', suffix: '%', default: 95, min: 0, max: 100, step: 0.5, info: 'Be honest. If you skip about one day in twenty, that is 95%.' },
    { id: 'days', label: 'Days in the streak', type: 'number', suffix: 'days', default: 31, min: 1, max: 3650, step: 1, info: 'How many days in a row you want to get through with zero misses, e.g. 31 for a month or 365 for a year.' },
  ],
  outputs: [
    { id: 'perfect', label: 'Chance of a perfect streak', format: 'percent', precision: 1, primary: true, info: 'The daily chance raised to the number of days: every day has to go right.' },
    { id: 'misses', label: 'Expected missed days', format: 'number', precision: 2, suffix: 'days', info: 'Days × (1 − daily chance): the average number of slips over the streak.' },
    { id: 'firstMiss', label: 'Average days until the first miss', format: 'number', precision: 1, suffix: 'days', info: 'Daily chance ÷ (1 − daily chance): how long a run lasts on average before the first slip.' },
    { id: 'halfLife', label: 'Days until a perfect run is a coin flip', format: 'number', precision: 1, suffix: 'days', info: 'The streak length at which the chance of a perfect run falls to 50%: ln 0.5 ÷ ln(daily chance).' },
  ],
  compute: (v) => {
    const pPct = num(v.p);
    const n = num(v.days);
    if (pPct === null || n === null || pPct < 0 || pPct > 100 || n < 1) return { perfect: null };
    const p = pPct / 100;
    const days = Math.round(n);
    const perfect = p ** days;
    const xs = Array.from({ length: Math.min(days, 60) + 1 }, (_, i) => Math.round((i * days) / Math.min(days, 60)));
    const out: ComputeResult = {
      perfect,
      chart: {
        type: 'line',
        title: 'Chance of a perfect streak by length',
        x: xs,
        xLabel: 'Days',
        xFormat: { format: 'number' },
        yFormat: { format: 'percent' },
        series: [{ name: 'Perfect streak', values: xs.map((d) => p ** d) }],
      },
      misses: days * (1 - p),
      steps: [`Perfect streak = ${pPct}% ^ ${days} days = ${(perfect * 100).toFixed(2)}%`, `Expected misses = ${days} × (1 − ${p}) = ${(days * (1 - p)).toFixed(2)}`],
    };
    if (p < 1) {
      out.firstMiss = p / (1 - p);
      if (p > 0) out.halfLife = Math.log(0.5) / Math.log(p);
    }
    out.note =
      p === 1
        ? 'At 100% a perfect streak is certain, which is rarely true of real life.'
        : `At ${pPct}% a day, the odds of ${days} perfect days are ${(perfect * 100).toFixed(1)}%. Missing a day or two is the normal outcome, not a failure.`;
    return out;
  },
  content: {
    formula: ['Perfect streak = p ^ n', 'Expected misses = n × (1 − p)', 'Average days to first miss = p ÷ (1 − p)', 'Days to a 50% perfect run = ln 0.5 ÷ ln p', 'p = daily success chance, n = days in the streak'],
    body: [
      'A perfect streak needs every single day to go right, so the odds multiply. If you succeed 95% of days, a 31-day month has a 0.95^31 = 20.4% chance of being perfect, even though 95% sounds excellent.',
      'This assumes each day is independent and equally likely, which real habits are not: motivation, travel and illness cluster. Treat the result as a reality check, not a forecast.',
      'The useful reading is the expected misses line. At 95% over 31 days you should expect about 1.55 slips, so plan for what happens after the first one instead of hoping for none.',
    ],
    faq: [
      { q: 'Why are the odds of a perfect month so low?', a: 'Because 31 separate chances all have to come up good. At 95% a day, 0.95^31 is about 20%, so roughly four months in five include at least one miss.' },
      { q: 'What daily rate gives a 50% chance of a perfect year?', a: 'About 99.81%. The 365th root of 0.5 is 0.99810, so you could miss only about one day in 527. At 99% a day the chance of a perfect year is just 2.6%.' },
      { q: 'Does missing one day ruin a habit?', a: 'No. The numbers say misses are expected. What matters is the next day, so the miss-expectation line is a better target than a perfect record.' },
    ],
  },
  related: ['coin-flip-streak', 'habit-compounding', 'dry-january'],
  examples: [
    // 0.95^31 = 0.2039; misses 31 × 0.05 = 1.55; first miss 0.95 / 0.05 = 19; ln 0.5 / ln 0.95 = 13.51
    { values: { p: 95, days: 31 }, expect: { perfect: 0.20391, misses: 1.55, firstMiss: 19, halfLife: 13.5134 }, tolerance: 1e-3 },
    // 0.99^365 = 0.02552
    { values: { p: 99, days: 365 }, expect: { perfect: 0.02552 }, tolerance: 1e-4 },
  ],
});
