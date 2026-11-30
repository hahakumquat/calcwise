import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8];
const DEFAULTS = [
  { bal: 5000, rate: 22, min: 150 },
  { bal: 12000, rate: 6.5, min: 240 },
  { bal: 3000, rate: 29.99, min: 90 },
];
const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

const debtInputs = SLOTS.flatMap((n) => {
  const d = DEFAULTS[n - 1];
  const optional = n > 1;
  const tail = n > 3 ? ' Leave blank if you have fewer debts.' : '';
  return [
    { id: `b${n}`, label: `Debt ${n} balance`, type: 'number' as const, prefix: '$', min: 0, optional, ...(d ? { default: d.bal } : {}), info: `What you owe on debt ${n} today.${tail}` },
    { id: `r${n}`, label: `Debt ${n} interest rate`, type: 'number' as const, suffix: '%', min: 0, step: 0.01, optional, ...(d ? { default: d.rate } : {}), info: `Annual interest rate on debt ${n}, from your statement.` },
    { id: `m${n}`, label: `Debt ${n} monthly minimum (optional)`, type: 'number' as const, prefix: '$', min: 0, optional: true, ...(d ? { default: d.min } : {}), info: `The smallest monthly payment debt ${n} requires. Only used to total your minimums.` },
  ];
});

