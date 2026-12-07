import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'audiobook-credit-cost',
  title: 'Audiobook Subscription Cost Per Book',
  category: 'everyday',
  description: 'Work out what each audiobook really costs on a monthly credit plan once unused credits are counted, and whether buying single titles would be cheaper.',
  keywords: ['audiobook subscription cost per book', 'audiobook credit worth it', 'unused audiobook credits', 'audiobook plan vs buying'],
  updated: '2026-12-04',
  inputs: [
    { id: 'fee', label: 'Plan price per month', type: 'number', prefix: '$', default: 14.95, min: 0, step: 0.01, info: 'What you pay each month.' },
    { id: 'credits', label: 'Credits per month', type: 'number', default: 1, min: 1, step: 1, info: 'Books included each month.' },
    { id: 'used', label: 'Books you actually get per year', type: 'number', default: 9, min: 0, step: 1, info: 'Credits you redeem in a year.' },
    { id: 'single', label: 'Price of a single title', type: 'number', prefix: '$', default: 20, min: 0, step: 0.01, info: 'What you would pay without a plan.' },
  ],
  outputs: [
    { id: 'perBook', label: 'Real cost per book', format: 'currency', primary: true, info: 'Yearly plan cost ÷ books you get.' },
    { id: 'yearCost', label: 'Plan cost per year', format: 'currency', info: 'The monthly plan price times 12 months.' },
    { id: 'unused', label: 'Credits unused', format: 'number', info: 'Credits per year minus books you get.' },
    { id: 'diff', label: 'Plan vs buying singles', format: 'currency', info: 'Single-title cost minus plan cost. Positive means the plan is cheaper.' },
  ],
  compute: (v) => {
    const f = num(v.fee), c = num(v.credits), u = num(v.used), s = num(v.single);
    if ([f, c, u, s].some((x) => x === null)) return { perBook: null };
    const F = f as number, C = c as number, U = u as number, S = s as number;
    if ([F, U, S].some((x) => x < 0) || C < 1) return { perBook: null, error: 'Enter zero or more, and at least 1 credit.' };
    const total = C * 12;
    if (U > total) return { perBook: null, error: 'You cannot redeem more credits than the plan gives.' };
    const yearCost = F * 12;
    const perBook = U > 0 ? yearCost / U : null;
    const unused = total - U;
    const diff = U * S - yearCost;
    return {
      perBook, yearCost, unused, diff,
      tone: diff >= 0 ? 'good' : 'ok',
      chart: { type: 'bar' as const, title: 'Cost per year', categories: ['Plan', 'Buying singles'], series: [{ name: 'Per year', values: [yearCost, U * S] }], format: { format: 'currency' as const }, highlight: 0 },
      badge: perBook === null ? 'No books redeemed' : `$${fmt(perBook)} per book`,
      note: 'Rollover rules and member-only discounts differ by service. Check your own plan.',
      steps: [
        `Plan cost per year = $${fmt(F)} × 12 = $${fmt(yearCost)}`,
        perBook === null ? 'No books redeemed, so there is no per-book cost.' : `Cost per book = $${fmt(yearCost)} ÷ ${fmt(U, 0)} = $${fmt(perBook)}`,
        `Unused credits = ${fmt(total, 0)} - ${fmt(U, 0)} = ${fmt(unused, 0)}`,
        `Plan vs singles = ${fmt(U, 0)} × $${fmt(S)} - $${fmt(yearCost)} = $${fmt(diff)}`,
      ],
    };
  },
  content: {
    formula: ['Plan cost per year = monthly price × 12', 'Real cost per book = plan cost per year ÷ books you get', 'Plan vs singles = books × single price - plan cost per year'],
    body: [
      'A credit plan looks cheap per book, but a credit you never redeem still costs you money. This calculator spreads the full year of fees over the books you actually get.',
      'All prices are your own inputs. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does a book cost on a $14.95 plan?', a: 'If you redeem 9 of 12 credits, $179.40 ÷ 9 is $19.93 per book.' },
      { q: 'How many credits go unused?', a: '12 credits minus 9 books leaves 3 unused.' },
      { q: 'Is the plan cheaper than buying singles at $20?', a: '9 × $20 is $180, so the plan saves $0.60 a year. Use all 12 credits and it saves $60.60.' },
      { q: 'Do credits roll over?', a: 'That depends on the service. Enter only the books you actually end up with.' },
    ],
  },
  related: ['library-vs-buying-books', 'subscription-cost', 'book-reading-time', 'phone-charging-cost'],
  examples: [
    // 14.95*12=179.4; /9=19.9333; unused 3; 9*20=180-179.4=0.6
    { values: { fee: 14.95, credits: 1, used: 9, single: 20 }, expect: { yearCost: 179.4, perBook: 179.4 / 9, unused: 3, diff: 0.6 }, tolerance: 1e-6 },
  ],
});
