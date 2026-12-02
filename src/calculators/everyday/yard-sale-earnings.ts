import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const f1 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 });

export default defineCalculator({
  slug: 'yard-sale-earnings',
  title: 'Yard Sale Earnings Calculator',
  category: 'everyday',
  description: 'Estimate what a yard or garage sale will earn: items, asking price, share sold, haggling, fees and supplies, to get profit and pay per hour.',
  keywords: ['yard sale calculator', 'garage sale earnings', 'how much can I make at a garage sale', 'yard sale profit', 'garage sale per hour'],
  updated: '2026-12-02',
  inputs: [
    { id: 'items', label: 'Items for sale', type: 'number', default: 40, min: 0, max: 100000, step: 1, info: 'How many items you plan to put out.' },
    { id: 'price', label: 'Average asking price', type: 'number', prefix: '$', default: 3, min: 0, step: 0.25, info: 'The typical price tag on an item.' },
    { id: 'share', label: 'Share sold', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 5, info: 'The share of items you expect to sell. 60% is a guess; use your own experience.' },
    { id: 'haggle', label: 'Average haggle discount', type: 'number', suffix: '%', default: 15, min: 0, max: 100, step: 5, info: 'How far below the tag price buyers typically end up paying.' },
    { id: 'fee', label: 'Table or permit fee', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'Any fee to take part or hold the sale. Enter 0 if none.' },
    { id: 'supplies', label: 'Supplies', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'Price stickers, signs, bags, change.' },
    { id: 'hours', label: 'Hours worked', type: 'number', suffix: 'h', default: 4, min: 0.25, max: 1000, step: 0.25, info: 'Time spent selling. Add prep time if you want a fuller picture.' },
  ],
  outputs: [
    { id: 'profit', label: 'Profit', format: 'currency', primary: true, info: 'Revenue minus the table fee and supplies.' },
    { id: 'sold', label: 'Items sold', format: 'number', precision: 1, info: 'Items × share sold.' },
    { id: 'revenue', label: 'Sales revenue', format: 'currency', info: 'Items sold × asking price × (1 − haggle discount).' },
    { id: 'perHour', label: 'Profit per hour', format: 'currency', info: 'Profit ÷ hours worked.' },
  ],
  compute: (v) => {
    const items = num(v.items), price = num(v.price), share = num(v.share), haggle = num(v.haggle), fee = num(v.fee), supplies = num(v.supplies), hours = num(v.hours);
    if ([items, price, share, haggle, fee, supplies, hours].some((x) => x === null)) return { profit: null, note: 'Fill in every field.' };
    const [i, p, s, h, f, su, hr] = [items, price, share, haggle, fee, supplies, hours] as number[];
    if (i < 0 || p < 0 || s < 0 || s > 100 || h < 0 || h > 100 || f < 0 || su < 0) return { profit: null, error: 'Check your values: none can be negative, and percentages must be 0 to 100.' };
    if (hr <= 0) return { profit: null, error: 'Hours worked must be above 0.' };
    const sold = i * (s / 100);
    const revenue = sold * p * (1 - h / 100);
    const profit = revenue - f - su;
    const perHour = profit / hr;
    return {
      profit, sold, revenue, perHour,
      tone: profit > 0 ? 'good' : 'warn',
      badge: profit > 0 ? `${money(perHour)} per hour` : 'Loss',
      note: `Selling ${f1(sold)} items brings in ${money(revenue)}. After ${money(f + su)} of fees and supplies you keep ${money(profit)}, or ${money(perHour)} an hour. Share sold and haggling are estimates.`,
      chart: {
        type: 'bar', title: 'Money in and out', categories: ['Revenue', 'Fee', 'Supplies', 'Profit'],
        series: [{ name: 'Dollars', values: [revenue, f, su, profit] }], format: { format: 'currency', precision: 2 }, highlight: 3,
      },
      steps: [
        `Sold = ${f1(i)} × ${f1(s)}% = ${f1(sold)} items`,
        `Revenue = ${f1(sold)} × ${money(p)} × (1 − ${f1(h)}%) = ${money(revenue)}`,
        `Profit = ${money(revenue)} − ${money(f)} − ${money(su)} = ${money(profit)}`,
        `Per hour = ${money(profit)} ÷ ${f1(hr)} h = ${money(perHour)}`,
      ],
    };
  },
  content: {
    formula: ['Items sold = items × share sold', 'Revenue = items sold × asking price × (1 − haggle discount)', 'Profit = revenue − table fee − supplies', 'Profit per hour = profit ÷ hours worked'],
    body: [
      'Garage and yard sales feel like free money, but cheap prices, haggling and unsold items shrink the total. Enter how many items you will put out, their average price, how many you expect to sell, how much buyers haggle, and your costs to see a realistic profit and hourly rate.',
      'With 40 items at $3.00, 60% sold and a 15% haggle discount, you sell 24 items for $61.20. After a $25 fee and $10 of supplies, profit is $26.20, or $6.55 an hour over 4 hours.',
      'All inputs are your own estimates, and the result is not tax advice. Adding prep time raises hours and lowers the hourly figure. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How much can I make at a garage sale?', a: 'It depends on your items and prices. With the defaults (40 items at $3, 60% sold, 15% haggle), revenue is $61.20 and profit is $26.20 after a $25 fee and $10 of supplies.' },
      { q: 'How is the haggle discount applied?', a: 'Each sold item is counted at its asking price times (1 − discount). A 15% discount turns a $3.00 tag into $2.55.' },
      { q: 'What is profit per hour in the default example?', a: '$26.20 profit over 4 hours is $6.55 an hour.' },
    ],
    sources: [],
  },
  related: ['real-hourly-wage', 'moving-cost'],
  examples: [
    // sold = 40*0.6 = 24; revenue = 24*3*0.85 = 61.20; profit = 61.20 - 25 - 10 = 26.20; /4 = 6.55
    { values: { items: 40, price: 3, share: 60, haggle: 15, fee: 25, supplies: 10, hours: 4 }, expect: { sold: 24, revenue: 61.2, profit: 26.2, perHour: 6.55 }, tolerance: 1e-9 },
    // sold = 50; revenue = 50*2*0.9 = 90; profit = 90 - 0 - 5 = 85; /5 = 17
    { values: { items: 100, price: 2, share: 50, haggle: 10, fee: 0, supplies: 5, hours: 5 }, expect: { sold: 50, revenue: 90, profit: 85, perHour: 17 }, tolerance: 1e-9 },
  ],
});
