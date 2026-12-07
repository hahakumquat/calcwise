import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'golf-round-cost',
  title: 'Golf Round Cost Calculator',
  category: 'sports',
  description: 'Add up green fee, cart, range balls and food to see what a round of golf costs, the cost per hole, and what a season adds up to at your rounds per month.',
  keywords: ['golf round cost', 'how much does a round of golf cost', 'cost per hole golf', 'golf season cost', 'golf budget calculator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'green', label: 'Green fee', type: 'number', prefix: '$', default: 45, min: 0, step: 1, info: 'What you pay to play the course.' },
    { id: 'cart', label: 'Cart or caddie', type: 'number', prefix: '$', default: 18, min: 0, step: 1, info: 'Cart rental per player, or 0 if you walk.' },
    { id: 'range', label: 'Range balls', type: 'number', prefix: '$', default: 8, min: 0, step: 1, info: 'A bucket before the round, or 0.' },
    { id: 'food', label: 'Food and drinks', type: 'number', prefix: '$', default: 12, min: 0, step: 1, info: 'Everything you spend at the turn and the clubhouse.' },
    { id: 'holes', label: 'Holes played', type: 'number', default: 18, min: 1, step: 1, info: 'Usually 9 or 18.' },
    { id: 'rpm', label: 'Rounds per month', type: 'number', default: 3, min: 0, step: 1, info: 'In the months you play.' },
    { id: 'months', label: 'Months you play', type: 'number', default: 7, min: 0, max: 12, step: 1, info: 'Length of your season.' },
  ],
  outputs: [
    { id: 'perRound', label: 'Cost per round', format: 'currency', primary: true, info: 'Green fee + cart + range + food.' },
    { id: 'perHole', label: 'Cost per hole', format: 'currency', info: 'Cost per round ÷ holes played.' },
    { id: 'rounds', label: 'Rounds per season', format: 'number', precision: 0, info: 'Rounds per month × months.' },
    { id: 'season', label: 'Season total', format: 'currency', info: 'Cost per round × rounds per season.' },
  ],
  compute: (v) => {
    const g = num(v.green), c = num(v.cart), r = num(v.range), f = num(v.food), h = num(v.holes), rpm = num(v.rpm), m = num(v.months);
    if ([g, c, r, f, h, rpm, m].some((x) => x === null)) return { perRound: null };
    if (g! < 0 || c! < 0 || r! < 0 || f! < 0 || h! < 1 || rpm! < 0 || m! < 0) return { perRound: null, error: 'Enter costs of 0 or more and at least 1 hole.' };
    const perRound = g! + c! + r! + f!;
    const perHole = perRound / h!;
    const rounds = rpm! * m!;
    const season = perRound * rounds;
    return {
      perRound, perHole, rounds, season,
      tone: 'ok',
      badge: `${money(perHole)} a hole`,
      note: `A round costs ${money(perRound)}, or ${money(perHole)} a hole. ${fmt(rounds, 1)} rounds a season comes to ${money(season)}. All prices are the ones you entered.`,
      chart: {
        type: 'donut' as const,
        title: 'Where a round\'s cost goes',
        slices: [
          { label: 'Green fee', value: g! },
          { label: 'Cart', value: c! },
          { label: 'Range', value: r! },
          { label: 'Food', value: f! },
        ].filter((s) => s.value > 0),
        format: { format: 'currency', precision: 2 },
        centerLabel: 'per round',
        centerValue: money(perRound),
      },
      steps: [
        `Per round: ${money(g!)} + ${money(c!)} + ${money(r!)} + ${money(f!)} = ${money(perRound)}`,
        `Per hole: ${money(perRound)} ÷ ${fmt(h!, 0)} = ${money(perHole)}`,
        `Season: ${money(perRound)} × ${fmt(rpm!, 1)} × ${fmt(m!, 0)} = ${money(season)}`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per round = green fee + cart + range balls + food',
      'Cost per hole = cost per round ÷ holes played',
      'Season total = cost per round × rounds per month × months played',
    ],
    body: [
      'Golf spending hides in the extras. Enter the green fee, cart, range balls and food you usually buy, plus how many holes you play, to see the true cost of a round and of each hole.',
      'Then enter how many rounds you play per month and for how many months to see what a season costs. Equipment, lessons and memberships are not included, so add them to the per-round figures if you want them counted. All prices are your own inputs.',
      'Everything runs in your browser and nothing is stored. See also the season pass break-even and cost per use calculators.',
    ],
    faq: [
      { q: 'How much does a round of golf cost?', a: 'With the defaults of a $45 green fee, $18 cart, $8 range balls and $12 food, a round costs $83.' },
      { q: 'What is the cost per hole?', a: 'The default $83 over 18 holes is $4.61 a hole. A $30 round of 9 holes with $5 food, no cart and no range is $35, or $3.89 a hole.' },
      { q: 'What does a season cost?', a: 'At 3 rounds a month for 7 months you play 21 rounds, which is 21 × $83 = $1,743.' },
      { q: 'Are clubs and lessons included?', a: 'No. Add them to a cost field if you want them spread across your rounds.' },
    ],
    sources: [],
  },
  related: ['season-pass-break-even', 'cost-per-use', 'running-shoe-cost', 'golf-course-handicap'],
  examples: [
    // 45+18+8+12 = 83; /18 = 4.6111; rounds 3*7 = 21; season 21*83 = 1743
    { values: { green: 45, cart: 18, range: 8, food: 12, holes: 18, rpm: 3, months: 7 }, expect: { perRound: 83, perHole: 83 / 18, rounds: 21, season: 1743 }, tolerance: 1e-9 },
    // 30+0+0+5 = 35; /9 = 3.8889; rounds 2*6 = 12; season 420
    { values: { green: 30, cart: 0, range: 0, food: 5, holes: 9, rpm: 2, months: 6 }, expect: { perRound: 35, perHole: 35 / 9, rounds: 12, season: 420 }, tolerance: 1e-9 },
  ],
});
