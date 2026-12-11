import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_DISCS = 64;
const SECONDS_PER_YEAR = 365.25 * 86400;
const f = (n: number) => n.toLocaleString('en-US');
const fb = (n: bigint) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function duration(sec: number): string {
  if (sec < 60) return `${+sec.toFixed(2)} seconds`;
  if (sec < 3600) return `${+(sec / 60).toFixed(2)} minutes`;
  if (sec < 86400) return `${+(sec / 3600).toFixed(2)} hours`;
  if (sec < SECONDS_PER_YEAR) return `${+(sec / 86400).toFixed(2)} days`;
  return `${f(Math.round(sec / SECONDS_PER_YEAR))} years`;
}

export default defineCalculator({
  slug: 'tower-of-hanoi-moves',
  title: 'Tower of Hanoi Moves Calculator',
  category: 'math',
  description: 'Find the minimum moves to solve the Tower of Hanoi with n discs, plus how long it takes at your speed: minutes for 10 discs, billions of years for 64.',
  keywords: ['tower of hanoi minimum moves', 'tower of hanoi calculator', 'hanoi 2^n - 1', 'tower of hanoi 64 discs', 'tower of hanoi time to solve'],
  updated: '2026-12-11',
  inputs: [
    { id: 'n', label: 'Number of discs', type: 'number', default: 10, min: 1, max: MAX_DISCS, step: 1, info: 'A whole number from 1 to 64. The legend of the temple uses 64.' },
    { id: 'sec', label: 'Seconds per move', type: 'number', suffix: 's', default: 1, min: 0, step: 0.1, info: 'How long each move takes. The legend assumes one second.' },
  ],
  outputs: [
    { id: 'moves', label: 'Minimum moves', format: 'text', primary: true, info: '2 to the power n, minus 1. This is exact, even for 64 discs.' },
    { id: 'seconds', label: 'Total time in seconds', format: 'number', precision: 0, info: 'Moves × seconds per move.' },
    { id: 'time', label: 'Total time', format: 'text', info: 'The same time in the largest sensible unit. Years use 365.25 days.' },
    { id: 'years', label: 'Total time in years', format: 'number', precision: 2, suffix: 'years', info: 'Total seconds ÷ (365.25 × 86,400).' },
  ],
  compute: (v) => {
    const n0 = num(v.n), s = num(v.sec);
    if (n0 === null || s === null) return { moves: null };
    if (!Number.isInteger(n0) || n0 < 1 || n0 > MAX_DISCS) return { moves: null, error: `Enter a whole number of discs from 1 to ${MAX_DISCS}.` };
    if (s < 0) return { moves: null, error: 'Seconds per move cannot be negative.' };
    const n = BigInt(n0);
    const moves = (1n << n) - 1n;
    const seconds = Number(moves) * s;
    const years = seconds / SECONDS_PER_YEAR;
    const t = duration(seconds);
    // Moves at each disc count up to n (capped at 30 points so the chart stays readable).
    const stride = Math.max(1, Math.ceil(n0 / 30));
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 1; k <= n0; k += stride) { xs.push(k); ys.push(Math.pow(2, k) - 1); }
    return {
      moves: fb(moves),
      seconds,
      time: t,
      years,
      tone: seconds <= 3600 ? 'good' : seconds < SECONDS_PER_YEAR ? 'ok' : 'warn',
      badge: `${fb(moves)} moves`,
      note: `${n0} disc${n0 === 1 ? '' : 's'} need at least ${fb(moves)} move${moves === 1n ? '' : 's'}. At ${f(s)} second${s === 1 ? '' : 's'} per move that is ${t}.`,
      chart: {
        type: 'bar',
        title: 'Minimum moves by number of discs',
        categories: xs.map(String),
        series: [{ name: 'Moves', values: ys }],
        format: { format: 'integer' },
      },
      steps: [
        `Moves = 2^${n0} − 1 = ${fb(moves)}`,
        `Time = ${fb(moves)} × ${f(s)} s = ${seconds >= 1e15 ? seconds.toExponential(3) : f(Math.round(seconds * 100) / 100)} s`,
        `That is ${t}.`,
      ],
    };
  },
  content: {
    formula: ['Minimum moves = 2ⁿ − 1', 'Time = moves × seconds per move', 'Years = seconds ÷ (365.25 × 86,400)'],
    body: [
      'The Tower of Hanoi has three pegs and n discs of different sizes stacked on one peg, largest at the bottom. You move one disc at a time and never place a larger disc on a smaller one. The fewest moves needed to shift the whole stack to another peg is 2ⁿ − 1.',
      'The count doubles, plus one, with every extra disc, because to move n discs you first move n − 1 discs out of the way, move the largest, then move the n − 1 discs back on top. So the minimum M(n) = 2 × M(n − 1) + 1, starting from M(1) = 1.',
      'That doubling is why the 64-disc legend of the temple never ends: it needs 18,446,744,073,709,551,615 moves, about 584.5 billion years at one move per second. The move count here is exact. Years use 365.25 days. Everything runs in your browser.',
    ],
    sections: [],
    faq: [
      { q: 'How many moves does a 10-disc Tower of Hanoi need?', a: '2^10 − 1 = 1,023 moves. At one second a move that is 1,023 seconds, about 17.05 minutes.' },
      { q: 'How many moves for 64 discs?', a: '18,446,744,073,709,551,615 moves. At one second per move that is about 584,542,046,091 years.' },
      { q: 'Why is the formula 2^n − 1?', a: 'Moving n discs takes twice the moves for n − 1 discs, plus one move for the largest disc. That recurrence M(n) = 2M(n − 1) + 1 solves to 2^n − 1.' },
      { q: 'Is 2^n − 1 really the minimum?', a: 'Yes. The largest disc can only move when all the others are stacked on a different peg, which forces the recursive pattern, and it is a standard result in discrete mathematics.' },
    ],
    sources: [{ label: 'Wikipedia: Tower of Hanoi', url: 'https://en.wikipedia.org/wiki/Tower_of_Hanoi' }],
  },
  related: ['exponent', 'factorial-calculator', 'catalan-number', 'fibonacci', 'collatz-steps'],
  examples: [
    // 2^10 - 1 = 1023 moves; 1023 s = 17.05 min
    { values: { n: 10, sec: 1 }, expect: { moves: '1,023', seconds: 1023, time: '17.05 minutes' }, tolerance: 1e-6 },
    // 2^3 - 1 = 7 moves; 7 * 2 = 14 s
    { values: { n: 3, sec: 2 }, expect: { moves: '7', seconds: 14, time: '14 seconds' }, tolerance: 1e-6 },
    // 2^64 - 1 = 18,446,744,073,709,551,615; /31,557,600 s per year = 584,542,046,090.63 years, rounds to ...091
    { values: { n: 64, sec: 1 }, expect: { moves: '18,446,744,073,709,551,615', time: '584,542,046,091 years' }, tolerance: 1e-6 },
  ],
});
