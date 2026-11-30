import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const EPS = 1e-9;
const pct = (x: number) => (x * 100).toFixed(1) + '%';

export default defineCalculator({
  slug: 'wins-needed-for-win-pct',
  title: 'Wins Needed for Win Percentage',
  seoTitle: 'Wins Needed to Reach a Target Win Percentage',
  metaDescription: 'How many of your remaining games must you win to reach a target win percentage? Enter wins, losses and games left to see wins needed and losses allowed.',
  category: 'sports',
  description: 'Find how many of your remaining games you must win to finish at a target win percentage, how many losses you can afford, and whether it is still possible.',
  keywords: ['wins needed win percentage', 'how many wins to reach 60 percent', 'win percentage calculator', 'playoff win percentage needed', 'games to win calculator'],
  updated: '2026-11-30',
  inputs: [
    { id: 'wins', label: 'Wins so far', type: 'number', default: 30, min: 0, step: 1, info: 'Your current wins.' },
    { id: 'losses', label: 'Losses so far', type: 'number', default: 20, min: 0, step: 1, info: 'Your current losses. Count a tie as half a win and half a loss, or leave ties out.' },
    { id: 'left', label: 'Games remaining', type: 'number', default: 32, min: 1, step: 1, info: 'Games left in the season.' },
    { id: 'target', label: 'Target win percentage', type: 'number', default: 60, min: 0, max: 100, step: 0.5, suffix: '%', info: 'The final win percentage you want, such as 60 for 60%.' },
  ],
  outputs: [
    { id: 'need', label: 'Wins needed in the remaining games', format: 'integer', primary: true, info: 'The fewest wins in your remaining games that reach the target.' },
    { id: 'lossesAllowed', label: 'Losses you can afford', format: 'integer', info: 'Remaining games minus wins needed. Blank if the target is out of reach.' },
    { id: 'shareLeft', label: 'Share of remaining games to win', format: 'percent', precision: 1, info: 'Wins needed divided by games remaining.' },
    { id: 'current', label: 'Current win percentage', format: 'percent', precision: 1, info: 'Wins divided by games played.' },
    { id: 'best', label: 'Best possible finish', format: 'percent', precision: 1, info: 'Your win percentage if you win every remaining game.' },
  ],
  compute: (v) => {
    const w = num(v.wins);
    const l = num(v.losses);
    const r = num(v.left);
    const t = num(v.target);
    if (w === null || l === null || r === null || t === null) return { need: null };
    if (![w, l, r].every(Number.isInteger) || w < 0 || l < 0 || r < 1) return { need: null, error: 'Enter whole numbers: wins and losses 0 or more, games remaining 1 or more.' };
    if (t < 0 || t > 100) return { need: null, error: 'Enter a target between 0 and 100.' };
    const total = w + l + r;
    const neededTotal = Math.ceil((t / 100) * total - EPS);
    const need = Math.max(0, neededTotal - w);
    const reachable = need <= r;
    const best = (w + r) / total;
    const played = w + l;
    const current = played > 0 ? w / played : 0;
    const share = need / r;
    return {
      need,
      lossesAllowed: reachable ? r - need : null,
      shareLeft: share,
      current,
      best,
      tone: reachable ? (need === 0 ? 'good' : share <= 0.6 ? 'ok' : 'warn') : 'bad',
      badge: reachable ? (need === 0 ? 'Already on target' : `Win ${need} of ${r}`) : 'Out of reach',
      chart: {
        type: 'bar' as const,
        title: 'Win percentage: now, target and best possible',
        categories: ['Now', 'Target', 'Best possible'],
        series: [{ name: 'Win %', values: [current, t / 100, best] }],
        format: { format: 'percent' as const, precision: 1 },
        highlight: 1,
      },
      steps: [
        `Season total = ${w} + ${l} + ${r} = ${total} games`,
        `Wins needed in total = ceil(${t}% × ${total}) = ${neededTotal}`,
        `Wins needed from here = ${neededTotal} − ${w} = ${need}`,
        `Best possible = (${w} + ${r}) ÷ ${total} = ${pct(best)}`,
      ],
      note: reachable
        ? need === 0
          ? `You already have enough wins: even losing every remaining game keeps you at ${t}% or better.`
          : `Win ${need} of your last ${r} games (${pct(share)}) and you can lose ${r - need}.`
        : `Out of reach: winning all ${r} remaining games gives ${pct(best)}, below ${t}%.`,
    };
  },
  content: {
    formula: [
      'Total games = wins + losses + games remaining',
      'Wins needed in total = ceil(target ÷ 100 × total games)',
      'Wins needed from here = max(0, wins needed in total − wins)',
      'Losses allowed = games remaining − wins needed from here',
    ],
    body: [
      'Win percentage is wins divided by games played. To finish at a target, work out the season total, multiply by the target and round up, because you cannot win a fraction of a game. Subtract the wins you have and what is left is the number of wins you need from here.',
      'If that number is larger than the games remaining, the target is out of reach, and the best possible finish shows what winning every game would give. Ties are not modelled: count a tie as half a win and half a loss, or leave ties out.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['A team is 30-20 with 32 games left and wants 60%. The season has 82 games and 0.60 × 82 = 49.2, so it needs 50 wins in total. 50 ÷ 82 = 60.98%, while 49 ÷ 82 = 59.76% falls short. That is 20 more wins from 32 games (62.5%), so 12 losses are allowed.'],
      },
    ],
    faq: [
      { q: 'How many wins to finish at 60% from 30-20 with 32 left?', a: '20 of the 32 remaining games, which allows 12 losses. That gives 50 wins in 82 games, 60.98%.' },
      { q: 'What if the target is too high?', a: 'From 20-30 with 10 left, 55% needs 33 wins in 60 games, so 13 more wins from 10 games: impossible. The best finish is 30 ÷ 60 = 50.0%.' },
      { q: 'How is 50% handled from 20-30 with 10 left?', a: 'It needs 30 wins in 60 games, so all 10 remaining games must be won and no losses are allowed.' },
      { q: 'How do I count ties?', a: 'Count a tie as half a win and half a loss, or leave ties out of the numbers.' },
    ],
    sources: [],
  },
  related: ['batting-average-needed', 'league-points-pace', 'pythagorean-win-expectation'],
  examples: [
    // total 82; 0.6 x 82 = 49.2 -> 50; need 20; 20/32 = .625; losses allowed 12; best 62/82 = .7561; current 30/50 = .6
    { values: { wins: 30, losses: 20, left: 32, target: 60 }, expect: { need: 20, lossesAllowed: 12, shareLeft: 0.625, current: 0.6, best: 0.7561 }, tolerance: 0.001 },
    // total 60; 0.5 x 60 = 30; need 10 of 10; losses allowed 0
    { values: { wins: 20, losses: 30, left: 10, target: 50 }, expect: { need: 10, lossesAllowed: 0 }, tolerance: 0.001 },
    // 0.55 x 60 = 33 -> need 13 > 10, unreachable; best 30/60 = .5
    { values: { wins: 20, losses: 30, left: 10, target: 55 }, expect: { need: 13, best: 0.5 }, tolerance: 0.001 },
  ],
});
