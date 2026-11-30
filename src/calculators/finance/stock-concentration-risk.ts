import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'stock-concentration-risk',
  title: 'Stock Concentration Risk Calculator',
  category: 'finance',
  description: 'See what a drop in one stock or your employer shares does to your whole portfolio, and how much to sell to get under your target share.',
  keywords: ['stock concentration risk', 'concentrated stock position calculator', 'employer stock risk', 'single stock portfolio risk', 'how much company stock is too much'],
  updated: '2026-11-30',
  popular: false,
  inputs: [
    { id: 'stock', label: 'Value of the single stock or employer shares', type: 'number', prefix: '$', default: 60000, min: 0, step: 1000, info: 'Current market value of the one holding you are worried about.' },
    { id: 'other', label: 'Value of everything else invested', type: 'number', prefix: '$', default: 140000, min: 0, step: 1000, info: 'All your other investments combined.' },
    { id: 'drop', label: 'Assumed drop in that stock', type: 'number', suffix: '%', default: 50, min: 0, max: 100, step: 5, info: 'A what-if, not a prediction.' },
    { id: 'target', label: 'Target maximum share', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 1, info: 'The most you want that one stock to be of your portfolio.' },
  ],
  outputs: [
    { id: 'lossPct', label: 'Portfolio loss', format: 'percent', primary: true, info: 'The dollar loss as a share of the whole portfolio.' },
    { id: 'share', label: 'Share of portfolio in this stock', format: 'percent', info: 'Stock value divided by total invested.' },
    { id: 'loss', label: 'Dollar loss', format: 'currency', info: 'Stock value times the assumed drop.' },
    { id: 'after', label: 'Portfolio value after the drop', format: 'currency', info: 'Total value minus the dollar loss.' },
    { id: 'sell', label: 'To sell to reach your target share', format: 'currency', info: 'Before any tax on the sale.' },
  ],
  compute: (v) => {
    const stock = num(v.stock);
    const other = num(v.other);
    const drop = num(v.drop);
    const target = num(v.target);
    if (stock === null || other === null || drop === null || target === null) return { lossPct: null };
    if (stock < 0 || other < 0) return { lossPct: null, error: 'Values cannot be negative.' };
    if (drop < 0 || drop > 100 || target < 0 || target > 100) return { lossPct: null, error: 'Enter percentages between 0 and 100.' };
    const total = stock + other;
    if (total <= 0) return { lossPct: null, error: 'Enter a value above zero for the stock or the rest of your portfolio.' };
    const share = (stock / total) * 100;
    const loss = (stock * drop) / 100;
    const lossPct = (loss / total) * 100;
    const sell = Math.max(0, stock - (target / 100) * total);
    return {
      lossPct,
      share,
      loss,
      after: total - loss,
      sell,
      tone: lossPct >= 10 ? 'bad' : lossPct >= 5 ? 'warn' : 'ok',
      badge: share > target ? `${+share.toFixed(1)}% in one stock` : 'Within your target',
      chart: {
        type: 'bar',
        title: 'Portfolio value: now vs after the drop',
        categories: ['Now', 'After the drop'],
        series: [
          { name: 'This stock', values: [stock, stock - loss] },
          { name: 'Everything else', values: [other, other] },
        ],
        stacked: true,
        format: { format: 'currency', precision: 0 },
      },
      steps: [
        `Total = ${money(stock, 0)} + ${money(other, 0)} = ${money(total, 0)}; the stock is ${+share.toFixed(1)}% of it`,
        `Loss = ${money(stock, 0)} × ${drop}% = ${money(loss, 0)}, which is ${+lossPct.toFixed(1)}% of the portfolio`,
        `To sell = ${money(stock, 0)} − ${target}% × ${money(total, 0)} = ${money(sell, 0)}`,
      ],
      note: 'This is arithmetic, not advice. Selling in a taxable account can trigger capital gains tax, which is not included, and the drop is a what-if, not a forecast.',
    } as never;
  },
  content: {
    formula: [
      'Share = stock ÷ (stock + everything else)',
      'Dollar loss = stock × drop; portfolio loss % = loss ÷ total',
      'To sell = max(0, stock − target share × total)',
    ],
    body: [
      'When one stock, often your employer\'s, is a big slice of your portfolio, its bad year becomes your bad year. A 50% fall in a stock that is 30% of your portfolio costs you 15% of everything.',
      'With $60,000 in one stock and $140,000 elsewhere, the total is $200,000 and the stock is 30% of it. A 50% drop loses $30,000, leaving $170,000, a 15% portfolio loss. To get that stock down to 10% you would sell $60,000 − 10% × $200,000 = $40,000.',
      'Selling in a taxable account can trigger capital gains tax, and employer shares may have other rules. This page does arithmetic only and gives no tax or investment advice.',
    ],
    faq: [
      { q: 'How much does a drop in one stock hurt my portfolio?', a: 'Multiply the stock\'s share of your portfolio by the drop. At 30% of the portfolio, a 50% fall is a 15% portfolio loss, or $30,000 on the default $200,000.' },
      { q: 'How much should I sell to reach my target share?', a: 'The calculator shows stock value minus target share times total value. With the defaults and a 10% target, that is $40,000. It shows zero if you are already at or under target.' },
      { q: 'Does this include tax on selling?', a: 'No. Selling at a gain can trigger capital gains tax, which is not included. See the related tax pages.' },
      { q: 'What counts as everything else?', a: 'All your other investments, such as funds in brokerage and retirement accounts. Leave out your home and other assets you do not want to count.' },
    ],
    sources: [
      { label: 'Diversification (Investor.gov, SEC)', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/diversification' },
      { label: 'Concentrated stock positions (FINRA)', url: 'https://www.finra.org/investors/insights/concentrated-stock-positions' },
    ],
  },
  related: ['portfolio-rebalance', 'rsu-tax', 'loss-recovery', 'tax-loss-harvesting', 'tax-lot-sale-methods', 'capital-gains-tax'],
  examples: [
    // total 200,000; share 30%; loss 60,000*0.5 = 30,000 (15%); after 170,000; sell 60,000 - 0.10*200,000 = 40,000
    { values: { stock: 60000, other: 140000, drop: 50, target: 10 }, expect: { share: 30, loss: 30000, lossPct: 15, after: 170000, sell: 40000 }, tolerance: 0.01 },
    // total 200,000; share 10%; loss 20,000 (10%); sell max(0, 20,000 - 20,000) = 0
    { values: { stock: 20000, other: 180000, drop: 100, target: 10 }, expect: { share: 10, loss: 20000, lossPct: 10, after: 180000, sell: 0 }, tolerance: 0.01 },
  ],
});
