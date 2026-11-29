import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'round-robin-schedule',
  title: 'Round-Robin Schedule Calculator',
  category: 'other',
  description: 'Count the games, rounds and byes in a round-robin tournament for any number of teams, single or double. The same count answers the handshake problem.',
  keywords: ['round robin schedule', 'round robin calculator', 'how many games in a round robin', 'round robin tournament games', 'handshake problem', 'number of matches'],
  updated: '2026-11-29',
  inputs: [
    { id: 'teams', label: 'Teams or players', type: 'number', default: 8, min: 2, max: 1000, step: 1, info: 'How many teams or players take part (2 to 1,000). Everyone plays everyone else.' },
    {
      id: 'format', label: 'Format', type: 'select', default: 'single', segmented: true,
      options: [{ value: 'single', label: 'Single' }, { value: 'double', label: 'Double' }],
      info: 'Single: every pair meets once. Double: every pair meets twice, for example home and away.',
    },
  ],
  outputs: [
    { id: 'games', label: 'Total games', format: 'integer', primary: true, info: 'Every pair of teams plays once (single) or twice (double): n x (n - 1) / 2, doubled for a double round robin.' },
    { id: 'rounds', label: 'Rounds', format: 'integer', info: 'The fewest rounds in which every team plays at most once per round: n - 1 for an even number of teams, n for an odd number, doubled for a double round robin.' },
    { id: 'perRound', label: 'Games per round', format: 'integer', info: 'Teams divided by two, rounded down.' },
    { id: 'byes', label: 'Byes per round', format: 'integer', info: 'With an odd number of teams, one team sits out each round. With an even number there are none.' },
    { id: 'perTeam', label: 'Games per team', format: 'integer', info: 'Each team plays every other team once (single) or twice (double).' },
  ],
  compute: (v) => {
    const n = num(v.teams);
    if (n == null) return { games: null };
    if (!Number.isInteger(n) || n < 2 || n > 1000) return { games: null, error: 'Use a whole number of teams from 2 to 1,000.' };
    const legs = v.format === 'double' ? 2 : 1;
    const gamesFor = (t: number) => (t * (t - 1) * legs) / 2;
    const games = gamesFor(n);
    const rounds = (n % 2 === 0 ? n - 1 : n) * legs;
    const lo = Math.max(2, n - 3);
    const cats: string[] = [];
    const vals: number[] = [];
    for (let t = lo; t <= lo + 6; t++) {
      cats.push(String(t));
      vals.push(gamesFor(t));
    }
    const chart: ChartSpec = {
      type: 'bar',
      title: 'Total games by number of teams',
      categories: cats,
      series: [{ name: 'Games', values: vals }],
      format: { format: 'integer' },
      highlight: n - lo,
    };
    return {
      games,
      rounds,
      perRound: Math.floor(n / 2),
      byes: n % 2,
      perTeam: (n - 1) * legs,
      tone: 'good',
      badge: `${games.toLocaleString('en-US')} games in ${rounds.toLocaleString('en-US')} rounds`,
      chart,
      note: n % 2 === 1 ? 'With an odd number of teams one team has a bye in every round.' : undefined,
      steps: [
        `Pairs of teams = ${n} x ${n - 1} / 2 = ${(n * (n - 1)) / 2}.`,
        legs === 2 ? `Double round robin: each pair meets twice, so ${(n * (n - 1)) / 2} x 2 = ${games} games.` : `Single round robin: each pair meets once, so ${games} games.`,
        `Rounds = ${n % 2 === 0 ? `${n} - 1` : `${n}`}${legs === 2 ? ' x 2' : ''} = ${rounds}, with ${Math.floor(n / 2)} games per round.`,
      ],
    };
  },
  content: {
    formula: ['Games = n x (n - 1) / 2 (single), n x (n - 1) (double)', 'Rounds = n - 1 if n is even, n if n is odd (x 2 for double)'],
    body: [
      'In a round-robin tournament every team plays every other team. The number of games is the number of pairs of teams, n x (n - 1) / 2. A double round robin repeats every pairing, usually home and away, which doubles the count.',
      'Teams can play at most once per round, so with an even number of teams you need n - 1 rounds with n / 2 games each. With an odd number, one team has a bye every round, which makes n rounds of (n - 1) / 2 games.',
      'The counting is the same as the handshake problem: if n people each shake hands with everyone else once, there are n x (n - 1) / 2 handshakes. This tool counts games and rounds; it does not draw the fixture list.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          '8 teams, single: 8 x 7 / 2 = 28 games, in 7 rounds of 4 games, with no byes. Doubled, that is 56 games in 14 rounds.',
          '9 teams, single: 9 x 8 / 2 = 36 games, in 9 rounds of 4 games, with 1 team on a bye each round.',
        ],
      },
    ],
    faq: [
      { q: 'How many games are in a round robin with 8 teams?', a: '28 games for a single round robin (8 x 7 / 2), played over 7 rounds of 4 games. A double round robin has 56 games.' },
      { q: 'What happens with an odd number of teams?', a: 'One team sits out each round. With 9 teams there are 36 games over 9 rounds, 4 games per round and 1 bye per round.' },
      { q: 'Is this the same as the handshake problem?', a: 'Yes. With n people each shaking hands once with everyone else, the handshakes equal n x (n - 1) / 2, the same as single round-robin games.' },
      { q: 'Does it make the fixture list?', a: 'No. It gives the counts you need to plan venues, dates and byes, not who plays whom.' },
    ],
  },
  related: ['permutation-combination', 'random-number', 'secret-santa'],
  examples: [
    // 8 x 7 / 2 = 28; 7 rounds of 4; no byes; each team plays 7.
    { values: { teams: 8, format: 'single' }, expect: { games: 28, rounds: 7, perRound: 4, byes: 0, perTeam: 7 } },
    // 9 x 8 / 2 = 36; 9 rounds of 4 games, 1 bye each round; each team plays 8.
    { values: { teams: 9, format: 'single' }, expect: { games: 36, rounds: 9, perRound: 4, byes: 1, perTeam: 8 } },
    // Double: 28 x 2 = 56 games; 14 rounds; 14 games per team.
    { values: { teams: 8, format: 'double' }, expect: { games: 56, rounds: 14, perRound: 4, perTeam: 14 } },
    { values: { teams: 2, format: 'single' }, expect: { games: 1, rounds: 1, perRound: 1, byes: 0 } },
  ],
});
