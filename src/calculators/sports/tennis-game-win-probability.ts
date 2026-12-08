import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

function gameWin(p: number): number {
  const q = 1 - p;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return Math.pow(p, 4) * (1 + 4 * q + 10 * q * q) + (20 * Math.pow(p, 5) * Math.pow(q, 3)) / (1 - 2 * p * q);
}

export default defineCalculator({
  slug: 'tennis-game-win-probability',
  title: 'Tennis Game Win Probability from Point Odds',
  category: 'sports',
  description: 'Turn your chance of winning a single point into your chance of winning a whole tennis game, with deuce handled exactly. Runs in your browser.',
  keywords: ['tennis game win probability', 'probability of winning a tennis game', 'tennis point to game probability', 'tennis serve win percentage', 'tennis deuce probability'],
  updated: '2026-12-08',
  inputs: [
    { id: 'p', label: 'Chance of winning each point', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 1, info: 'The probability you win any one point in this game, for example on your own serve. It is assumed the same for every point.' },
  ],
  outputs: [
    { id: 'game', label: 'Chance of winning the game', format: 'number', precision: 2, suffix: '%', primary: true, info: 'Exact probability of reaching four points with a two-point margin.' },
    { id: 'deuce', label: 'Chance of winning from deuce', format: 'number', precision: 2, suffix: '%', info: 'p² ÷ (p² + q²), where q is 1 − p.' },
    { id: 'reachDeuce', label: 'Chance the game reaches deuce', format: 'number', precision: 2, suffix: '%', info: '20 p³ q³: the game is level at 3-3.' },
  ],
  compute: (x) => {
    const pp = num(x.p);
    if (pp === null) return { game: null };
    if (pp < 0 || pp > 100) return { game: null, error: 'Enter a point probability between 0 and 100 percent.' };
    const p = pp / 100;
    const q = 1 - p;
    const game = gameWin(p) * 100;
    const deuce = p === 0 && q === 1 ? 0 : (p * p) / (p * p + q * q) * 100;
    const reach = 20 * Math.pow(p, 3) * Math.pow(q, 3) * 100;
    const cats: string[] = [];
    const vals: number[] = [];
    for (let v = 40; v <= 60; v += 5) {
      cats.push(`${v}%`);
      vals.push(gameWin(v / 100) * 100);
    }
    return {
      game,
      deuce,
      reachDeuce: reach,
      tone: game >= 50 ? 'good' : 'ok',
      badge: `${game.toFixed(1)}% to win the game`,
      chart: {
        type: 'bar',
        title: 'Game win % by point win %',
        categories: cats,
        series: [{ name: 'game win %', values: vals }],
        format: { format: 'number', precision: 1, suffix: '%' },
      },
      steps: [
        `p = ${p}, q = ${q.toFixed(4)}`,
        `Game = p⁴(1 + 4q + 10q²) + 20p⁵q³ ÷ (1 − 2pq) = ${game.toFixed(2)}%`,
      ],
      note: 'Assumes every point is independent with the same win chance, which real matches only approximate. Serving and returning usually differ.',
    };
  },
  content: {
    formula: [
      'P(game) = p⁴ (1 + 4q + 10q²) + 20 p⁵ q³ ÷ (1 − 2pq)',
      'Chance of winning from deuce = p² ÷ (p² + q²)',
      'p = chance of winning a point, q = 1 − p',
    ],
    body: [
      'Tennis rewards the better player more than the raw point score suggests. A game goes to the first player to four points who leads by two, so small edges per point compound into a much bigger edge per game.',
      'The first term counts wins in four, five or six rounds without reaching deuce (4-0, 4-1, 4-2). The second term handles games that reach 3-3, which has probability 20 p³ q³, and then the winner of an endless deuce sequence, which is p² ÷ (p² + q²).',
      'The model treats every point as an identical, independent event. In practice the server usually has an advantage and points are not truly independent, so use the result as an estimate rather than a forecast.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With p = 0.6 and q = 0.4, p⁴ = 0.1296 and 1 + 4q + 10q² = 4.2, so the first term is 0.54432. The deuce term is 20 × 0.07776 × 0.064 ÷ 0.52 = 0.19141. The total is 0.7357, so a 60 percent point winner wins about 73.6 percent of games. With p = 0.5 the answer is exactly 50 percent.',
        ],
      },
    ],
    faq: [
      { q: 'What is the chance of winning a tennis game if I win 60 percent of points?', a: 'About 73.57 percent, using the exact formula that includes deuce.' },
      { q: 'Why does a small point edge give a bigger game edge?', a: 'A game needs four points and a two-point lead, so the better player has several chances to pull ahead and the randomness averages out.' },
      { q: 'How is deuce handled?', a: 'From deuce, the first player to win two points in a row wins. If the point win chance is p, the chance of winning from deuce is p² ÷ (p² + q²).' },
      { q: 'Does it work for a tiebreak or a set?', a: 'No. This covers a single standard game. Tiebreaks and sets follow different scoring rules.' },
      { q: 'Are points really independent?', a: 'Not exactly. Momentum, serve and tactics matter, so treat the result as a model, not a prediction.' },
    ],
    sources: [
      { label: 'Standard probability model of a tennis game as a sequence of independent points, as used in sports statistics texts (Newton and Keller, 2005, Probability of winning at tennis)' },
    ],
  },
  related: ['elo-rating'],
  examples: [
    // p=0.6: 0.54432 + 20*0.07776*0.064/0.52 = 0.54432 + 0.191409 = 0.735729
    { values: { p: 60 }, expect: { game: 73.5729, deuce: 69.2308, reachDeuce: 27.648 }, tolerance: 0.001 },
    // symmetric: 50% gives 50%
    { values: { p: 50 }, expect: { game: 50, deuce: 50 }, tolerance: 1e-9 },
  ],
});
