import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'magic-number',
  title: 'Magic Number Calculator',
  seoTitle: 'Magic Number Calculator: Clinch the Title',
  metaDescription: 'Find the magic number to clinch a title or playoff spot: any mix of leader wins and second-place losses that totals this number clinches it.',
  category: 'sports',
  description: 'Work out the magic number for a division or title race: how many combined leader wins and second-place losses clinch it, from games in the season, leader wins and second-place losses.',
  keywords: ['magic number calculator', 'magic number baseball', 'clinch division magic number', 'playoff magic number', 'how to calculate magic number'],
  updated: '2026-11-30',
  inputs: [
    { id: 'games', label: 'Games in the season', type: 'number', default: 162, min: 1, step: 1, info: 'The full schedule length, such as 162 in baseball or 82 in the NBA and NHL.' },
    { id: 'wins', label: 'Leader’s wins', type: 'number', default: 95, min: 0, step: 1, info: 'Wins so far for the team in first place.' },
    { id: 'losses', label: 'Second-place team’s losses', type: 'number', default: 60, min: 0, step: 1, info: 'Losses so far for the team chasing in second place.' },
  ],
  outputs: [
    { id: 'magic', label: 'Magic number', format: 'integer', primary: true, info: 'Games in the season + 1 − leader wins − second-place losses. 0 once clinched.' },
    { id: 'status', label: 'Status', format: 'text', info: 'Clinched when the number is 0 or less.' },
    { id: 'secondBest', label: 'Most wins second place can finish with', format: 'integer', info: 'Games in the season − second-place losses.' },
    { id: 'leaderNeeds', label: 'Leader wins needed in total', format: 'integer', info: 'Second place’s best finish + 1, the total wins that guarantee a better record.' },
  ],
  compute: (v) => {
    const g = num(v.games);
    const w = num(v.wins);
    const l = num(v.losses);
    if (g === null || w === null || l === null) return { magic: null };
    if (![g, w, l].every(Number.isInteger) || g < 1 || w < 0 || l < 0) return { magic: null, error: 'Enter whole numbers: games 1 or more, wins and losses 0 or more.' };
    if (w > g || l > g) return { magic: null, error: 'Wins and losses cannot be more than the games in the season.' };
    const raw = g + 1 - w - l;
    const magic = Math.max(0, raw);
    const secondBest = g - l;
    const leaderNeeds = secondBest + 1;
    const clinched = raw <= 0;
    return {
      magic,
      status: clinched ? 'Clinched' : 'Not yet clinched',
      secondBest,
      leaderNeeds,
      tone: clinched ? 'good' : 'ok',
      badge: clinched ? 'Clinched' : `Magic number ${magic}`,
      chart: {
        type: 'bar',
        title: 'Wins: leader now, needed, second place at best',
        categories: ['Leader now', 'Leader needs', 'Second place best'],
        series: [{ name: 'Wins', values: [w, leaderNeeds, secondBest] }],
        format: { format: 'integer' },
        highlight: 1,
      },
      steps: [
        `Magic number = ${g} + 1 − ${w} − ${l} = ${raw}`,
        `Second place can finish with at most ${g} − ${l} = ${secondBest} wins`,
        `Leader needs ${secondBest} + 1 = ${leaderNeeds} wins in total`,
      ],
      note: clinched
        ? 'Clinched: the leader has already finished ahead of second place, even if second place wins every remaining game. Ties are not modelled.'
        : `Any mix of ${magic} leader wins and second-place losses clinches it. Ties are not modelled: a tie in the standings needs a tiebreaker.`,
    };
  },
  content: {
    formula: ['Magic number = games in the season + 1 − leader wins − second-place losses', 'Second place best finish = games − its losses', 'Leader wins needed in total = second place best finish + 1'],
    body: [
      'The magic number is the combined count of leader wins and second-place losses that guarantees the leader finishes ahead. Each leader win lowers it by 1, and so does each loss by the team in second place. When it reaches 0 the title is clinched.',
      'The idea is simple: if second place wins all its remaining games it ends with games − losses wins. The leader needs one more than that. The extra 1 in the formula is what makes a tie impossible to be needed.',
      'This calculator does not model ties in the standings. If two teams can finish level, a tiebreaker decides the title. It works for any league with a fixed number of games, and for playoff spots you can use the team in the last qualifying place instead of second place, as long as you count the right team.',
    ],
    faq: [
      { q: 'What is the magic number with 162 games, 95 wins and a rival on 60 losses?', a: '162 + 1 − 95 − 60 = 8. Second place can finish with at most 162 − 60 = 102 wins, so the leader needs 103 wins in total, which is 8 more.' },
      { q: 'When is the title clinched?', a: 'When the magic number is 0 or less. With 162 games, a leader on 100 wins and a rival on 64 losses gives 162 + 1 − 100 − 64 = −1, so it is clinched.' },
      { q: 'How does it work in an 82-game season?', a: 'With the leader on 50 wins and second place on 30 losses, 82 + 1 − 50 − 30 = 3.' },
      { q: 'Does it handle ties?', a: 'No. Ties in the standings need a tiebreaker, which this calculator does not model.' },
    ],
    sources: [],
  },
  related: ['wins-needed-for-win-pct', 'league-points-pace', 'pythagorean-win-expectation'],
  examples: [
    // 162 + 1 - 95 - 60 = 8; second place best 162 - 60 = 102; leader needs 103
    { values: { games: 162, wins: 95, losses: 60 }, expect: { magic: 8, secondBest: 102, leaderNeeds: 103, status: 'Not yet clinched' } },
    // 162 + 1 - 100 - 64 = -1 -> clinched, shown as 0
    { values: { games: 162, wins: 100, losses: 64 }, expect: { magic: 0, secondBest: 98, leaderNeeds: 99, status: 'Clinched' } },
    // 82 + 1 - 50 - 30 = 3
    { values: { games: 82, wins: 50, losses: 30 }, expect: { magic: 3, secondBest: 52, leaderNeeds: 53 } },
  ],
});
