import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmtN = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 2 : 0 });
const expectedFlips = (k: number, p: number) => (1 - p ** k) / ((1 - p) * p ** k);

export default defineCalculator({
  slug: 'coin-flip-streak',
  title: 'Coin Flip Streak Calculator',
  category: 'statistics',
  description: 'Find how many coin flips it takes on average to get a streak of heads in a row, and the odds that a set number of flips are all heads. Works for biased coins.',
  keywords: ['coin flip streak calculator', 'heads in a row probability', 'how many flips to get 5 heads in a row', 'expected flips for a run', 'coin toss streak odds', 'probability of consecutive heads'],
  updated: '2026-11-29',
  inputs: [
    { id: 'k', label: 'Streak length (heads in a row)', type: 'number', default: 5, min: 1, max: 50, step: 1, info: 'How many heads in a row you are waiting for, from 1 to 50.' },
    { id: 'p', label: 'Chance of heads', type: 'number', default: 50, min: 1, max: 99, step: 0.1, suffix: '%', info: 'Use 50 for a fair coin. Enter a different number for a biased coin or a different yes/no event.' },
  ],
  outputs: [
    { id: 'flips', label: 'Expected flips to get the streak', format: 'number', precision: 2, primary: true, info: 'The long-run average number of flips until the first run of k heads. It is an average waiting time, not a promise.' },
    { id: 'chance', label: 'Chance k flips are all heads', format: 'percent', precision: 4, info: 'p to the power k: the chance that one specific batch of k flips is all heads.' },
    { id: 'odds', label: 'Odds for a batch of k flips', format: 'text', info: 'The same chance written as 1 in N, where N = 1 / p^k.' },
  ],
  compute: (v) => {
    const k = num(v.k);
    const pp = num(v.p);
    if (k === null || pp === null) return { flips: null };
    if (!Number.isInteger(k) || k < 1 || k > 50) return { flips: null, error: 'Enter a whole streak length from 1 to 50.' };
    if (pp < 1 || pp > 99) return { flips: null, error: 'Enter a chance of heads from 1% to 99%.' };
    const p = pp / 100;
    const chance = p ** k;
    const flips = expectedFlips(k, p);
    const maxK = Math.max(10, k);
    const xs = Array.from({ length: maxK }, (_, i) => i + 1);
    return {
      flips,
      chance,
      odds: `1 in ${fmtN(1 / chance)}`,
      chart: {
        type: 'line' as const,
        title: 'Expected flips by streak length',
        x: xs,
        xLabel: 'Streak length',
        yLabel: 'Expected flips',
        yFormat: { format: 'integer' as const },
        series: [{ name: 'Expected flips', values: xs.map((x) => expectedFlips(x, p)) }],
        markers: [{ x: k, label: `${k} in a row` }],
      },
      tone: 'ok',
      badge: `About ${fmtN(flips)} flips`,
      steps: [
        `Chance of heads p = ${pp}% = ${p}.`,
        `Expected flips = (1 - p^k) / ((1 - p) x p^k) = (1 - ${fmtN(chance)}) / ((1 - ${p}) x ${chance.toPrecision(4)}) = ${fmtN(flips)}.`,
        `Chance k flips are all heads = p^k = ${(chance * 100).toPrecision(4)}%, or 1 in ${fmtN(1 / chance)}.`,
      ],
      note: 'This is the average waiting time over many tries. Any single run of flips can reach the streak much sooner or much later.',
    };
  },
  content: {
    formula: [
      'Expected flips to first run of k heads = (1 - p^k) / ((1 - p) x p^k)',
      'Chance k flips are all heads = p^k',
      'Fair coin shortcut: 2^(k+1) - 2',
    ],
    body: [
      'Two different questions get mixed up with streaks. One is how likely a fixed batch of flips is to be all heads. The other is how long you have to keep flipping before a run of heads first shows up. This calculator answers both.',
      'For a fair coin, five flips in a row are all heads with probability 1/32, or 3.125%. But the average wait for the first run of five heads is longer than 32 flips: it is 62, because runs can start over partway through a batch and overlap batches.',
      'The result is an average over many tries, not a guarantee. Coin flips have no memory, so a streak does not make tails more likely next. Enter a chance other than 50% to model a biased coin or any repeated yes/no event.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'Fair coin, 5 in a row: (1 - 1/32) / (0.5 x 1/32) = 62 flips on average. A batch of exactly five flips is all heads 1 time in 32.',
          'Fair coin, 10 in a row: the average wait is 2,046 flips and a batch of ten is all heads 1 time in 1,024. For a fair coin the shortcut 2^(k+1) - 2 gives the same answers: 2^6 - 2 = 62 and 2^11 - 2 = 2,046.',
        ],
      },
    ],
    faq: [
      { q: 'How many flips does it take to get 5 heads in a row?', a: 'On average 62 flips with a fair coin. That is the average over many tries; one attempt can be much shorter or longer.' },
      { q: 'What is the chance of 5 heads in a row in five flips?', a: '1 in 32, or 3.125%, for a fair coin, because (1/2)^5 = 1/32.' },
      { q: 'How many flips for 10 heads in a row?', a: 'About 2,046 flips on average with a fair coin, while a batch of ten flips is all heads 1 time in 1,024.' },
      { q: 'Does a streak of heads make tails more likely?', a: 'No. Each flip is independent, so past flips do not change the next one.' },
    ],
    sources: [
      { label: 'The expected waiting time for a run of k successes with probability p is (1 - p^k) / ((1 - p) p^k), a standard result for runs in Bernoulli trials.' },
    ],
  },
  related: ['binomial-probability', 'probability', 'expected-value', 'hardy-weinberg'],
  examples: [
    // p=0.5, k=5: (1 - 1/32) / (0.5 x 1/32) = (31/32) / (1/64) = 62; p^k = 1/32 = 0.03125
    { values: { k: 5, p: 50 }, expect: { flips: 62, chance: 0.03125, odds: '1 in 32' }, tolerance: 1e-6 },
    // k=10: (1023/1024) / (0.5/1024) = 2046; 1 in 1,024
    { values: { k: 10, p: 50 }, expect: { flips: 2046, odds: '1 in 1,024' }, tolerance: 1e-6 },
    // k=1, p=0.5: (1 - 0.5) / (0.5 x 0.5) = 2
    { values: { k: 1, p: 50 }, expect: { flips: 2, odds: '1 in 2' }, tolerance: 1e-6 },
    { values: { k: 0, p: 50 }, expect: { error: 'Enter a whole streak length from 1 to 50.' } },
  ],
});
