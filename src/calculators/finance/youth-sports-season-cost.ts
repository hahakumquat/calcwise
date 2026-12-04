import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'youth-sports-season-cost',
  title: 'Youth Sports Season Cost Calculator',
  category: 'finance',
  description: 'Add up a youth sports season: registration, gear, tournaments, travel and snacks. See the total and the cost per practice or game.',
  keywords: ['youth sports cost per season', 'kids sports budget calculator', 'cost per game youth sports', 'how much does youth sports cost'],
  updated: '2026-12-04',
  inputs: [
    { id: 'reg', label: 'Registration', type: 'number', prefix: '$', default: 180, min: 0, step: 5, info: 'League or club fee for the season.' },
    { id: 'gear', label: 'Uniform and gear', type: 'number', prefix: '$', default: 95, min: 0, step: 5, info: 'Uniform, shoes and equipment.' },
    { id: 'tourn', label: 'Tournament fees', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'Entry fees for tournaments.' },
    { id: 'games', label: 'Games', type: 'number', default: 12, min: 0, step: 1, info: 'Games in the season.' },
    { id: 'practices', label: 'Practices', type: 'number', default: 16, min: 0, step: 1, info: 'Practices in the season.' },
    { id: 'miles', label: 'Round-trip miles per event', type: 'number', default: 14, min: 0, step: 1, info: 'Miles driven to and from each game or practice.' },
    { id: 'mile', label: 'Cost per mile', type: 'number', prefix: '$', default: 0.3, min: 0, step: 0.01, info: 'Your own estimate of what a mile costs you.' },
    { id: 'snack', label: 'Team snack per game', type: 'number', prefix: '$', default: 8, min: 0, step: 1, info: 'Your share of snacks per game.' },
  ],
  outputs: [
    { id: 'total', label: 'Season total', format: 'currency', primary: true, info: 'All costs added together.' },
    { id: 'perEvent', label: 'Cost per practice or game', format: 'currency', info: 'Total ÷ (games + practices).' },
    { id: 'travel', label: 'Travel cost', format: 'currency', info: 'Events × miles × cost per mile.' },
  ],
  compute: (v) => {
    const vals = [num(v.reg), num(v.gear), num(v.tourn), num(v.games), num(v.practices), num(v.miles), num(v.mile), num(v.snack)];
    if (vals.some((x) => x === null)) return { total: null };
    const [reg, gear, tourn, games, practices, miles, mile, snack] = vals as number[];
    if (vals.some((x) => (x as number) < 0)) return { total: null, error: 'Values cannot be negative.' };
    const events = games + practices;
    if (events === 0) return { total: null, error: 'Enter at least one game or practice.' };
    const travel = events * miles * mile;
    const snacks = games * snack;
    const total = reg + gear + tourn + travel + snacks;
    const perEvent = total / events;
    return {
      total, perEvent, travel,
      tone: 'ok',
      chart: { type: 'bar' as const, title: 'Where the money goes', categories: ['Registration', 'Gear', 'Tournaments', 'Travel', 'Snacks'], series: [{ name: 'Cost', values: [reg, gear, tourn, travel, snacks] }], format: { format: 'currency' as const } },
      badge: `$${fmt(perEvent)} per event`,
      steps: [
        `Events = ${fmt(games, 0)} + ${fmt(practices, 0)} = ${fmt(events, 0)}`,
        `Travel = ${fmt(events, 0)} × ${fmt(miles, 0)} mi × $${fmt(mile)} = $${fmt(travel)}; snacks = $${fmt(snacks)}`,
        `Total = $${fmt(total)}; per event = $${fmt(perEvent)}`,
      ],
    };
  },
  content: {
    formula: ['Travel = (games + practices) × miles × cost per mile', 'Total = registration + gear + tournaments + travel + snacks', 'Per event = total ÷ (games + practices)'],
    body: [
      'Registration is only part of what a youth sports season costs. Gear, tournaments, driving and snacks add up, and this calculator puts them in one total.',
      'The cost per mile is your own estimate; no rate is assumed. Every figure is an input.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a youth sports season cost?', a: 'With the defaults, the total is $548.60: $335 in fees and gear, $117.60 travel and $96 snacks.' },
      { q: 'What is the cost per event?', a: '28 events (12 games, 16 practices) gives $548.60 ÷ 28 = $19.59.' },
      { q: 'How is travel calculated?', a: '28 events × 14 miles × $0.30 = $117.60.' },
      { q: 'What cost per mile should I use?', a: 'Use your own figure for fuel and wear. It is an input.' },
    ],
  },
  related: ['commute-cost', 'cost-per-use', 'gift-budget'],
  examples: [
    // events 28; travel 28*14*.3=117.6; snacks 96; total 180+95+60+117.6+96=548.6; per 548.6/28=19.5929
    { values: { reg: 180, gear: 95, tourn: 60, games: 12, practices: 16, miles: 14, mile: 0.3, snack: 8 }, expect: { total: 548.6, perEvent: 19.5929, travel: 117.6 }, tolerance: 1e-3 },
  ],
});
