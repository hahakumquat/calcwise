import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'trump-account-growth',
  title: 'Trump Account Growth Calculator',
  category: 'finance',
  description: 'See how a starting deposit and yearly contributions could grow over 18 years at a return you choose, with optional inflation. An illustration only.',
  keywords: ['trump account calculator', 'trump account growth', 'how much will $1,000 grow', 'child investment account calculator', 'newborn savings account calculator'],
  updated: '2026-12-11',
  popular: false,
  inputs: [
    { id: 'seed', label: 'Starting balance', type: 'number', prefix: '$', default: 1000, min: 0, step: 100, info: 'The amount in the account on day one, such as a starting deposit.' },
    { id: 'contrib', label: 'Yearly contribution', type: 'number', prefix: '$', default: 2000, min: 0, step: 100, info: 'What you add each year, paid at the end of the year. Check trumpaccounts.gov for current limits.' },
    { id: 'rate', label: 'Expected yearly return', type: 'number', suffix: '%', default: 7, min: 0, max: 20, step: 0.5, info: 'An assumption you choose, not a forecast.' },
    { id: 'years', label: 'Years', type: 'number', default: 18, min: 1, max: 60, step: 1, info: 'How long the money stays invested.' },
    { id: 'infl', label: 'Inflation per year', type: 'number', suffix: '%', default: 0, min: 0, max: 3, step: 0.5, info: 'Optional. Used only to show the balance in today\'s dollars. Leave at 0 to ignore it.' },
  ],
  outputs: [
    { id: 'balance', label: 'Balance at the end', format: 'currency', primary: true, info: 'Starting balance grown at your return, plus each yearly contribution and its growth.' },
    { id: 'contributed', label: 'Total you put in', format: 'currency', info: 'Starting balance plus yearly contribution times years.' },
    { id: 'growth', label: 'Growth', format: 'currency', info: 'Balance minus everything you put in.' },
    { id: 'real', label: 'Balance in today\'s dollars', format: 'currency', info: 'Balance divided by (1 + inflation)^years. Equal to the balance when inflation is 0.' },
  ],
  compute: (v) => {
    const seed = num(v.seed);
    const c = num(v.contrib);
    const rate = num(v.rate);
    const years = num(v.years);
    const infl = num(v.infl);
    if (seed === null || c === null || rate === null || years === null || infl === null) return { balance: null };
    if (seed < 0 || c < 0 || rate < 0 || infl < 0) return { balance: null, error: 'Amounts and rates cannot be negative.' };
    if (years < 1) return { balance: null, error: 'Enter at least 1 year.' };
    if (seed === 0 && c === 0) return { balance: null, error: 'Enter a starting balance or a yearly contribution above zero.' };
    const n = Math.round(years);
    const r = rate / 100;
    const x: number[] = [0];
    const bal: number[] = [seed];
    const put: number[] = [seed];
    let b = seed;
    for (let t = 1; t <= n; t++) {
      b = b * (1 + r) + c;
      x.push(t);
      bal.push(b);
      put.push(seed + c * t);
    }
    const contributed = seed + c * n;
    const growth = b - contributed;
    const real = b / Math.pow(1 + infl / 100, n);
    return {
      balance: b,
      contributed,
      growth,
      real,
      tone: 'good',
      badge: `${money(growth, 0)} of growth`,
      chart: {
        type: 'line',
        title: 'Balance versus what you put in',
        x,
        xLabel: 'Years',
        yFormat: { format: 'currency', precision: 0 },
        series: [
          { name: 'Balance', values: bal },
          { name: 'Total put in', values: put },
        ],
      },
      steps: [
        `Each year: new balance = old balance × (1 + ${rate}%) + ${money(c, 0)}, starting from ${money(seed, 0)}`,
        `After ${n} years the balance is ${money(b)}; you put in ${money(seed, 0)} + ${money(c, 0)} × ${n} = ${money(contributed)}`,
        `Growth = ${money(b)} − ${money(contributed)} = ${money(growth)}; in today's dollars (${infl}% inflation) = ${money(real)}`,
      ],
      note: 'An illustration, not a forecast: real returns vary and can be negative. Contributions are added at the end of each year; fees and taxes are ignored. Check trumpaccounts.gov for eligibility and the current limits.',
    } as never;
  },
  content: {
    formula: [
      'Balance after year t = balance after year (t − 1) × (1 + r) + C, starting from the starting balance',
      'Total put in = starting balance + C × years',
      'Growth = balance − total put in; balance in today\'s dollars = balance ÷ (1 + inflation)^years',
    ],
    body: [
      'This calculator shows how a starting deposit and regular yearly contributions could add up over time. You choose the return, so the result is an illustration of the arithmetic, not a forecast of what any account will earn.',
      'Start with $1,000 and add nothing. At 7% a year, 18 years turns it into about $3,379.93, because each year\'s growth also earns growth. Now add $2,000 at the end of every year: the balance reaches about $71,378.00 against $37,000 you put in, so about $34,378.00 comes from growth.',
      'Rules for these accounts, including who is eligible, the starting deposit and how much can be added each year, are set by the government and can change. Check trumpaccounts.gov for the current details, and use this page only to see what different numbers would do.',
    ],
    faq: [
      { q: 'How much could $1,000 grow in 18 years?', a: 'At 7% a year with no further contributions, $1,000 becomes about $3,379.93 after 18 years. Set the yearly contribution to 0 to see it.' },
      { q: 'What do the defaults show?', a: 'A $1,000 start plus $2,000 a year for 18 years at 7% gives a balance of about $71,378.00. You put in $37,000, so growth is about $34,378.00.' },
      { q: 'Is this a forecast?', a: 'No. It applies the return you type to every year. Real returns go up and down, and can be negative, so the actual result will differ.' },
      { q: 'Who can open an account and how much can be added?', a: 'This page does not decide that. Eligibility, the starting deposit and contribution limits are set by the government and may change, so check trumpaccounts.gov before you rely on any number.' },
      { q: 'What does the inflation box do?', a: 'It shows the final balance in today\'s dollars by dividing by (1 + inflation)^years. At the default of 0% it is the same as the balance.' },
    ],
    sources: [
      { label: 'Compound interest (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Compound_interest' },
      { label: 'Compound interest calculator (Investor.gov, SEC)', url: 'https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator' },
    ],
  },
  related: ['college-savings-goal', 'compound-interest', '529-state-deduction'],
  examples: [
    // 1000 * 1.07^18 = 3,379.93; no contributions, so growth = 2,379.93
    { values: { seed: 1000, contrib: 0, rate: 7, years: 18, infl: 0 }, expect: { balance: 3379.93, contributed: 1000, growth: 2379.93, real: 3379.93 }, tolerance: 0.01 },
    // iterate B = B*1.07 + 2000 from 1000 for 18 years = 71,377.997; contributed = 1000 + 36000 = 37000; growth = 34,377.997
    { values: { seed: 1000, contrib: 2000, rate: 7, years: 18, infl: 0 }, expect: { balance: 71378.0, contributed: 37000, growth: 34378.0, real: 71378.0 }, tolerance: 0.01 },
  ],
});
