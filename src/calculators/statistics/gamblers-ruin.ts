import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

/** Chance of reaching N before 0 from i, betting 1 unit per round at win probability p. Stable for r > 1. */
function reach(i: number, N: number, p: number): number {
  if (Math.abs(p - 0.5) < 1e-12) return i / N;
  const r = (1 - p) / p;
  if (r < 1) return (1 - r ** i) / (1 - r ** N);
  const s = 1 / r;
  return (s ** (N - i) * (1 - s ** i)) / (1 - s ** N);
}

function rounds(i: number, N: number, p: number): number {
  if (Math.abs(p - 0.5) < 1e-12) return i * (N - i);
  const d = 1 - 2 * p; // q - p
  return i / d - (N / d) * reach(i, N, p);
}

export default defineCalculator({
  slug: 'gamblers-ruin',
  title: "Gambler's Ruin Calculator",
  category: 'statistics',
  description: "Find the chance of reaching a target bankroll before going broke when you bet 1 unit per round, plus the risk of ruin and the expected number of rounds.",
  keywords: ["gambler's ruin calculator", 'risk of ruin', 'probability of going broke', 'chance of reaching target bankroll', 'random walk absorbing barrier', 'expected rounds until ruin'],
  updated: '2026-12-07',
  inputs: [
    { id: 'start', label: 'Starting bankroll', type: 'number', default: 10, min: 1, max: 999, step: 1, suffix: 'units', info: 'How many 1-unit bets you start with. Must be a whole number below the target.' },
    { id: 'target', label: 'Target bankroll', type: 'number', default: 20, min: 2, max: 1000, step: 1, suffix: 'units', info: 'You stop when you reach this amount (a win) or hit 0 (ruin). Whole number, up to 1,000.' },
    { id: 'p', label: 'Win probability per round', type: 'number', default: 0.49, min: 0.01, max: 0.99, step: 0.01, info: 'Chance of winning each 1-unit bet, between 0 and 1. Use 0.5 for a fair coin; 0.49 is typical of an even-money casino bet.' },
  ],
  outputs: [
    { id: 'win', label: 'Chance of reaching the target', format: 'percent', precision: 1, primary: true, info: 'The probability the bankroll hits the target before it hits 0.' },
    { id: 'ruin', label: 'Chance of ruin', format: 'percent', precision: 1, info: 'The probability the bankroll hits 0 first. It equals 1 minus the chance of reaching the target.' },
    { id: 'rounds', label: 'Expected rounds played', format: 'number', precision: 1, info: 'The long-run average number of bets until the game ends, either way.' },
  ],
  compute: (v) => {
    const i = num(v.start);
    const N = num(v.target);
    const p = num(v.p);
    if (i === null || N === null || p === null) return { win: null };
    if (!Number.isInteger(i) || !Number.isInteger(N)) return { win: null, error: 'Starting and target bankrolls must be whole numbers.' };
    if (i < 1 || N > 1000 || i >= N) return { win: null, error: 'Enter a starting bankroll of at least 1 that is below the target (target up to 1,000).' };
    if (p <= 0 || p >= 1) return { win: null, error: 'Win probability must be above 0 and below 1.' };
    const win = reach(i, N, p);
    const ruin = 1 - win;
    const er = rounds(i, N, p);
    const xs = Array.from({ length: N - 1 }, (_, k) => k + 1);
    const tone = win >= 0.6 ? 'good' : win >= 0.4 ? 'ok' : win >= 0.2 ? 'warn' : 'bad';
    const fair = Math.abs(p - 0.5) < 1e-12;
    return {
      win,
      ruin,
      rounds: er,
      tone,
      badge: `${fmt(ruin * 100, 1)}% ruin`,
      note: fair
        ? 'With a fair bet the chance of reaching the target is simply start ÷ target.'
        : p < 0.5
          ? 'With a win probability below 0.5 every bet loses on average, so a longer walk to a higher target lowers your chances.'
          : 'With a win probability above 0.5 you have an edge, but ruin is still possible early on.',
      chart: {
        type: 'line' as const,
        title: 'Chance of reaching the target by starting bankroll',
        x: xs,
        xLabel: 'Starting bankroll (units)',
        yLabel: 'Chance of reaching target',
        yFormat: { format: 'percent' as const },
        series: [{ name: 'Chance of reaching target', values: xs.map((x) => reach(x, N, p)) }],
        markers: [{ x: i, label: `Start ${i}` }],
      },
      steps: fair
        ? [`Fair game: chance of reaching ${N} = ${i} ÷ ${N} = ${fmt(win * 100, 1)}%`, `Expected rounds = ${i} × (${N} − ${i}) = ${fmt(er, 1)}`]
        : [
            `q = 1 − p = ${fmt(1 - p, 4)}, r = q ÷ p = ${fmt((1 - p) / p, 4)}`,
            `Chance of reaching ${N} = (1 − r^${i}) ÷ (1 − r^${N}) = ${fmt(win * 100, 1)}%`,
            `Expected rounds = ${i} ÷ (q − p) − (${N} ÷ (q − p)) × ${fmt(win, 4)} = ${fmt(er, 1)}`,
          ],
    };
  },
  content: {
    formula: [
      'q = 1 − p, r = q ÷ p',
      'Chance of reaching N from i = (1 − r^i) ÷ (1 − r^N), or i ÷ N when p = 0.5',
      'Expected rounds = i ÷ (q − p) − (N ÷ (q − p)) × chance of reaching N, or i × (N − i) when p = 0.5',
    ],
    body: [
      "Gambler's ruin is a classic probability problem. You start with some number of units, bet 1 unit each round, and stop either when you reach a target or when you have nothing left. Each round you win with probability p and lose with probability 1 − p.",
      'The key result is how strongly a small disadvantage compounds. A bet that wins 49% of the time sounds close to fair, yet over a long walk the house edge pulls the bankroll downward far more often than it lets it climb.',
      'The model assumes identical independent bets of exactly 1 unit and no limit on how long play lasts. Real betting, investing or trading rarely fits that so neatly, so treat the output as an illustration of risk rather than a forecast.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Start with 10 units, aim for 20, and win 49% of rounds. Then q = 0.51 and r = 0.51 ÷ 0.49 = 1.0408. The chance of reaching 20 is (1 − 1.0408^10) ÷ (1 − 1.0408^20) = 40.1%, so the chance of ruin is 59.9%. The game lasts about 98.7 rounds on average. With a fair coin (p = 0.5) the same start and target give exactly 10 ÷ 20 = 50%.'] },
    ],
    faq: [
      { q: "What is gambler's ruin?", a: 'It is the chance that a player who bets a fixed amount each round runs out of money before reaching a target. Starting with 10 units, aiming for 20 and winning 49% of bets, the chance of ruin is 59.9%.' },
      { q: 'How do I calculate the chance of reaching the target?', a: 'With win probability p, set r = (1 − p) ÷ p. The chance of reaching N from i is (1 − r^i) ÷ (1 − r^N). If p = 0.5 it is just i ÷ N. For 10, 20 and 0.49 that gives 40.1%.' },
      { q: 'How many rounds will the game last?', a: 'On average i ÷ (q − p) − (N ÷ (q − p)) × the chance of reaching N, or i × (N − i) for a fair bet. For the 10, 20, 0.49 example that is about 98.7 rounds. Individual games can be much shorter or longer.' },
      { q: 'Does this predict real gambling or trading results?', a: 'No. It assumes identical independent 1-unit bets with a constant win probability. It is useful for seeing how risk behaves, not for forecasting.' },
    ],
    sources: [
      { label: "Gambler's ruin (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Gambler%27s_ruin' },
      { label: "Gambler's ruin (Brilliant)", url: 'https://brilliant.org/wiki/gamblers-ruin/' },
    ],
  },
  related: ['kelly-criterion', 'expected-value', 'coin-flip-streak', 'pot-odds'],
  examples: [
    // r = 0.51/0.49 = 1.0408163; (1 - r^10)/(1 - r^20) = 0.4012995; rounds = 98.7005 (python-checked)
    { values: { start: 10, target: 20, p: 0.49 }, expect: { win: 0.4012995229723709, ruin: 0.5987004770276291, rounds: 98.700477027629 }, tolerance: 1e-9 },
    // fair: 10/20 = 0.5, rounds 10 x 10 = 100
    { values: { start: 10, target: 20, p: 0.5 }, expect: { win: 0.5, ruin: 0.5, rounds: 100 }, tolerance: 1e-9 },
    // p 0.6, i 5, N 10: r = 2/3, P = 0.8836364, rounds = 19.1818 (python-checked)
    { values: { start: 5, target: 10, p: 0.6 }, expect: { win: 0.8836363636363636, rounds: 19.18181818181818 }, tolerance: 1e-9 },
  ],
});
