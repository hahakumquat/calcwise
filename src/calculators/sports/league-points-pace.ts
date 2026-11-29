import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const isCount = (x: number | null): x is number => x !== null && x >= 0 && Number.isInteger(x);

export default defineCalculator({
  slug: 'league-points-pace',
  title: 'League Points, Goal Difference and Season Pace',
  seoTitle: 'League Points, Goal Difference and Pace',
  metaDescription: 'Turn wins, draws, losses and goals into league points, goal difference and points per game, then project your season total and the pace needed for a target.',
  updated: '2026-11-29',
  category: 'sports',
  description: 'Enter your record and goals to get points, goal difference, points per game, a full-season projection and the points per game needed to reach a target.',
  keywords: ['league points calculator', 'goal difference calculator', 'points per game', 'season points projection', 'football league table calculator', 'soccer points pace'],
  inputs: [
    { id: 'wins', label: 'Wins', type: 'number', default: 12, min: 0, step: 1, info: 'Games won so far this season.' },
    { id: 'draws', label: 'Draws', type: 'number', default: 5, min: 0, step: 1, info: 'Games drawn so far.' },
    { id: 'losses', label: 'Losses', type: 'number', default: 3, min: 0, step: 1, info: 'Games lost so far.' },
    { id: 'gf', label: 'Goals for', type: 'number', default: 38, min: 0, step: 1, info: 'Goals your team has scored in all games so far.' },
    { id: 'ga', label: 'Goals against', type: 'number', default: 19, min: 0, step: 1, info: 'Goals your team has conceded so far.' },
    { id: 'season', label: 'Games in the season', type: 'number', default: 38, min: 1, step: 1, info: 'Total league games each team plays, such as 38 for a 20-team double round robin.' },
    { id: 'target', label: 'Target points (optional)', type: 'number', optional: true, default: 80, min: 0, step: 1, info: 'The points total you are aiming for, such as a qualification or safety mark you have chosen. Leave blank to skip.' },
    { id: 'winPts', label: 'Points per win', type: 'number', default: 3, min: 0, step: 1, info: 'Most football leagues award 3. Change it if your league differs.' },
    { id: 'drawPts', label: 'Points per draw', type: 'number', default: 1, min: 0, step: 1, info: 'Most football leagues award 1. Change it if your league differs.' },
  ],
  outputs: [
    { id: 'points', label: 'Points', primary: true, format: 'integer', info: 'Wins x points per win + draws x points per draw.' },
    { id: 'gd', label: 'Goal difference', format: 'number', precision: 0, info: 'Goals for minus goals against.' },
    { id: 'played', label: 'Games played', format: 'integer', info: 'Wins + draws + losses.' },
    { id: 'ppg', label: 'Points per game', precision: 2, info: 'Points divided by games played.' },
    { id: 'projected', label: 'Projected season total', precision: 1, suffix: 'points', info: 'Points per game x games in the season, if the current pace holds.' },
    { id: 'needed', label: 'Points per game needed', precision: 2, info: '(Target - points) divided by games left. Shown when a target is entered.' },
  ],
  compute: (v) => {
    const w = num(v.wins);
    const d = num(v.draws);
    const l = num(v.losses);
    const gf = num(v.gf);
    const ga = num(v.ga);
    const season = num(v.season);
    const target = num(v.target);
    const wp = num(v.winPts);
    const dp = num(v.drawPts);
    if (w === null || d === null || l === null || gf === null || ga === null || season === null || wp === null || dp === null) return { points: null };
    if (!isCount(w) || !isCount(d) || !isCount(l) || !isCount(gf) || !isCount(ga) || !Number.isInteger(season) || season < 1 || wp < 0 || dp < 0) return { points: null, error: 'Enter whole numbers of games and goals (0 or more) and a season of at least 1 game.' };
    const played = w + d + l;
    if (played > season) return { points: null, error: 'Games played cannot be more than the games in the season.' };
    const points = w * wp + d * dp;
    const gd = gf - ga;
    const left = season - played;
    const ppg = played > 0 ? points / played : null;
    const projected = ppg === null ? null : ppg * season;
    let needed: number | null = null;
    let tone: 'good' | 'ok' | 'warn' | 'bad' | undefined;
    let badge = `${gd >= 0 ? '+' : ''}${gd} goal difference`;
    if (target !== null && target >= 0) {
      if (points >= target) {
        needed = 0;
        tone = 'good';
        badge = 'Target reached';
      } else if (left > 0) {
        needed = (target - points) / left;
        const maxPpg = Math.max(wp, 0);
        if (needed > maxPpg) {
          tone = 'bad';
          badge = 'Out of reach';
        } else if (ppg !== null && needed > ppg) {
          tone = 'warn';
          badge = `Need ${needed.toFixed(2)} a game`;
        } else {
          tone = 'good';
          badge = `Need ${needed.toFixed(2)} a game`;
        }
      } else {
        tone = 'bad';
        badge = 'Season over, target missed';
      }
    }
    return {
      points,
      gd,
      played,
      ppg,
      projected,
      needed,
      ...(tone ? { tone } : {}),
      badge,
      note: ppg === null ? 'Play at least one game to get a pace and projection.' : `At ${ppg.toFixed(2)} points a game over ${season} games, the pace gives about ${projected!.toFixed(1)} points. Goal difference is the usual first tie-breaker, but check your league's rules.`,
      chart: {
        type: 'bar',
        title: 'Results so far',
        categories: ['Wins', 'Draws', 'Losses', 'Games left'],
        series: [{ name: 'Games', values: [w, d, l, left] }],
        format: { format: 'integer' },
      },
      steps: [
        `Points = ${w} x ${wp} + ${d} x ${dp} = ${points}`,
        `Goal difference = ${gf} - ${ga} = ${gd}`,
        ppg === null ? 'No games played yet.' : `Points per game = ${points} / ${played} = ${ppg.toFixed(2)}; projected = ${ppg.toFixed(2)} x ${season} = ${projected!.toFixed(1)}`,
        needed === null ? 'Enter a target to see the pace needed.' : `Needed = (${target} - ${points}) / ${left} games left = ${needed.toFixed(2)} a game`,
      ],
    };
  },
  content: {
    formula: ['Points = wins x points per win + draws x points per draw', 'Goal difference = goals for - goals against', 'Points per game = points / games played', 'Projected total = points per game x games in the season', 'Needed pace = (target - points) / games left'],
    body: [
      'A league table comes down to three numbers: points, goal difference and the games still to play. Most football leagues give 3 points for a win and 1 for a draw, and the points-per-win and points-per-draw boxes let you change that.',
      'Points per game is the fairest way to compare teams that have played different numbers of games, and multiplying it by the length of the season gives a simple projection. It assumes the rest of the season looks like the start, which it rarely does, so use it as a pace check.',
      'The needed pace turns a target into a single number: the points per game you must collect from the remaining fixtures. If it is above 3, the target is out of reach. Targets are yours to set; this calculator does not know any league\'s cut-off lines.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A team has 12 wins, 5 draws and 3 losses from 20 games, with 38 goals for and 19 against. Points are 12 x 3 + 5 x 1 = 41 and goal difference is +19. Points per game are 41 / 20 = 2.05, so a 38-game season projects to 77.9 points.',
          'To reach 80 points it needs 39 more from 18 games, which is 2.17 a game, a little above its current pace.',
        ],
      },
    ],
    faq: [
      { q: 'How are league points calculated?', a: 'Wins x points per win plus draws x points per draw. With the usual 3 and 1, 12 wins and 5 draws is 36 + 5 = 41 points.' },
      { q: 'How do I project the season total?', a: 'Divide points by games played and multiply by the games in the season. 41 points from 20 games is 2.05 a game, or 77.9 over 38.' },
      { q: 'What points per game do I need for a target?', a: 'Subtract your points from the target and divide by games left. From 41 points with 18 left, 80 points needs 39 / 18 = 2.17 a game.' },
      { q: 'Does it work for leagues with different scoring?', a: 'Yes. Change the points per win and per draw. Tie-break rules vary by league and are not applied here.' },
    ],
  },
  related: ['pythagorean-win-expectation', 'elo-rating', 'per-minute-stats', 'shooting-efficiency'],
  examples: [
    // points 12*3 + 5*1 = 41; GD 38 - 19 = 19; played 20; ppg 2.05; projected 2.05 * 38 = 77.9; needed (80 - 41) / 18 = 2.166667.
    { values: { wins: 12, draws: 5, losses: 3, gf: 38, ga: 19, season: 38, target: 80, winPts: 3, drawPts: 1 }, expect: { points: 41, gd: 19, played: 20, ppg: 2.05, projected: 77.9, needed: 2.166667 }, tolerance: 1e-5 },
    // old 2-point rule: 10*2 + 4*1 = 24; GD 20 - 25 = -5; played 10 + 4 + 6 = 20; ppg 1.2; projected 1.2 * 30 = 36.
    { values: { wins: 10, draws: 4, losses: 6, gf: 20, ga: 25, season: 30, winPts: 2, drawPts: 1 }, expect: { points: 24, gd: -5, played: 20, ppg: 1.2, projected: 36 }, tolerance: 1e-6 },
  ],
});
