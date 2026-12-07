import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'concert-ticket-all-in-cost',
  title: 'Concert Ticket All-In Cost Calculator',
  category: 'finance',
  description: 'See the true cost of a concert night: ticket face price, service fees, parking and food. Get the all-in total and the cost per person.',
  keywords: ['concert ticket fees calculator', 'true cost of a concert', 'ticket service fee calculator', 'concert all-in cost'],
  updated: '2026-12-04',
  inputs: [
    { id: 'face', label: 'Face price per ticket', type: 'number', prefix: '$', default: 85, min: 0, step: 5, info: 'The listed ticket price before fees.' },
    { id: 'tickets', label: 'Tickets', type: 'number', default: 2, min: 1, step: 1, info: 'How many tickets you buy.' },
    { id: 'fee', label: 'Service fees', type: 'number', default: 22, min: 0, step: 1, suffix: '%', info: 'Fees as a percent of the face price. Check your checkout page for the real figure.' },
    { id: 'parking', label: 'Parking or transport', type: 'number', prefix: '$', default: 30, min: 0, step: 5, info: 'Parking, rideshare or transit for the night.' },
    { id: 'food', label: 'Food and drink', type: 'number', prefix: '$', default: 40, min: 0, step: 5, info: 'What you expect to spend at the venue.' },
  ],
  outputs: [
    { id: 'allIn', label: 'All-in cost', format: 'currency', primary: true, info: 'Tickets with fees plus parking and food.' },
    { id: 'perPerson', label: 'Cost per person', format: 'currency', info: 'All-in cost ÷ tickets.' },
    { id: 'ticketsTotal', label: 'Tickets with fees', format: 'currency', info: '(Face + fee) × tickets.' },
    { id: 'feesTotal', label: 'Fees alone', format: 'currency', info: 'Fee per ticket × tickets.' },
  ],
  compute: (v) => {
    const vals = [num(v.face), num(v.tickets), num(v.fee), num(v.parking), num(v.food)];
    if (vals.some((x) => x === null)) return { allIn: null };
    const [f, t, p, k, d] = vals as number[];
    if (t < 1 || [f, p, k, d].some((x) => x < 0)) return { allIn: null, error: 'Tickets must be at least 1 and values cannot be negative.' };
    const feePer = f * (p / 100);
    const ticketsTotal = (f + feePer) * t;
    const feesTotal = feePer * t;
    const allIn = ticketsTotal + k + d;
    const perPerson = allIn / t;
    return {
      allIn, perPerson, ticketsTotal, feesTotal,
      tone: 'ok',
      chart: { type: 'bar' as const, title: 'Where the money goes', categories: ['Face value', 'Fees', 'Parking', 'Food'], series: [{ name: 'Cost', values: [f * t, feesTotal, k, d] }], format: { format: 'currency' as const } },
      badge: `$${fmt(perPerson)} per person`,
      steps: [
        `Fee per ticket = $${fmt(f)} × ${fmt(p, 0)}% = $${fmt(feePer)}`,
        `Tickets = ($${fmt(f)} + $${fmt(feePer)}) × ${fmt(t, 0)} = $${fmt(ticketsTotal)}`,
        `All-in = $${fmt(ticketsTotal)} + $${fmt(k)} + $${fmt(d)} = $${fmt(allIn)}`,
      ],
    };
  },
  content: {
    formula: ['Tickets total = (face + face × fee %) × tickets', 'All-in = tickets total + parking + food', 'Per person = all-in ÷ tickets'],
    body: [
      'The price on the listing is rarely the price of the night. Fees, parking and food add up, and this calculator puts them in one total.',
      'The fee percentage is an input because it varies by seller and event. Check your checkout page for the real number.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does a concert cost all in?', a: 'With the defaults, two $85 tickets with 22% fees are $207.40. Adding $30 parking and $40 food gives $277.40.' },
      { q: 'What is the cost per person?', a: '$277.40 ÷ 2 = $138.70.' },
      { q: 'How much are the fees alone?', a: '22% of $85 is $18.70 per ticket, so $37.40 for two.' },
      { q: 'Is the fee percentage fixed?', a: 'No. It is an input; use the figure at checkout.' },
    ],
  },
  related: ['date-night-budget', 'ski-day-cost', 'cost-per-use', 'unpaid-sick-day-cost'],
  examples: [
    // fee 85*.22=18.7; tickets (85+18.7)*2=207.4; allIn 277.4; per person 138.7; fees 37.4
    { values: { face: 85, tickets: 2, fee: 22, parking: 30, food: 40 }, expect: { allIn: 277.4, perPerson: 138.7, ticketsTotal: 207.4, feesTotal: 37.4 }, tolerance: 1e-6 },
  ],
});
