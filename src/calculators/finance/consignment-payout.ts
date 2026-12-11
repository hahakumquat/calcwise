import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { plural } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'consignment-payout',
  title: 'Consignment Payout Calculator',
  category: 'finance',
  description: 'Estimate what you will be paid when you consign clothes or goods, from how many items sell, the markdown and the shop split.',
  keywords: ['consignment payout calculator', 'how much do I get from consignment', 'consignment shop split', 'closet clean out earnings', 'consignment sell-through', 'consignment fee per item'],
  updated: '2026-12-11',
  inputs: [
    { id: 'items', label: 'Items you bring', type: 'number', default: 30, min: 1, step: 1, info: 'How many items the shop accepts and tags.' },
    { id: 'tag', label: 'Average tag price', type: 'number', prefix: '$', default: 45, min: 0, step: 1, info: 'The shop’s starting price on a typical item.' },
    { id: 'sellRate', label: 'Share that sell', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 5, info: 'A guess at the share of items that sell before the consignment period ends. Shops differ.' },
    { id: 'markdown', label: 'Average markdown before sale', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 5, info: 'Many shops cut prices over time. Enter the average discount on items that sell.' },
    { id: 'split', label: 'Your split', type: 'number', suffix: '%', default: 50, min: 0, max: 100, step: 5, info: 'Your share of each sale. Common splits run from about 30% to 60%, but check your shop.' },
    { id: 'fee', label: 'Fee per item', type: 'number', prefix: '$', default: 0, min: 0, step: 0.25, info: 'An intake or tag fee charged per item you bring, if any.' },
  ],
  outputs: [
    { id: 'payout', label: 'Your payout', format: 'currency', primary: true, info: 'Shop sales × your split − fees per item, never below zero.' },
    { id: 'sold', label: 'Items sold', format: 'number', precision: 0, info: 'Items × share that sell, rounded down.' },
    { id: 'salePrice', label: 'Average sale price', format: 'currency', info: 'Tag price × (1 − markdown).' },
    { id: 'sales', label: 'Shop sales total', format: 'currency', info: 'Items sold × average sale price.' },
    { id: 'perItem', label: 'Payout per item brought', format: 'currency', info: 'Payout ÷ items you bring, counting the ones that do not sell.' },
    { id: 'unsold', label: 'Unsold items', format: 'number', precision: 0, info: 'Items you bring minus items sold.' },
  ],
  compute: (v) => {
    const items = num(v.items);
    const tag = num(v.tag);
    const sellRate = num(v.sellRate);
    const markdown = num(v.markdown);
    const split = num(v.split);
    const fee = num(v.fee);
    if (items === null || tag === null || sellRate === null || markdown === null || split === null || fee === null) return { payout: null };
    if (items < 1 || tag < 0 || sellRate < 0 || sellRate > 100 || markdown < 0 || markdown > 100 || split < 0 || split > 100 || fee < 0) return { payout: null };
    const n = Math.round(items);
    const sold = Math.min(n, Math.floor(Math.round((n * sellRate) / 100 * 1e9) / 1e9));
    const salePrice = tag * (1 - markdown / 100);
    const sales = sold * salePrice;
    const fees = n * fee;
    const gross = sales * (split / 100);
    const payout = Math.max(0, gross - fees);
    const perItem = payout / n;
    const unsold = n - sold;
    const noSales = sold === 0;
    const feeEats = fees > 0 && gross <= fees;
    return {
      payout,
      sold,
      salePrice,
      sales,
      perItem,
      unsold,
      tone: noSales || feeEats ? ('warn' as const) : perItem >= 5 ? ('good' as const) : ('ok' as const),
      badge: noSales ? 'Nothing sells' : feeEats ? 'Fees eat the payout' : `$${fmt(perItem, 2)} per item brought`,
      note: noSales
        ? `At ${fmt(sellRate, 0)}% sell-through none of your ${plural(n, 'item')} sell, so there is no payout${fees > 0 ? ` and $${fmt(fees, 2)} of fees` : ''}.`
        : `${sold} of your ${plural(n, 'item')} sell at about $${fmt(salePrice, 2)}, so the shop takes in $${fmt(sales, 2)} and you receive $${fmt(payout, 2)} ($${fmt(perItem, 2)} per item brought). ${plural(unsold, 'item')} stay${unsold === 1 ? 's' : ''} unsold. Sell-through is a guess and shops differ.`,
      chart: {
        type: 'bar',
        title: 'From shop sales to your payout',
        categories: ['Shop sales', 'Your share', 'Fees', 'Your payout'],
        series: [{ name: 'Dollars', values: [sales, gross, fees, payout] }],
        format: { format: 'currency' },
        highlight: 3,
      },
      steps: [
        `Items sold = ${n} × ${fmt(sellRate, 1)}% = ${sold} (rounded down)`,
        `Sale price = $${fmt(tag, 2)} × (1 − ${fmt(markdown, 1)}%) = $${fmt(salePrice, 2)}`,
        `Shop sales = ${sold} × $${fmt(salePrice, 2)} = $${fmt(sales, 2)}`,
        `Payout = $${fmt(sales, 2)} × ${fmt(split, 1)}% − ${n} × $${fmt(fee, 2)} = $${fmt(payout, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Items sold = floor(items × share that sell)',
      'Sale price = tag price × (1 − markdown)',
      'Payout = items sold × sale price × your split − items × fee per item (not below zero)',
    ],
    body: [
      'Consignment shops sell your items for you and keep a share of each sale. You are paid only for what sells, so the number that matters is not the tag price but how many items sell, at what discount, and what split the shop pays. This calculator turns those four guesses into a payout and a per-item figure, so you can compare it with donating or selling the items yourself.',
      'Sell-through is the biggest unknown. Shops differ, and so do seasons and brands, so try a lower and a higher percentage to see the range. Markdowns usually apply as an item ages, which lowers the average sale price.',
      'Unsold items are usually donated or returned to you at the end of the period, depending on the shop’s policy. Payouts may count as income in some cases; rules vary, so this is not tax advice.',
    ],
    faq: [
      { q: 'Are consignment payouts taxed?', a: 'It depends on where you live and whether you sold at a gain or a loss. Rules vary, so check local guidance. This is not tax advice.' },
      { q: 'What happens to items that do not sell?', a: 'Usually the shop donates them or returns them to you after the consignment period. Ask about the policy before you drop items off.' },
      { q: 'Is 60% sell-through realistic?', a: 'It is only a guess. Shops, seasons, brands and condition all change it. Try a lower number as well to see how sensitive the payout is.' },
      { q: 'What do the default numbers give?', a: '30 items with 60% selling is 18 sold. At $45 with a 20% markdown each sells for $36, so the shop takes in $648. A 50% split pays you $324, or $10.80 per item brought.' },
    ],
  },
  related: ['resale-profit-calculator', 'yard-sale-earnings'],
  examples: [
    // sold 30×0.6=18; sale price 45×0.8=36; sales 648; payout 648×0.5=324; per item 10.8; unsold 12
    { values: { items: 30, tag: 45, sellRate: 60, markdown: 20, split: 50, fee: 0 }, expect: { sold: 18, salePrice: 36, sales: 648, payout: 324, perItem: 10.8, unsold: 12 }, tolerance: 1e-6 },
    // sold floor(20×0.55)=floor(11)=11 (float guard); sale price 20×0.9=18; sales 198; share 198×0.4=79.2; fees 20×1=20; payout 59.2; per item 2.96; unsold 9
    { values: { items: 20, tag: 20, sellRate: 55, markdown: 10, split: 40, fee: 1 }, expect: { sold: 11, salePrice: 18, sales: 198, payout: 59.2, perItem: 2.96, unsold: 9 }, tolerance: 1e-6 },
    // fees exceed share: sold floor(10×0.1)=1; sale 10; share 5; fees 10×2=20; payout floored at 0
    { values: { items: 10, tag: 10, sellRate: 10, markdown: 0, split: 50, fee: 2 }, expect: { sold: 1, sales: 10, payout: 0, perItem: 0, unsold: 9 }, tolerance: 1e-6 },
    // nothing sells
    { values: { items: 10, tag: 30, sellRate: 0, markdown: 20, split: 50, fee: 0 }, expect: { sold: 0, sales: 0, payout: 0, unsold: 10 }, tolerance: 1e-6 },
  ],
});
