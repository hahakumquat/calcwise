import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'tattoo-cost-estimate',
  title: 'Tattoo Cost Estimate Calculator',
  category: 'everyday',
  description: 'Estimate what a tattoo will cost from the artist hourly rate, session length, sessions, shop minimum and tip, and see what is still due after your deposit.',
  keywords: ['how much does a tattoo cost', 'tattoo cost calculator', 'tattoo price estimate', 'tattoo hourly rate', 'tattoo tip calculator', 'tattoo shop minimum'],
  updated: '2026-12-11',
  inputs: [
    { id: 'rate', label: 'Artist hourly rate', type: 'number', prefix: '$', default: 150, min: 0, step: 5, info: 'What the artist charges per hour. Ask the shop, rates vary a lot by artist and city.' },
    { id: 'hours', label: 'Hours per session', type: 'number', default: 3, min: 0.5, max: 10, step: 0.5, info: 'How long each sitting lasts. Ask whether set-up time is included.' },
    { id: 'sessions', label: 'Number of sessions', type: 'number', default: 2, min: 1, max: 20, step: 1, info: 'Larger or more detailed pieces often take several sittings.' },
    { id: 'minimum', label: 'Shop minimum per session', type: 'number', prefix: '$', default: 100, min: 0, step: 5, info: 'Many shops charge at least this much per session to cover set-up and supplies. Use 0 if there is none.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 20, min: 0, max: 40, step: 1, info: 'Tip as a percent of the price before tip. Use 0 if you do not tip.' },
    { id: 'deposit', label: 'Deposit already paid', type: 'number', prefix: '$', default: 100, min: 0, step: 10, info: 'Money you already paid to book the work. Leave 0 if none.' },
  ],
  outputs: [
    { id: 'total', label: 'Total including tip', format: 'currency', primary: true, info: 'Price before tip plus the tip.' },
    { id: 'before', label: 'Cost before tip', format: 'currency', info: 'Cost per session × number of sessions.' },
    { id: 'perSession', label: 'Per session before tip', format: 'currency', info: 'The larger of rate × hours and the shop minimum.' },
    { id: 'tipAmt', label: 'Tip amount', format: 'currency', info: 'Cost before tip × tip %.' },
    { id: 'due', label: 'Still due after deposit', format: 'currency', info: 'Total including tip − deposit, never below zero.' },
  ],
  compute: (v) => {
    const rate = num(v.rate), hours = num(v.hours), sessions = num(v.sessions), min = num(v.minimum), tip = num(v.tip), dep = num(v.deposit);
    if ([rate, hours, sessions, min, tip, dep].some((x) => x === null)) return { total: null };
    const R = rate as number, H = hours as number, N = sessions as number, M = min as number, T = tip as number, D = dep as number;
    if (R < 0 || M < 0 || T < 0 || D < 0) return { total: null, error: 'Enter amounts of zero or more.' };
    if (H <= 0) return { total: null, error: 'Hours per session must be more than 0.' };
    if (N < 1) return { total: null, error: 'Enter at least 1 session.' };
    const perSession = Math.max(R * H, M);
    const before = perSession * N;
    const tipAmt = (before * T) / 100;
    const total = before + tipAmt;
    const due = Math.max(total - D, 0);
    return {
      total, before, perSession, tipAmt, due,
      tone: 'ok' as const,
      badge: `About $${fmt(total, 0)} with tip`,
      chart: { type: 'bar' as const, title: 'Where the money goes', categories: ['Artist', 'Tip', 'Still due'], series: [{ name: 'Amount', values: [+before.toFixed(2), +tipAmt.toFixed(2), +due.toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'An estimate, not a quote. Ask the shop for a price for your design.',
      steps: [
        `Per session = max($${fmt(R)} × ${fmt(H, 1)} h, $${fmt(M)}) = $${fmt(perSession)}`,
        `Before tip = $${fmt(perSession)} × ${fmt(N, 0)} = $${fmt(before)}`,
        `Tip = $${fmt(before)} × ${fmt(T, 0)}% = $${fmt(tipAmt)}; total = $${fmt(total)}`,
        `Due = max($${fmt(total)} − $${fmt(D)}, 0) = $${fmt(due)}`,
      ],
    };
  },
  content: {
    formula: [
      'Per session = the larger of (hourly rate × hours) and the shop minimum',
      'Before tip = per session × sessions',
      'Total = before tip × (1 + tip %); due = total − deposit, not below 0',
    ],
    body: [
      'Most tattoo artists charge by the hour, and many shops also set a minimum for every session. This calculator takes the larger of the two for each sitting, multiplies by the number of sessions and adds your tip.',
      'It is an estimate and not a quote. Some artists price a piece as a flat fee, so always ask the shop. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is the tip expected?', a: 'In many places tipping a tattoo artist is a custom, not a rule. Enter 0 if you do not tip. With the defaults, a 20% tip on $900.00 is $180.00, for a total of $1,080.00.' },
      { q: 'Do the hours include set-up?', a: 'It depends on the artist, so ask. Only the hours you enter are charged here.' },
      { q: 'Why is there a shop minimum?', a: 'Set-up and supplies cost the same for a tiny piece as for a big one. In the small piece example, 0.5 hour at $150 is $75.00, so a $100 minimum applies and the total with a 20% tip is $120.00.' },
      { q: 'Why do colour and size cost more?', a: 'They usually take more hours, and hours are what the rate is multiplied by.' },
      { q: 'Is this a quote?', a: 'No. It is arithmetic on the numbers you enter. Ask the shop for a price for your design.' },
    ],
    sources: [],
  },
  related: ['subscription-cost', 'moving-cost', 'sinking-fund'],
  examples: [
    // per session max(450,100)=450; before 900; tip 180; total 1080; due 980
    { values: { rate: 150, hours: 3, sessions: 2, minimum: 100, tip: 20, deposit: 100 }, expect: { perSession: 450, before: 900, tipAmt: 180, total: 1080, due: 980 }, tolerance: 1e-9 },
    // max(75,100)=100; tip 20; total 120; due 120
    { values: { rate: 150, hours: 0.5, sessions: 1, minimum: 100, tip: 20, deposit: 0 }, expect: { perSession: 100, total: 120, due: 120 }, tolerance: 1e-9 },
  ],
});
