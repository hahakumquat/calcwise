import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'price-to-sales-ratio',
  title: 'Price-to-Sales (P/S) Ratio Calculator',
  category: 'finance',
  description: 'Work out a company’s price-to-sales ratio from share price, shares and revenue. Add debt and cash to get enterprise value and EV/Sales. Not investment advice.',
  keywords: ['price to sales ratio calculator', 'p/s ratio calculator', 'ev to sales calculator', 'market cap calculator', 'price to sales formula'],
  updated: '2026-12-06',
  inputs: [
    { id: 'price', label: 'Share price', type: 'number', prefix: '$', default: 48, min: 0, max: 1e7, step: 0.01, info: 'Current price of one share.' },
    { id: 'shares', label: 'Shares outstanding (millions)', type: 'number', default: 250, min: 0, max: 1e6, step: 1, info: 'From the latest filing, in millions.' },
    { id: 'revenue', label: 'Annual revenue ($ millions)', type: 'number', default: 4000, min: 0, max: 1e8, step: 10, info: 'Trailing twelve months of sales, in millions.' },
    { id: 'debt', label: 'Total debt ($ millions, optional)', type: 'number', default: 2000, min: 0, max: 1e8, step: 10, info: 'Borrowings, in millions. Used for enterprise value.' },
    { id: 'cash', label: 'Cash ($ millions, optional)', type: 'number', default: 500, min: 0, max: 1e8, step: 10, info: 'Cash and equivalents, in millions.' },
  ],
  outputs: [
    { id: 'ps', label: 'Price-to-sales (P/S)', format: 'number', precision: 2, primary: true, info: 'Market cap ÷ revenue.' },
    { id: 'mcap', label: 'Market cap ($ millions)', format: 'number', precision: 0, info: 'Share price × shares outstanding.' },
    { id: 'ev', label: 'Enterprise value ($ millions)', format: 'number', precision: 0, info: 'Market cap + debt − cash.' },
    { id: 'evs', label: 'EV/Sales', format: 'number', precision: 3, info: 'Enterprise value ÷ revenue.' },
  ],
  compute: (v) => {
    const p = num(v.price), s = num(v.shares), r = num(v.revenue), d = num(v.debt) ?? 0, c = num(v.cash) ?? 0;
    if (p === null || s === null || r === null) return { ps: null };
    if (p < 0 || s <= 0 || r <= 0 || d < 0 || c < 0) return { ps: null, error: 'Enter a positive share count and revenue, and no negative amounts.' };
    const mcap = p * s, ps = mcap / r, ev = mcap + d - c, evs = ev / r;
    return {
      ps, mcap, ev, evs,
      chart: { type: 'bar' as const, title: 'Market cap vs enterprise value vs revenue ($M)', categories: ['Market cap', 'Enterprise value', 'Revenue'], series: [{ name: '$ millions', values: [mcap, ev, r] }] },
      steps: [
        `Market cap = $${fmt(p)} × ${fmt(s, 0)}M = $${fmt(mcap, 0)}M`,
        `P/S = $${fmt(mcap, 0)}M ÷ $${fmt(r, 0)}M = ${fmt(ps)}`,
        `EV = $${fmt(mcap, 0)}M + $${fmt(d, 0)}M − $${fmt(c, 0)}M = $${fmt(ev, 0)}M`,
        `EV/Sales = $${fmt(ev, 0)}M ÷ $${fmt(r, 0)}M = ${fmt(evs, 3)}`,
      ],
    };
  },
  content: {
    formula: ['P/S = (share price × shares outstanding) ÷ annual revenue. EV/Sales = (market cap + debt − cash) ÷ annual revenue.'],
    body: [
      'The price-to-sales ratio shows how many dollars investors pay for each dollar of a company’s yearly revenue. It is handy for firms with thin or negative profits, where the P/E ratio does not work.',
      'P/S ignores profit and debt. EV/Sales adds debt and subtracts cash, so it compares companies with different balance sheets more fairly. This is a study tool, not investment advice. Everything runs in your browser.',
    ],
    faq: [
      { q: 'What is the P/S for a $48 share, 250 million shares and $4 billion revenue?', a: 'Market cap = 48 × 250M = $12,000M. P/S = 12,000 ÷ 4,000 = 3.00.' },
      { q: 'What is the EV/Sales with $2 billion debt and $0.5 billion cash?', a: 'EV = 12,000 + 2,000 − 500 = $13,500M, so EV/Sales = 13,500 ÷ 4,000 = 3.375.' },
      { q: 'What is a good P/S ratio?', a: 'There is no single answer. Typical levels differ a lot by industry and growth rate, so compare with similar companies.' },
      { q: 'Does it work for loss-making companies?', a: 'Yes, because revenue is used instead of profit. It says nothing about whether the company will become profitable.' },
    ],
    sources: [{ label: 'Investor.gov, Price-to-sales ratio glossary', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary' }],
  },
  related: ['pe-ratio-calculator', 'ebitda-calculator', 'gordon-growth-model', 'break-even', 'price-to-rent-ratio'],
  examples: [
    { values: { price: 48, shares: 250, revenue: 4000, debt: 2000, cash: 500 }, expect: { ps: 3, mcap: 12000, ev: 13500, evs: 3.375 }, tolerance: 1e-9 },
    { values: { price: 10, shares: 100, revenue: 500, debt: 0, cash: 0 }, expect: { ps: 2, ev: 1000, evs: 2 }, tolerance: 1e-9 },
  ],
});
