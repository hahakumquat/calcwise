import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'tournament-bracket-size',
  title: 'Tournament Bracket Size: Byes & Games',
  category: 'sports',
  description: 'Find the bracket size, number of byes, rounds and total games for a single or double elimination tournament with any number of teams from 2 to 1,024.',
  keywords: ['tournament bracket calculator', 'how many byes for 12 teams', 'single elimination games', 'double elimination games', 'bracket size', 'how many rounds in a tournament'],
  updated: '2026-11-29',
  inputs: [
    { id: 'teams', label: 'Number of teams', type: 'number', default: 12, min: 2, max: 1024, step: 1, info: 'Whole number of teams or players entering, from 2 to 1,024.' },
    { id: 'format', label: 'Format', type: 'select', default: 'single', segmented: true, options: [{ value: 'single', label: 'Single elimination' }, { value: 'double', label: 'Double elimination' }], info: 'Single elimination knocks a team out after one loss. Double elimination needs two losses.' },
  ],
  outputs: [
    { id: 'byes', label: 'Byes in round 1', format: 'integer', primary: true, info: 'Bracket size minus teams. These teams skip round 1.' },
    { id: 'size', label: 'Bracket size', format: 'integer', info: 'The next power of 2 at or above the number of teams.' },
    { id: 'rounds', label: 'Rounds (main bracket)', format: 'integer', info: 'log2 of the bracket size. In double elimination the losers bracket adds more rounds.' },
    { id: 'r1Games', label: 'Games in round 1', format: 'integer', info: 'Teams minus half the bracket size. Teams with a bye are not in these games.' },
    { id: 'r1Teams', label: 'Teams playing in round 1', format: 'integer', info: 'Twice the round 1 games.' },
    { id: 'games', label: 'Total games', format: 'integer', info: 'Single elimination: teams − 1. Double elimination: 2 × teams − 2, if the champion from the winners side wins the final.' },
    { id: 'gamesReset', label: 'Total games with a final reset', format: 'integer', showWhen: { input: 'format', is: 'double' }, info: 'If the losers-bracket champion wins the first final, a second final is played, adding one game: 2 × teams − 1.' },
  ],
  compute: (v) => {
    const n = num(v.teams);
    const format = String(v.format ?? 'single');
    if (n === null) return { byes: null };
    if (!Number.isInteger(n)) return { byes: null, error: 'Enter a whole number of teams.' };
    if (n < 2 || n > 1024) return { byes: null, error: 'Enter between 2 and 1,024 teams.' };

    const rounds = Math.ceil(Math.log2(n));
    const size = 2 ** rounds;
    const byes = size - n;
    const r1Games = n - size / 2;
    const double = format === 'double';
    const games = double ? 2 * n - 2 : n - 1;

    // Games per round in the main bracket: round 1 has n - size/2, then size/4, size/8 ... 1.
    const cats = ['Round 1'];
    const vals = [r1Games];
    for (let r = 2; r <= rounds; r++) {
      cats.push(`Round ${r}`);
      vals.push(size / 2 ** r);
    }
    const out: Record<string, unknown> = {};
    if (double) out.gamesReset = 2 * n - 1;
    return {
      ...out,
      byes,
      size,
      rounds,
      r1Games,
      r1Teams: 2 * r1Games,
      games,
      tone: 'good',
      badge: byes === 0 ? 'No byes needed' : `${byes} ${byes === 1 ? 'bye' : 'byes'}`,
      chart: {
        type: 'bar',
        title: double ? 'Games per round, winners bracket' : 'Games per round',
        categories: cats,
        series: [{ name: 'Games', values: vals }],
        format: { format: 'integer' },
      },
      steps: [
        `Bracket size = 2^ceil(log2 ${n}) = 2^${rounds} = ${size}`,
        `Byes = ${size} − ${n} = ${byes}`,
        `Round 1 games = ${n} − ${size / 2} = ${r1Games}`,
        double ? `Double elimination games = 2 × ${n} − 2 = ${games} (${2 * n - 1} with a final reset)` : `Single elimination games = ${n} − 1 = ${games}`,
      ],
      note: byes > 0 ? 'Byes usually go to the top seeds, so the best teams skip round 1.' : 'The field fills the bracket exactly, so every team plays in round 1.',
    };
  },
  content: {
    formula: [
      'Bracket size = 2^ceil(log2 teams)',
      'Byes = bracket size − teams',
      'Round 1 games = teams − bracket size ÷ 2',
      'Single elimination games = teams − 1; double = 2 × teams − 2',
    ],
    body: [
      'A knockout bracket is built in powers of two: 2, 4, 8, 16, 32 and so on. When your number of teams is not a power of two, the extra spots in the first round become byes, where a team advances without playing.',
      'Enter the number of teams to see the bracket size, how many byes there are, how many rounds the main bracket has and how many games the whole event needs. Switch to double elimination for the 2n − 2 total, with one more game if the final has to be replayed.',
      'Every game removes exactly one team in single elimination, so a field of n teams needs n − 1 games to leave one champion. For all-play-all schedules instead, use the round robin schedule calculator.',
    ],
    faq: [
      { q: 'How many byes for 12 teams?', a: 'The bracket size is 16, so there are 4 byes. Four teams skip round 1, and the other 8 teams play 4 round-1 games.' },
      { q: 'How many games in a 12-team single elimination bracket?', a: '11 games, which is teams minus one. For double elimination it is 22, or 23 if the final is reset.' },
      { q: 'How many rounds does a 64-team bracket have?', a: '6 rounds, with no byes and 63 games in single elimination.' },
      { q: 'What is a bye?', a: 'A bye lets a team advance to the next round without playing. In a bracket they fill the gap between your team count and the next power of two.' },
    ],
  },
  related: ['round-robin-schedule', 'elo-rating'],
  examples: [
    // 12 teams: P = 16, byes 4, rounds 4, r1 games 12 - 8 = 4, r1 teams 8, games 11.
    { values: { teams: 12, format: 'single' }, expect: { byes: 4, size: 16, rounds: 4, r1Games: 4, r1Teams: 8, games: 11 } },
    // Double: 2 x 12 - 2 = 22; reset 23.
    { values: { teams: 12, format: 'double' }, expect: { games: 22, gamesReset: 23 } },
    // 6 teams: P = 8, byes 2, rounds 3, r1 games 6 - 4 = 2, games 5.
    { values: { teams: 6, format: 'single' }, expect: { byes: 2, size: 8, rounds: 3, r1Games: 2, games: 5 } },
    // 64 teams: no byes, 6 rounds, 63 games.
    { values: { teams: 64, format: 'single' }, expect: { byes: 0, rounds: 6, games: 63 } },
  ],
});
