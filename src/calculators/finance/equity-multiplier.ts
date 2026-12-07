import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'equity-multiplier',
  title: 'Equity Multiplier Calculator',
  category: 'finance',
  description: 'Calculate the equity multiplier from total assets and shareholders\' equity to see how much of a company is financed by debt.',
  keywords: ['equity multiplier calculator', 'equity multiplier formula', 'financial leverage ratio', 'total assets to equity', 'dupont leverage'],
  updated: '2026-12-07',
  inputs: [
    { id: 'assets', label: 'Total assets', type: 'number', default: 500000, min: 0, step: 1000, prefix: '$', info: 'Total assets from the balance sheet.' },
    { id: 'equity', label: 'Shareholders\' equity', type: 'number', default: 200000, step: 1000, prefix: '$', info: 'Total equity from the balance sheet.' },
  ],
  outputs: [
    { id: 'em', label: 'Equity multiplier', format: 'number', precision: 2, primary: true, info: 'Total assets ÷ equity.' },
    { id: 'debtshare', label: 'Share of assets financed by debt', format: 'percent', precision: 1, info: '1 − equity ÷ assets, assuming all non-equity funding counts as debt.' },
  ],
  compute: (v) => {
    const assets = num(v.assets), equity = num(v.equity);
    if (assets === null || equity === null) return { em: null };
    if (assets <= 0) return { em: null, error: 'Total assets must be above $0.' };
    if (equity <= 0) return { em: null, error: 'Equity must be above $0 for the multiplier to be meaningful.' };
    const em = assets / equity;
    const debtshare = 1 - equity / assets;
    return {
      em,
      debtshare,
      tone: em <= 2 ? 'good' : 'ok',
      badge: em <= 2 ? 'Modest leverage' : 'Leveraged',
      note: `Assets of $${fmt(assets)} on $${fmt(equity)} of equity give an equity multiplier of ${fmt(+em.toFixed(3))}: about ${fmt(+(debtshare * 100).toFixed(1))}% of assets are funded by liabilities rather than equity.`,
      chart: {
        type: 'bar',
        title: 'How assets are funded ($)',
        categories: ['Equity', 'Liabilities'],
        series: [{ name: 'Dollars', values: [equity, +(assets - equity).toFixed(2)] }],
        format: { format: 'currency', precision: 0 },
      },
      steps: [
        `Equity multiplier = $${fmt(assets)} ÷ $${fmt(equity)} = ${fmt(+em.toFixed(4))}`,
        `Funded by liabilities = 1 − $${fmt(equity)} ÷ $${fmt(assets)} = ${fmt(+(debtshare * 100).toFixed(2))}%`,
      ],
    };
  },
  content: {
    formula: ['Equity multiplier = total assets ÷ shareholders\' equity'],
    body: [
      'The equity multiplier shows how many dollars of assets a company holds for each dollar of equity. A higher number means more of the business is financed with debt and other liabilities.',
      'Enter total assets and equity from the balance sheet. It is the leverage term in the DuPont breakdown of return on equity. What counts as high varies by industry, so compare with similar companies. This is not investment advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Assets of $500,000 and equity of $200,000 give a multiplier of 500,000 ÷ 200,000 = 2.5, with 60% of assets funded by liabilities. Assets of $300,000 and equity of $150,000 give 2.0 and 50%.'],
      },
    ],
    faq: [
      { q: 'What is the equity multiplier for assets of $500,000 and equity of $200,000?', a: '2.5: 500,000 ÷ 200,000 = 2.5.' },
      { q: 'What does a higher equity multiplier mean?', a: 'More of the assets are funded by liabilities, so leverage is higher, which raises both potential return and risk.' },
      { q: 'How does it connect to the debt ratio?', a: 'Debt ratio = 1 − 1 ÷ equity multiplier when all non-equity funding is counted. A multiplier of 2.5 matches 60%.' },
      { q: 'Where does it appear in DuPont analysis?', a: 'ROE = net margin × asset turnover × equity multiplier.' },
      { q: 'Can equity be negative?', a: 'It can in practice, but the multiplier is not meaningful then, so the calculator asks for equity above zero.' },
    ],
    sources: [
      { label: 'Equity multiplier (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Equity_multiplier' },
      { label: 'Investopedia: Equity multiplier', url: 'https://www.investopedia.com/terms/e/equitymultiplier.asp' },
    ],
  },
  related: ['roe-calculator', 'debt-to-equity-ratio', 'asset-turnover-calculator', 'roa-calculator'],
  examples: [
    // 500000/200000 = 2.5; 1-0.4 = 0.6
    { values: { assets: 500000, equity: 200000 }, expect: { em: 2.5, debtshare: 0.6 }, tolerance: 1e-9 },
    // 300000/150000 = 2; 0.5
    { values: { assets: 300000, equity: 150000 }, expect: { em: 2, debtshare: 0.5 }, tolerance: 1e-9 },
  ],
});
