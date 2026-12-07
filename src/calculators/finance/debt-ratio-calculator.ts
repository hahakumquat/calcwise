import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'debt-ratio-calculator',
  title: 'Debt Ratio Calculator',
  category: 'finance',
  description: 'Calculate the debt ratio from total liabilities and total assets to see what share of a company or household balance sheet is financed by debt.',
  keywords: ['debt ratio calculator', 'debt ratio formula', 'total liabilities to total assets', 'leverage ratio', 'debt to asset ratio'],
  updated: '2026-12-07',
  inputs: [
    { id: 'liab', label: 'Total liabilities', type: 'number', default: 300000, min: 0, step: 1000, prefix: '$', info: 'Everything owed: short-term and long-term.' },
    { id: 'assets', label: 'Total assets', type: 'number', default: 500000, min: 0, step: 1000, prefix: '$', info: 'Everything owned, from the balance sheet.' },
  ],
  outputs: [
    { id: 'ratio', label: 'Debt ratio', format: 'percent', precision: 1, primary: true, info: 'Total liabilities ÷ total assets.' },
    { id: 'net', label: 'Net worth (assets − liabilities)', format: 'currency', precision: 0, info: 'What is left if every liability were paid from assets.' },
  ],
  compute: (v) => {
    const liab = num(v.liab), assets = num(v.assets);
    if (liab === null || assets === null) return { ratio: null };
    if (liab < 0) return { ratio: null, error: 'Total liabilities cannot be negative.' };
    if (assets <= 0) return { ratio: null, error: 'Total assets must be above $0.' };
    const ratio = liab / assets;
    const net = assets - liab;
    return {
      ratio,
      net,
      tone: ratio <= 0.6 ? 'good' : 'ok',
      badge: ratio <= 0.6 ? 'At or below 60%' : 'Above 60%',
      note: `$${fmt(liab)} of liabilities against $${fmt(assets)} of assets is a debt ratio of ${fmt(+(ratio * 100).toFixed(2))}%. Healthy levels vary a lot by industry, so compare with similar businesses. The 60% marker is a rough yardstick only.`,
      chart: {
        type: 'bar',
        title: 'Liabilities vs net worth ($)',
        categories: ['Liabilities', 'Net worth'],
        series: [{ name: 'Dollars', values: [liab, net] }],
        format: { format: 'currency', precision: 0 },
      },
      steps: [
        `Debt ratio = $${fmt(liab)} ÷ $${fmt(assets)} = ${fmt(+(ratio * 100).toFixed(4))}%`,
        `Net worth = $${fmt(assets)} − $${fmt(liab)} = $${fmt(net)}`,
      ],
    };
  },
  content: {
    formula: ['Debt ratio = total liabilities ÷ total assets'],
    body: [
      'The debt ratio shows what fraction of everything owned is financed by borrowing and other liabilities. Above 100% means liabilities exceed assets.',
      'Enter total liabilities and total assets. It works for a company balance sheet or a personal one. It is closely related to the equity multiplier and debt-to-equity ratio. This is not financial advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Liabilities of $300,000 and assets of $500,000 give a debt ratio of 60% and a net worth of $200,000. Liabilities of $120,000 on $400,000 of assets give 30% and $280,000.'],
      },
    ],
    faq: [
      { q: 'What is the debt ratio for $300,000 of liabilities and $500,000 of assets?', a: '60%: 300,000 ÷ 500,000.' },
      { q: 'What is a good debt ratio?', a: 'Lower is generally safer. Many analysts treat under about 40% as conservative and over 60% as heavily leveraged, but it varies by industry.' },
      { q: 'Can it be above 100%?', a: 'Yes. That means liabilities exceed assets and net worth is negative.' },
      { q: 'How is it different from debt-to-equity?', a: 'Debt-to-equity divides liabilities by equity instead of assets. A 60% debt ratio equals a debt-to-equity of 1.5.' },
      { q: 'Does it work for personal finances?', a: 'Yes. Use your total debts and total assets to see how much of what you own is financed by borrowing.' },
    ],
    sources: [
      { label: 'Debt ratio (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Debt_ratio' },
      { label: 'Investopedia: Debt ratio', url: 'https://www.investopedia.com/terms/d/debtratio.asp' },
    ],
  },
  related: ['debt-to-equity-ratio', 'equity-multiplier', 'roa-calculator', 'current-ratio-calculator'],
  examples: [
    // 300000/500000 = 0.6; net 200000
    { values: { liab: 300000, assets: 500000 }, expect: { ratio: 0.6, net: 200000 }, tolerance: 1e-9 },
    // 120000/400000 = 0.3; net 280000
    { values: { liab: 120000, assets: 400000 }, expect: { ratio: 0.3, net: 280000 }, tolerance: 1e-9 },
  ],
});
