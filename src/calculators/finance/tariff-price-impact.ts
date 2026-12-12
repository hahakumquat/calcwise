import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (f: number, d = 1) => (f * 100).toFixed(d) + '%';

export default defineCalculator({
  slug: 'tariff-price-impact',
  title: 'Tariff Price Impact Calculator',
  category: 'finance',
  description: 'Estimate how a tariff rate you choose could change a shelf price, using the imported share of cost and how much is passed on, plus the yearly effect.',
  keywords: ['tariff cost calculator', 'how much will tariffs raise prices', 'import duty price impact', 'tariff pass-through calculator', 'tariff effect on shelf price'],
  updated: '2026-12-12',
  inputs: [
    { id: 'price', label: 'Shelf price today', type: 'number', default: 100, min: 0.01, step: 1, prefix: '$', info: 'What the product costs you now.' },
    { id: 'tariff', label: 'Tariff rate (your assumption)', type: 'number', default: 25, min: 0, step: 1, suffix: '%', info: 'The tariff rate to test. You choose it; this tool does not know any real rate.' },
    { id: 'share', label: 'Imported share of the product\'s cost', type: 'number', default: 60, min: 0, max: 100, step: 5, suffix: '%', info: 'The part of the seller\'s cost that is subject to the tariff. An assumption.' },
    { id: 'passThrough', label: 'Passed on to the shelf price', type: 'number', default: 50, min: 0, max: 100, step: 5, suffix: '%', info: 'How much of the cost increase ends up in the shelf price. An assumption.' },
    { id: 'spend', label: 'Yearly spend on such goods', type: 'number', default: 4000, min: 0, step: 100, prefix: '$', info: 'What you spend a year on products like this, at today\'s prices.' },
  ],
  outputs: [
    { id: 'perYear', label: 'Extra cost per year', format: 'currency', primary: true, info: 'Yearly spend × shelf price increase.' },
    { id: 'newPrice', label: 'New shelf price', format: 'currency', info: 'Price × (1 + price increase).' },
    { id: 'priceIncrease', label: 'Shelf price increase', format: 'percent', precision: 2, info: 'Cost increase × pass-through.' },
    { id: 'costIncrease', label: 'Seller cost increase', format: 'percent', precision: 2, info: 'Tariff rate × imported share of cost.' },
    { id: 'perMonth', label: 'Extra cost per month', format: 'currency', info: 'Extra per year ÷ 12.' },
    { id: 'fullPrice', label: 'Shelf price if fully passed on', format: 'currency', info: 'Price × (1 + cost increase).' },
  ],
  compute: (v) => {
    const p = num(v.price), t = num(v.tariff), s = num(v.share), pt = num(v.passThrough), sp = num(v.spend);
    if (p === null || t === null || s === null || pt === null || sp === null || p <= 0 || t < 0 || s < 0 || s > 100 || pt < 0 || pt > 100 || sp < 0) return { perYear: null };
    const costIncrease = (t / 100) * (s / 100);
    const priceIncrease = costIncrease * (pt / 100);
    const newPrice = p * (1 + priceIncrease);
    const perYear = sp * priceIncrease;
    const perMonth = perYear / 12;
    const fullPrice = p * (1 + costIncrease);
    return {
      perYear, newPrice, priceIncrease, costIncrease, perMonth, fullPrice,
      tone: priceIncrease === 0 ? 'good' : priceIncrease < 0.05 ? 'ok' : priceIncrease < 0.15 ? 'warn' : 'bad',
      badge: priceIncrease === 0 ? 'No price change' : `Shelf price +${pct(priceIncrease)}`,
      note: 'All three rates are your own assumptions. This is arithmetic, not a forecast of any real price.',
      chart: {
        type: 'bar',
        title: 'Shelf price under your assumptions',
        categories: ['Today', 'With pass-through', 'Fully passed on'],
        series: [{ name: 'Price', values: [+p.toFixed(2), +newPrice.toFixed(2), +fullPrice.toFixed(2)] }],
        format: { format: 'currency' },
        highlight: 1,
      },
      steps: [
        `Cost increase = ${t}% × ${s}% = ${pct(costIncrease, 2)}`,
        `Price increase = ${pct(costIncrease, 2)} × ${pt}% = ${pct(priceIncrease, 2)}`,
        `New price = ${money(p)} × (1 + ${pct(priceIncrease, 2)}) = ${money(newPrice)}`,
        `Per year = ${money(sp)} × ${pct(priceIncrease, 2)} = ${money(perYear)} (${money(perMonth)} a month)`,
        `Fully passed on = ${money(p)} × (1 + ${pct(costIncrease, 2)}) = ${money(fullPrice)}`,
      ],
    };
  },
  content: {
    formula: [
      'Cost increase = tariff rate × imported share of cost',
      'Price increase = cost increase × pass-through',
      'New price = price × (1 + price increase)',
      'Extra per year = yearly spend × price increase',
    ],
    body: [
      'A tariff is a tax on imported goods. How much it changes a shelf price depends on three things: the rate, how much of the product\'s cost is imported, and how much of the added cost the seller passes on. This calculator multiplies them so you can test your own numbers.',
      'Example: a 25% tariff on a product whose cost is 60% imported raises the seller\'s cost by 25% × 60% = 15%. If half of that is passed on, the shelf price rises 7.5%, so a $100 item becomes $107.50. On $4,000 of yearly spend that is $300.00 a year, or $25.00 a month. If all of it were passed on, the price would be $115.00.',
      'All three rates are inputs you choose. The calculator makes no claim about any actual tariff, product or who bears the cost. For the other tax on a purchase, see the sales tax calculator.',
    ],
    faq: [
      { q: 'How much does a 25% tariff raise a $100 price?', a: 'With 60% of cost imported and 50% passed on, the cost rises 15%, the shelf price rises 7.5%, and $100 becomes $107.50.' },
      { q: 'What would it cost per year?', a: 'On $4,000 of yearly spend, a 7.5% price increase adds $300.00 a year, which is $25.00 a month.' },
      { q: 'What if the whole cost increase were passed on?', a: 'The price would rise by the full 15% cost increase, so $100 becomes $115.00.' },
      { q: 'Are these real tariff rates?', a: 'No. The tariff rate, imported share and pass-through are all numbers you enter. The result is arithmetic on your assumptions.' },
    ],
  },
  related: ['sales-tax', 'markup', 'inflation'],
  examples: [
    // cost 0.25*0.6 = 0.15; price 0.15*0.5 = 0.075; new 100*1.075 = 107.5; year 4000*0.075 = 300; month 25; full 100*1.15 = 115
    { values: { price: 100, tariff: 25, share: 60, passThrough: 50, spend: 4000 }, expect: { costIncrease: 0.15, priceIncrease: 0.075, newPrice: 107.5, perYear: 300, perMonth: 25, fullPrice: 115 }, tolerance: 1e-9 },
  ],
});
