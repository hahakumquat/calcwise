import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'football-rushing-stats',
  title: 'Football Rushing Stats Calculator',
  category: 'sports',
  description: 'Calculate yards per carry, yards per game and full-season rushing pace from carries, yards and games, plus what you need per game to hit a target.',
  metaDescription: 'Get yards per carry, yards and carries per game and season pace from rushing totals, plus the yards per game needed for a target. Free rushing stats calculator.',
  updated: '2026-11-28',
  keywords: ['yards per carry calculator', 'rushing yards per game', 'football rushing stats calculator', 'rushing pace calculator', '1000 yard rushing pace', 'running back stats'],
  inputs: [
    { id: 'carries', label: 'Carries', type: 'number', default: 210, min: 1, step: 1, info: 'Total rushing attempts so far this season.' },
    { id: 'yards', label: 'Rushing yards', type: 'number', default: 960, min: 0, step: 1, info: 'Total rushing yards so far. Negative totals are not accepted here.' },
    { id: 'tds', label: 'Rushing touchdowns', type: 'number', default: 8, min: 0, step: 1, info: 'Rushing touchdowns scored so far.' },
    { id: 'games', label: 'Games played', type: 'number', default: 11, min: 1, step: 1, info: 'Games the player has played in so far.' },
    { id: 'season', label: 'Games in the season', type: 'number', default: 17, min: 1, step: 1, help: 'Editable. 17 is the NFL regular season.', info: 'The length of the season. 17 games is the current NFL regular season; change it for college, high school or another league.' },
    { id: 'target', label: 'Target yards (optional)', type: 'number', default: 1000, optional: true, min: 0, step: 50, info: 'A season total you want to reach, such as 1,000. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'ypc', label: 'Yards per carry', format: 'number', precision: 3, primary: true, info: 'Rushing yards divided by carries.' },
    { id: 'ypg', label: 'Rushing yards per game', format: 'number', precision: 2, info: 'Rushing yards divided by games played.' },
    { id: 'cpg', label: 'Carries per game', format: 'number', precision: 2, info: 'Carries divided by games played.' },
    { id: 'pace', label: 'Full-season pace (yards)', format: 'number', precision: 1, info: 'Yards per game times games in the season. Assumes the same rate and no missed games.' },
    { id: 'tdpg', label: 'Touchdowns per game', format: 'number', precision: 2, info: 'Rushing touchdowns divided by games played.' },
    { id: 'need', label: 'Yards per game needed for target', format: 'number', precision: 2, info: 'Yards still needed divided by games remaining. Shown only when games remain and you entered a target. Zero means you have already reached it.' },
  ],
  compute: (v) => {
    const c = num(v.carries);
    const y = num(v.yards);
    const td = num(v.tds);
    const g = num(v.games);
    const s = num(v.season);
    const tg = num(v.target);
    if (c === null || y === null || td === null || g === null || s === null) return { ypc: null };
    if (c <= 0 || g <= 0 || s <= 0) return { ypc: null, error: 'Carries, games played and season games must be above zero.' };
    if (y < 0 || td < 0) return { ypc: null, error: 'Yards and touchdowns cannot be negative here.' };
    if (g > s) return { ypc: null, error: 'Games played cannot be more than games in the season.' };
    const ypc = y / c;
    const ypg = y / g;
    const cpg = c / g;
    const pace = ypg * s;
    const tdpg = td / g;
    const left = s - g;
    const need = tg !== null && left > 0 ? Math.max(0, (tg - y) / left) : null;
    return {
      ypc, ypg, cpg, pace, tdpg, need,
      chart: {
        type: 'bar',
        title: 'Yards now, at season pace, and target',
        categories: tg !== null ? ['Now', 'Season pace', 'Target'] : ['Now', 'Season pace'],
        series: [{ name: 'Yards', values: tg !== null ? [y, Math.round(pace * 10) / 10, tg] : [y, Math.round(pace * 10) / 10] }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Yards per carry = ${y} ÷ ${c} = ${ypc.toFixed(3)}`,
        `Per game = ${y} ÷ ${g} = ${ypg.toFixed(2)} yards and ${c} ÷ ${g} = ${cpg.toFixed(2)} carries`,
        `Pace = ${ypg.toFixed(2)} × ${s} = ${pace.toFixed(1)} yards`,
        need === null ? (tg !== null && left <= 0 ? 'No games remain, so no per-game target is shown.' : 'Enter a target to see the yards per game needed.') : `Needed = (${tg} − ${y}) ÷ ${left} = ${need.toFixed(2)} per game`,
      ],
    };
  },
  content: {
    formula: ['Yards per carry = yards ÷ carries', 'Yards per game = yards ÷ games played', 'Season pace = yards per game × games in the season', 'Needed per game = (target − yards) ÷ (season games − games played)'],
    body: [
      'Yards per carry measures how efficient a runner is on each attempt, while yards per game shows total workload and production. Together with carries per game they show whether a big total comes from volume or from efficiency.',
      'Take 210 carries for 960 yards and 8 touchdowns over 11 games. That is 4.571 yards per carry, 87.27 yards and 19.09 carries per game, and a full 17-game pace of 1,483.6 yards. To reach 1,000 yards the runner needs 40 more over 6 games, or 6.67 a game. A 1,500 target needs 540 over 6 games, or 90.0 a game.',
      'Pace assumes the same rate every game and no missed games, so injuries, rest days and tougher opponents can move the real total. Yards are not accepted as negative here, and games played cannot exceed the season length.',
    ],
    faq: [
      { q: 'How do you calculate yards per carry?', a: 'Divide rushing yards by carries. 960 yards on 210 carries is 4.571 yards per carry.' },
      { q: 'How is season pace worked out?', a: 'Yards per game times the games in the season. 87.27 yards per game over 17 games is 1,483.6 yards. It assumes the same rate and no missed games.' },
      { q: 'How many yards per game for a 1,000 yard season?', a: 'With 960 yards after 11 of 17 games, 40 more yards over 6 games is 6.67 per game. A 1,500 target needs 90.0 per game.' },
      { q: 'Why is there no needed-per-game figure sometimes?', a: 'It is shown only when you enter a target and games remain. If the season is over, there is nothing left to divide by.' },
      { q: 'Can I use it for college or high school?', a: 'Yes. Change games in the season to match your league. Only the length of the season changes the pace.' },
    ],
  },
  related: ['nfl-passer-rating', 'per-minute-stats', 'fantasy-football-points'],
  examples: [
    { values: { carries: 210, yards: 960, tds: 8, games: 11, season: 17, target: 1000 }, expect: { ypc: 960 / 210, ypg: 960 / 11, cpg: 210 / 11, pace: (960 / 11) * 17, tdpg: 8 / 11, need: 40 / 6 }, tolerance: 1e-9 },
    { values: { carries: 210, yards: 960, tds: 8, games: 11, season: 17, target: 1500 }, expect: { need: 90 }, tolerance: 1e-9 },
  ],
});
