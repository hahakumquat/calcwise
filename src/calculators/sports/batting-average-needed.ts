import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const EPS = 1e-9;
const avg = (x: number) => x.toFixed(3).replace(/^0/, '');

export default defineCalculator({
  slug: 'batting-average-needed',
  title: 'Batting Average Needed Calculator',
  seoTitle: 'Batting Average Needed: Hits to Reach a Target',
  metaDescription: 'How many hits do you need to raise your batting average to .300 or any target? Enter hits, at-bats and at-bats left, and see if the goal is reachable.',
  category: 'sports',
  description: 'Work out how many hits you need in your remaining at-bats to reach a target batting average, and whether the goal is still reachable.',
  keywords: ['batting average needed', 'hits needed for batting average', 'how many hits to raise batting average', 'batting average goal calculator', 'softball batting average calculator'],
  updated: '2026-11-29',
  inputs: [
    { id: 'h', label: 'Hits so far', type: 'number', default: 120, min: 0, step: 1, info: 'Your total hits this season.' },
    { id: 'ab', label: 'At-bats so far', type: 'number', default: 400, min: 1, step: 1, info: 'Official at-bats. Walks, hit by pitch and sacrifice flies are not at-bats.' },
    { id: 'target', label: 'Target average', type: 'number', default: 0.32, min: 0, max: 0.999, step: 0.001, info: 'The average you want, as a decimal: .300 is 0.300.' },
    { id: 'n', label: 'At-bats remaining', type: 'number', default: 50, min: 1, step: 1, info: 'How many more at-bats you expect this season.' },
  ],
  outputs: [
    { id: 'need', label: 'Hits needed in the remaining at-bats', format: 'integer', primary: true, info: 'The smallest number of hits that lifts your average to the target after the remaining at-bats.' },
    { id: 'required', label: 'Average needed in those at-bats', format: 'number', precision: 3, info: 'Hits needed divided by remaining at-bats. Above 1.000 means it cannot be done.' },
    { id: 'current', label: 'Current average', format: 'number', precision: 3, info: 'Hits divided by at-bats today.' },
    { id: 'ceiling', label: 'Best case average', format: 'number', precision: 3, info: 'Your average if every remaining at-bat is a hit: (H + n) ÷ (AB + n).' },
    { id: 'streak', label: 'Straight hits needed (no outs)', format: 'integer', info: 'Consecutive hits, with no outs, to reach the target right now.' },
  ],
  compute: (v) => {
    const h = num(v.h);
    const ab = num(v.ab);
    const t = num(v.target);
    const n = num(v.n);
    if (h === null || ab === null || t === null || n === null) return { need: null };
    if (!Number.isInteger(h) || !Number.isInteger(ab) || !Number.isInteger(n) || h < 0 || ab < 1 || n < 1) return { need: null, error: 'Enter whole numbers: hits 0 or more, at-bats and remaining at-bats 1 or more.' };
    if (h > ab) return { need: null, error: 'Hits cannot be more than at-bats.' };
    if (t <= 0 || t >= 1) return { need: null, error: 'Enter a target between 0 and 1, such as 0.300. A target of 1.000 needs every at-bat to be a hit.' };
    const cur = h / ab;
    const ceiling = (h + n) / (ab + n);
    const need = Math.max(0, Math.ceil(t * (ab + n) - h - EPS));
    const required = need / n;
    const streak = Math.max(0, Math.ceil((t * ab - h) / (1 - t) - EPS));
    const reachable = need <= n;
    const slack = cur >= t ? Math.floor(h / t - ab + EPS) : 0;
    const cats = ['Current', 'Target', 'Best case'];
    return {
      need,
      required,
      current: cur,
      ceiling,
      streak,
      tone: reachable ? (need === 0 ? 'good' : required <= 0.4 ? 'ok' : 'warn') : 'bad',
      badge: reachable ? (need === 0 ? 'Already on target' : `${need} hit${need === 1 ? '' : 's'} in ${n}`) : 'Out of reach this season',
      chart: {
        type: 'bar' as const,
        title: 'Batting average: now, target and best case',
        categories: cats,
        series: [{ name: 'Average', values: [cur, t, ceiling] }],
        format: { format: 'number' as const, precision: 3 },
        highlight: 1,
      },
      steps: [
        `Current average = ${h} ÷ ${ab} = ${avg(cur)}`,
        `Hits needed = ${avg(t)} × (${ab} + ${n}) − ${h} = ${(t * (ab + n) - h).toFixed(3)}, rounded up to ${need}`,
        `Best case = (${h} + ${n}) ÷ (${ab} + ${n}) = ${avg(ceiling)}`,
        `Straight hits = (${avg(t)} × ${ab} − ${h}) ÷ (1 − ${avg(t)}) = ${((t * ab - h) / (1 - t)).toFixed(2)}, rounded up to ${streak}`,
      ],
      note: reachable
        ? need === 0
          ? `You are already at or above ${avg(t)}. You could make ${slack} out${slack === 1 ? '' : 's'} in a row before dropping below it.`
          : `You need ${need} hit${need === 1 ? '' : 's'} in ${n} at-bats, a ${avg(required)} average over that stretch.`
        : `Unreachable: even with a hit in every remaining at-bat you would finish at ${avg(ceiling)}, below ${avg(t)}.`,
    };
  },
  content: {
    formula: [
      'Hits needed = ceil(target × (AB + n) − H)',
      'Average needed in n at-bats = hits needed ÷ n',
      'Best case = (H + n) ÷ (AB + n)',
      'Straight hits with no outs = ceil((target × AB − H) ÷ (1 − target))',
    ],
    body: [
      'A batting average is hits divided by at-bats, so raising it means getting enough hits in the at-bats you have left. Fix a target and the number of at-bats remaining and the answer is arithmetic: you need target × (AB + n) hits in total, minus the hits you already have, rounded up because there are no half hits.',
      'The best case shows whether the goal is reachable at all. If every remaining at-bat is a hit you finish at (H + n) ÷ (AB + n). A target above that is out of reach this season.',
      'The straight-hits figure answers the quick question: how many hits in a row, with no outs, would lift the average to the target right now. Only at-bats count here, so walks and sacrifice flies do not change the numbers. Works for baseball and softball.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A player has 120 hits in 400 at-bats (.300) and wants .320 with 50 at-bats left. .320 × 450 = 144, so 24 hits in 50, a .480 average over that stretch. The best case is 170 ÷ 450 = .378. To get there right now, (128 − 120) ÷ 0.68 = 11.76, so 12 straight hits: 132 ÷ 412 = .3204, while 11 gives 131 ÷ 411 = .3187.'],
      },
    ],
    faq: [
      { q: 'How many hits to go from .300 to .320?', a: 'With 120 hits in 400 at-bats and 50 more at-bats, you need 24 hits, a .480 average over those 50.' },
      { q: 'How many straight hits would do it?', a: 'In that example, 12 consecutive hits with no outs. 12 hits give 132 ÷ 412 = .3204, and 11 give .3187, which falls short.' },
      { q: 'What is the best average I can finish with?', a: 'If every remaining at-bat is a hit, (120 + 50) ÷ (400 + 50) = .378.' },
      { q: 'What if the target is out of reach?', a: 'When the target is above the best case, the calculator says it is unreachable and shows the best average you can still finish with.' },
    ],
    sources: [],
  },
  related: ['baseball-stats', 'bowling-average', 'darts-average'],
  examples: [
    // .320 x 450 = 144 - 120 = 24; 24/50 = .48; ceiling 170/450 = .37778; streak 8/0.68 = 11.76 -> 12
    { values: { h: 120, ab: 400, target: 0.32, n: 50 }, expect: { need: 24, required: 0.48, ceiling: 0.3778, streak: 12, current: 0.3 }, tolerance: 0.001 },
    // .250 x 500 = 125 - 90 = 35; streak 10/0.75 = 13.33 -> 14 (104/414 = .2512; 13 gives 103/413 = .2494)
    { values: { h: 90, ab: 400, target: 0.25, n: 100 }, expect: { need: 35, streak: 14 }, tolerance: 0.001 },
    // Unreachable: .450 x 450 = 202.5 - 120 = 82.5 -> 83 > 50 at-bats; streak 60/0.55 = 109.09 -> 110
    { values: { h: 120, ab: 400, target: 0.45, n: 50 }, expect: { need: 83, streak: 110 }, tolerance: 0.001 },
  ],
});
