import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n1 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'pickleball-court-fee-split',
  title: 'Pickleball Court Fee Split Calculator',
  category: 'sports',
  description: 'Split the cost of renting pickleball courts between players. Enter courts, hourly price, hours and players to see what each person owes.',
  keywords: ['pickleball court fee split', 'how much per person for the court', 'pickleball court rental cost per player', 'split court fee', 'court rental split calculator', 'tennis court cost per person'],
  updated: '2026-12-01',
  inputs: [
    { id: 'courts', label: 'Number of courts', type: 'number', default: 2, min: 1, max: 50, step: 1, info: 'How many courts you are renting at the same time.' },
    { id: 'price', label: 'Hourly price per court', type: 'number', default: 22, min: 0, max: 1000, step: 0.5, prefix: '$', info: 'What the venue charges for one court for one hour.' },
    { id: 'hours', label: 'Hours booked', type: 'number', default: 1.5, min: 0.25, max: 24, step: 0.25, suffix: 'h', info: 'The length of the booking in hours. 90 minutes is 1.5.' },
    { id: 'players', label: 'Players splitting the cost', type: 'number', default: 8, min: 1, max: 200, step: 1, info: 'Everyone who is chipping in.' },
    { id: 'other', label: 'Other costs (balls, lights)', type: 'number', default: 0, min: 0, max: 10000, step: 1, prefix: '$', info: 'Anything else to split, such as a new can of balls or a booking fee.' },
  ],
  outputs: [
    { id: 'perPlayer', label: 'Each player owes', format: 'currency', precision: 2, primary: true, info: 'Total cost divided by the number of players.' },
    { id: 'total', label: 'Total cost', format: 'currency', precision: 2, info: 'Courts times hourly price times hours, plus other costs.' },
    { id: 'perPlayerHour', label: 'Per player per hour', format: 'currency', precision: 2, info: 'What each player owes divided by the hours booked.' },
    { id: 'playersPerCourt', label: 'Players per court', format: 'number', precision: 1, info: 'Players divided by courts. Doubles is 4 on a court.' },
  ],
  compute: (v) => {
    const courts = num(v.courts), price = num(v.price), hours = num(v.hours), players = num(v.players), other = num(v.other) ?? 0;
    if (courts === null || price === null || hours === null || players === null) return { perPlayer: null, note: 'Fill in every field.' };
    if (courts < 1 || hours <= 0 || players < 1) return { perPlayer: null, error: 'Courts, hours and players must be above 0.' };
    if (price < 0 || other < 0) return { perPlayer: null, error: 'Prices cannot be negative.' };
    const courtCost = courts * price * hours;
    const total = courtCost + other;
    const perPlayer = total / players;
    const ppc = players / courts;
    const crowded = ppc > 6, thin = ppc < 2;
    const slices = [{ label: 'Court rental', value: courtCost }, { label: 'Other costs', value: other }].filter((s) => s.value > 0);
    return {
      perPlayer, total, perPlayerHour: perPlayer / hours, playersPerCourt: ppc,
      tone: crowded || thin ? 'warn' : 'ok',
      badge: `${money(perPlayer)} each`,
      note: thin ? `Only ${n1(ppc)} players per court. A game needs at least 2.` : crowded ? `${n1(ppc)} players per court is a lot of waiting around. Doubles is 4 per court.` : undefined,
      chart: slices.length ? { type: 'donut', title: 'Where the money goes', slices, format: { format: 'currency' }, centerLabel: 'Total', centerValue: money(total) } : undefined,
      steps: [
        `Court cost = ${n1(courts)} × ${money(price)} × ${n1(hours)} h = ${money(courtCost)}`,
        `Total = ${money(courtCost)} + ${money(other)} = ${money(total)}`,
        `Per player = ${money(total)} ÷ ${n1(players)} = ${money(perPlayer)}`,
        `Per player per hour = ${money(perPlayer)} ÷ ${n1(hours)} = ${money(perPlayer / hours)}`,
      ],
    };
  },
  content: {
    formula: ['Total = courts × hourly price × hours + other costs', 'Each player = total ÷ players', 'Per player per hour = each player ÷ hours'],
    body: [
      'Group chats love to ask how much per person for the court. Enter how many courts you booked, the hourly price, how long you play and how many people are chipping in, and you get an even split.',
      'Two courts at $22 an hour for 1.5 hours is $66.00. Split between 8 players that is $8.25 each, or $5.50 per player per hour. That is 4 players per court, the usual doubles setup.',
      'The calculator also flags a very thin or very crowded booking: fewer than 2 players per court, or more than 6. This is arithmetic only, so check the venue for its own rules and fees. For a generic bill with tips and uneven shares, try the bill splitter.',
    ],
    faq: [
      { q: 'How much is 2 courts at $22 an hour for 1.5 hours?', a: '$66.00 in total: 2 × $22 × 1.5. Split between 8 players it is $8.25 each.' },
      { q: 'How do I include the cost of balls?', a: 'Enter it under other costs. It is added to the court cost before dividing by players.' },
      { q: 'What is a good number of players per court?', a: 'Doubles uses 4 players per court. The calculator shows a note if you are under 2 or over 6 per court.' },
      { q: 'Can I split unevenly?', a: 'Not here. This is an even split. Use the bill splitter if some people owe more.' },
    ],
    sources: [],
  },
  related: ['bill-splitter', 'unit-price', 'rowing-split'],
  examples: [
    // 2*22*1.5 = 66; 66/8 = 8.25; 8.25/1.5 = 5.5; 8/2 = 4
    { values: { courts: 2, price: 22, hours: 1.5, players: 8, other: 0 }, expect: { total: 66, perPlayer: 8.25, perPlayerHour: 5.5, playersPerCourt: 4 }, tolerance: 1e-9 },
    // 1*30*2 = 60 + 10 = 70; /5 = 14
    { values: { courts: 1, price: 30, hours: 2, players: 5, other: 10 }, expect: { total: 70, perPlayer: 14, perPlayerHour: 7 }, tolerance: 1e-9 },
  ],
});
