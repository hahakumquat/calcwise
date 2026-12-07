import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'roic-calculator',
  title: 'ROIC Calculator (Return on Invested Capital)',
  category: 'finance',
  description: 'Calculate return on invested capital from operating income, tax rate, debt, equity and cash, and see NOPAT and invested capital.',
  keywords: ['roic calculator', 'return on invested capital', 'roic formula', 'nopat calculator', 'invested capital'],
  updated: '2026-12-07',
  inputs: [
    { id: 'ebit', label: 'Operating income (EBIT)', type: 'number', default: 200000, step: 1000, prefix: '$', info: 'Earnings before interest and taxes for the year.' },
    { id: 'tax', label: 'Tax rate', type: 'number', default: 25, min: 0, max: 100, step: 0.5, suffix: '%', info: 'Effective or statutory tax rate on operating profit.' },
    { id: 'debt', label: 'Debt', type: 'number', default: 600000, min: 0, step: 1000, prefix: '$', info: 'Interest-bearing debt, including lease debt if you count it.' },
    { id: 'equity', label: 'Shareholders\' equity', type: 'number', default: 900000, min: 0, step: 1000, prefix: '$', info: 'Book value of equity.' },
    { id: 'cash', label: 'Cash and equivalents', type: 'number', default: 100000, min: 0, step: 1000, prefix: '$', info: 'Surplus cash, subtracted from invested capital.' },
  ],
  outputs: [
    { id: 'roic', label: 'ROIC', format: 'percent', precision: 2, primary: true, info: 'NOPAT ÷ invested capital.' },
    { id: 'nopat', label: 'NOPAT', format: 'currency', precision: 0, info: 'Net operating profit after tax: EBIT × (1 − tax rate).' },
    { id: 'capital', label: 'Invested capital', format: 'currency', precision: 0, info: 'Debt + equity − cash.' },
  ],
  compute: (v) => {
    const ebit = num(v.ebit), tax = num(v.tax), debt = num(v.debt), equity = num(v.equity), cash = num(v.cash);
    if (ebit === null || tax === null || debt === null || equity === null || cash === null) return { roic: null };
    if (tax < 0 || tax > 100) return { roic: null, error: 'Tax rate must be between 0% and 100%.' };
    const capital = debt + equity - cash;
    if (capital <= 0) return { roic: null, error: 'Invested capital (debt + equity − cash) must be above $0.' };
    const nopat = ebit * (1 - tax / 100);
    const roic = nopat / capital;
    return {
      roic,
      nopat,
      capital,
      tone: roic > 0.1 ? 'good' : 'ok',
      badge: roic > 0.1 ? 'Above a 10% yardstick' : 'At or below a 10% yardstick',
      note: `After-tax operating profit of $${fmt(Math.round(nopat))} on $${fmt(Math.round(capital))} of invested capital is a ROIC of ${fmt(+(roic * 100).toFixed(2))}%. Compare it with the cost of capital: returns above it create value.`,
      chart: {
        type: 'bar',
        title: 'NOPAT vs invested capital ($)',
        categories: ['NOPAT', 'Invested capital'],
        series: [{ name: 'Dollars', values: [Math.round(nopat), Math.round(capital)] }],
        format: { format: 'currency', precision: 0 },
      },
      steps: [
        `NOPAT = $${fmt(ebit)} × (1 − ${fmt(tax)}%) = $${fmt(+nopat.toFixed(2))}`,
        `Invested capital = $${fmt(debt)} + $${fmt(equity)} − $${fmt(cash)} = $${fmt(capital)}`,
        `ROIC = $${fmt(+nopat.toFixed(2))} ÷ $${fmt(capital)} = ${fmt(+(roic * 100).toFixed(4))}%`,
      ],
    };
  },
  content: {
    formula: ['NOPAT = EBIT × (1 − tax rate)', 'Invested capital = debt + equity − cash', 'ROIC = NOPAT ÷ invested capital'],
    body: [
      'Return on invested capital shows how much after-tax operating profit a business earns on the money investors and lenders have put into it. It is often compared with the weighted average cost of capital.',
      'Definitions vary: some analysts do not subtract cash, or use average capital over the year. This calculator uses year-end debt plus equity minus cash. The 10% marker is a rough yardstick only, and this is not investment advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['EBIT $200,000 at a 25% tax rate gives NOPAT of $150,000. Debt $600,000 plus equity $900,000 minus cash $100,000 is $1,400,000 of invested capital. ROIC = 150,000 ÷ 1,400,000 = 10.71%. With EBIT $50, 20% tax, debt $100, equity $200 and no cash, NOPAT is $40 on $300, or 13.33%.'],
      },
    ],
    faq: [
      { q: 'What is ROIC for EBIT $200,000, 25% tax and $1.4M invested capital?', a: 'NOPAT is $150,000, so ROIC is 150,000 ÷ 1,400,000 = 10.71%.' },
      { q: 'What is a good ROIC?', a: 'One above the company\'s cost of capital, often 8% to 10% or more, though it varies by industry.' },
      { q: 'Why subtract cash?', a: 'Idle cash does not drive operating profit, so many analysts exclude it. Set cash to 0 to include it.' },
      { q: 'How is ROIC different from ROE?', a: 'ROE uses net income over equity only. ROIC uses operating profit after tax over debt plus equity, so it is not affected by how the business is financed.' },
      { q: 'Can I use average capital?', a: 'Yes. Enter the average of the opening and closing debt, equity and cash if you prefer that version.' },
    ],
    sources: [
      { label: 'Return on invested capital (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Return_on_invested_capital' },
      { label: 'Investopedia: Return on invested capital', url: 'https://www.investopedia.com/terms/r/returnoninvestmentcapital.asp' },
    ],
  },
  related: ['roe-calculator', 'roa-calculator', 'wacc-calculator', 'ebitda-calculator'],
  examples: [
    // NOPAT 150000; capital 1400000; 150000/1400000
    { values: { ebit: 200000, tax: 25, debt: 600000, equity: 900000, cash: 100000 }, expect: { roic: 150000 / 1400000, nopat: 150000, capital: 1400000 }, tolerance: 1e-9 },
    // NOPAT 40; capital 300; 40/300
    { values: { ebit: 50, tax: 20, debt: 100, equity: 200, cash: 0 }, expect: { roic: 40 / 300, nopat: 40, capital: 300 }, tolerance: 1e-9 },
  ],
});
