import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'cash-ratio-calculator',
  title: 'Cash Ratio Calculator',
  category: 'finance',
  description: 'Calculate the cash ratio from cash, cash equivalents and current liabilities to see if a company could pay short-term debts from cash alone.',
  keywords: ['cash ratio calculator', 'cash ratio formula', 'liquidity ratio', 'cash to current liabilities', 'cash and equivalents ratio'],
  updated: '2026-12-07',
  inputs: [
    { id: 'cash', label: 'Cash and cash equivalents', type: 'number', default: 80000, min: 0, step: 1000, prefix: '$', info: 'Cash plus near-cash holdings such as treasury bills.' },
    { id: 'cl', label: 'Current liabilities', type: 'number', default: 100000, min: 0, step: 1000, prefix: '$', info: 'Debts and bills due within a year.' },
  ],
  outputs: [
    { id: 'ratio', label: 'Cash ratio', format: 'number', precision: 2, primary: true, info: 'Cash and equivalents ÷ current liabilities.' },
    { id: 'gap', label: 'Cash surplus or shortfall', format: 'currency', precision: 0, info: 'Cash minus current liabilities. Negative means cash alone would not cover them.' },
  ],
  compute: (v) => {
    const cash = num(v.cash), cl = num(v.cl);
    if (cash === null || cl === null) return { ratio: null };
    if (cash < 0) return { ratio: null, error: 'Cash cannot be negative.' };
    if (cl <= 0) return { ratio: null, error: 'Current liabilities must be above $0.' };
    const ratio = cash / cl;
    const gap = cash - cl;
    return {
      ratio,
      gap,
      tone: ratio >= 1 ? 'good' : 'ok',
      badge: ratio >= 1 ? 'Cash covers current liabilities' : 'Cash does not cover current liabilities',
      note: `$${fmt(cash)} of cash against $${fmt(cl)} of current liabilities is a cash ratio of ${fmt(+ratio.toFixed(3))}. Most firms run below 1 on purpose, since idle cash earns little.`,
      chart: {
        type: 'bar',
        title: 'Cash vs current liabilities ($)',
        categories: ['Cash', 'Current liabilities'],
        series: [{ name: 'Dollars', values: [cash, cl] }],
        format: { format: 'currency', precision: 0 },
      },
      steps: [
        `Cash ratio = $${fmt(cash)} ÷ $${fmt(cl)} = ${fmt(+ratio.toFixed(4))}`,
        `Surplus or shortfall = $${fmt(cash)} − $${fmt(cl)} = $${fmt(gap)}`,
      ],
    };
  },
  content: {
    formula: ['Cash ratio = (cash + cash equivalents) ÷ current liabilities'],
    body: [
      'The cash ratio is the strictest liquidity test. It counts only cash and near-cash assets against liabilities due within a year, ignoring receivables and inventory.',
      'Enter cash and equivalents and current liabilities from the balance sheet. A ratio of 1 or more means cash alone could pay everything due soon, but a lower ratio is normal and not a warning by itself. This is not investment advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Cash of $80,000 against current liabilities of $100,000 gives 0.80, a shortfall of $20,000. Cash of $150,000 against $100,000 gives 1.50 and a surplus of $50,000.'],
      },
    ],
    faq: [
      { q: 'What is the cash ratio for $80,000 cash and $100,000 current liabilities?', a: '0.80: 80,000 ÷ 100,000.' },
      { q: 'What is a good cash ratio?', a: 'Above 1 is very safe, but most healthy firms sit lower. Compare with peers in the same industry.' },
      { q: 'How does it differ from the current and quick ratios?', a: 'The current ratio counts all current assets, the quick ratio drops inventory, and the cash ratio keeps only cash and equivalents.' },
      { q: 'What counts as a cash equivalent?', a: 'Very liquid, short-term holdings such as money market funds and treasury bills.' },
      { q: 'Can a cash ratio be too high?', a: 'Possibly. Holding far more cash than needed can mean the money is not being put to work.' },
    ],
    sources: [
      { label: 'Cash ratio (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cash_ratio' },
      { label: 'Investopedia: Cash ratio', url: 'https://www.investopedia.com/terms/c/cash-ratio.asp' },
    ],
  },
  related: ['current-ratio-calculator', 'quick-ratio-calculator', 'working-capital-calculator', 'debt-to-equity-ratio'],
  examples: [
    // 80000/100000 = 0.8; gap -20000
    { values: { cash: 80000, cl: 100000 }, expect: { ratio: 0.8, gap: -20000 }, tolerance: 1e-9 },
    // 150000/100000 = 1.5; gap 50000
    { values: { cash: 150000, cl: 100000 }, expect: { ratio: 1.5, gap: 50000 }, tolerance: 1e-9 },
  ],
});