export default defineCalculator({
  slug: 'weighted-average-interest-rate',
  title: 'Weighted Average Interest Rate Calculator',
  seoTitle: 'Weighted Average Interest Rate Calculator',
  metaDescription: 'Blend up to 8 debts, cards or student loans into one weighted average interest rate, with yearly and monthly interest and your most expensive debt.',
  category: 'finance',
  description: 'Combine several debts or student loans into one weighted average interest rate, the benchmark for judging any consolidation offer.',
  keywords: ['weighted average interest rate', 'blended interest rate', 'student loan weighted average', 'consolidation interest rate', 'average interest rate on debts'],
  updated: '2026-11-30',
  popular: false,
  inputs: [...debtInputs],
  outputs: [
    { id: 'rate', label: 'Weighted average rate', format: 'percent', precision: 3, primary: true, info: 'Total yearly interest divided by total balance: the single rate that costs the same as all your debts together.' },
    { id: 'balance', label: 'Total balance', format: 'currency', info: 'All your debts added together.' },
    { id: 'yearly', label: 'Interest per year', format: 'currency', info: 'Sum of balance times rate for each debt, at today\'s balances.' },
    { id: 'monthly', label: 'Interest per month', format: 'currency', info: 'Yearly interest divided by 12.' },
    { id: 'minimums', label: 'Total monthly minimums', format: 'currency', info: 'The minimum payments you entered, added together.' },
    { id: 'worst', label: 'Most expensive debt', format: 'text', info: 'The debt with the highest rate.' },
  ],
  compute: (v) => {
    const none = { rate: null };
    const rows: { n: number; bal: number; rate: number; min: number }[] = [];
    for (const n of SLOTS) {
      const bal = num(v[`b${n}`]);
      const rate = num(v[`r${n}`]);
      const min = num(v[`m${n}`]) ?? 0;
      if ((bal === null || bal === 0) && rate === null) continue;
      if (bal === null || bal < 0) return { ...none, error: `Enter a balance above zero for debt ${n}, or clear its rate.` };
      if (bal === 0) continue;
      if (rate === null || rate < 0) return { ...none, error: `Enter the interest rate for debt ${n} (0 if it has none).` };
      rows.push({ n, bal, rate, min: Math.max(0, min) });
    }
    if (!rows.length) return none;
    const balance = rows.reduce((s, r) => s + r.bal, 0);
    const yearly = rows.reduce((s, r) => s + (r.bal * r.rate) / 100, 0);
    const rate = yearly / balance;
    const minimums = rows.reduce((s, r) => s + r.min, 0);
    const worstRow = rows.reduce((a, b) => (b.rate > a.rate ? b : a));
    const worst = `Debt ${worstRow.n} at ${fmt(worstRow.rate)}%`;
    const tone = rate <= 0.07 ? 'good' : rate <= 0.12 ? 'ok' : rate <= 0.2 ? 'warn' : 'bad';
    return {
      rate,
      balance,
      yearly,
      monthly: yearly / 12,
      minimums,
      worst,
      tone,
      badge: `${fmt(rate * 100, 2)}% blended`,
      note: `Your ${rows.length} debt${rows.length === 1 ? '' : 's'} total ${money(balance)} and cost ${money(yearly)} a year in interest, a weighted average of ${fmt(rate * 100, 3)}%. A consolidation offer with a lower rate cuts your cost only if it does not stretch the term much.`,
      chart: {
        type: 'bar' as const,
        title: 'Yearly interest by debt',
        categories: rows.map((r) => `Debt ${r.n}`),
        yFormat: CURRENCY,
        series: [{ name: 'Interest per year', values: rows.map((r) => (r.bal * r.rate) / 100) }],
      },
      steps: [
        ...rows.map((r) => `Debt ${r.n}: ${money(r.bal)} × ${fmt(r.rate)}% = ${money((r.bal * r.rate) / 100)} a year`),
        `Total balance ${money(balance)}; yearly interest ${money(yearly)}`,
        `Weighted rate = ${money(yearly)} ÷ ${money(balance)} = ${fmt(rate * 100, 4)}%`,
      ],
    };
  },
  content: {
    formula: [
      'Weighted rate = Σ (balance × rate) ÷ Σ balance',
      'Interest per year = Σ (balance × rate ÷ 100); per month = that ÷ 12',
    ],
    body: [
      'A weighted average interest rate gives each debt a say in proportion to its size. A $12,000 loan at 6.5% matters far more than a $3,000 card at 30%, and the weighted rate reflects that. It is the single number to compare against a consolidation or refinance offer.',
      'Example: $5,000 at 22%, $12,000 at 6.5% and $3,000 at 29.99%. The balance is $20,000 and the yearly interest is $1,100 + $780 + $899.70 = $2,779.70, so the weighted rate is 13.8985% and the monthly interest is $231.64. Student loans of $20,000 at 4.5%, $15,000 at 6.8% and $10,000 at 3.4% total $45,000 and cost $2,260 a year, a weighted rate of 5.022%.',
      'This uses today\'s balances and simple annual rates. It does not model payoff over time or fees. Check any lender or servicer for how a consolidation rate would actually be set. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do you calculate a weighted average interest rate?', a: 'Multiply each balance by its rate, add those amounts up, and divide by the total balance. For $5,000 at 22%, $12,000 at 6.5% and $3,000 at 29.99%, that is $2,779.70 ÷ $20,000 = 13.8985%.' },
      { q: 'Why not just average the rates?', a: 'A simple average treats a small card the same as a large loan. The three rates above average 19.5%, which overstates what you pay, because most of the money is at 6.5%.' },
      { q: 'What is the weighted rate for the student loan example?', a: '$20,000 at 4.5%, $15,000 at 6.8% and $10,000 at 3.4% total $45,000 with $2,260 of interest a year, so the weighted rate is 5.022%.' },
      { q: 'How should I use it with a consolidation offer?', a: 'Compare the offer\'s rate with your weighted rate. A lower rate saves money only if the new term is not much longer, because a longer term can raise total interest even at a lower rate.' },
      { q: 'Does the monthly minimum change the result?', a: 'No. Minimums are only added up for reference. The weighted rate depends on balances and rates.' },
    ],
    sources: [
      { label: 'CFPB: What should I consider before consolidating my debts?', url: 'https://www.consumerfinance.gov/ask-cfpb/' },
    ],
  },
  related: ['debt-consolidation', 'debt-payoff-planner', 'student-loan-refinance'],
  examples: [
    // 5000*22% = 1100; 12000*6.5% = 780; 3000*29.99% = 899.70; yearly 2779.70; /20000 = .138985; /12 = 231.6417; mins 480
    { values: { b1: 5000, r1: 22, m1: 150, b2: 12000, r2: 6.5, m2: 240, b3: 3000, r3: 29.99, m3: 90 }, expect: { rate: 0.138985, balance: 20000, yearly: 2779.7, monthly: 231.64, minimums: 480, worst: 'Debt 3 at 29.99%' }, tolerance: 0.0001 },
    // 900 + 1020 + 340 = 2260; /45000 = .0502222
    { values: { b1: 20000, r1: 4.5, m1: null, b2: 15000, r2: 6.8, m2: null, b3: 10000, r3: 3.4, m3: null }, expect: { rate: 0.0502222, balance: 45000, yearly: 2260, minimums: 0, worst: 'Debt 2 at 6.8%' }, tolerance: 0.0001 },
  ],
});
