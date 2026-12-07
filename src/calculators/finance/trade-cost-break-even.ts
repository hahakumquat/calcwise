import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'trade-cost-break-even',
  title: 'Trade Cost Break-Even Calculator',
  category: 'finance',
  description: 'See how far a stock must rise just to cover commission on the buy and sell plus the bid-ask spread. Get the break-even move and price. Costs vary by broker.',
  keywords: ['trade cost break even', 'stock break even price with fees', 'round trip trading cost', 'bid ask spread cost calculator', 'commission break even calculator', 'how much must a stock rise to cover fees'],
  updated: '2026-11-30',
  popular: false,
  inputs: [
    { id: 'amount', label: 'Amount invested', type: 'number', prefix: '$', default: 2000, min: 0, step: 100, info: 'The dollar value of the position you buy.' },
    { id: 'commission', label: 'Commission per trade', type: 'number', prefix: '$', default: 5, min: 0, step: 0.5, info: 'What your broker charges for one trade. It is paid once to buy and once to sell. Enter 0 if your broker charges none.' },
    { id: 'spread', label: 'Bid-ask spread', type: 'number', suffix: '%', default: 0.2, min: 0, max: 50, step: 0.05, info: 'The gap between the buy and sell price as a percent of the price. Treated here as paid once across the round trip, which is a simplification.' },
    { id: 'price', label: 'Share price', type: 'number', prefix: '$', default: 50, min: 0, step: 0.5, info: 'The price per share when you buy.' },
  ],
  outputs: [
    { id: 'move', label: 'Break-even move', format: 'percent', precision: 2, primary: true, info: 'Total round-trip cost ÷ amount invested. The price must rise by this much just to get your money back.' },
    { id: 'beprice', label: 'Break-even share price', format: 'currency', precision: 2, info: 'Share price × (1 + break-even move).' },
    { id: 'total', label: 'Total round-trip cost', format: 'currency', precision: 2, info: 'Two commissions plus the spread cost.' },
    { id: 'fixed', label: 'Commissions (buy + sell)', format: 'currency', precision: 2, info: '2 × commission per trade.' },
    { id: 'spreadCost', label: 'Spread cost', format: 'currency', precision: 2, info: 'Amount invested × spread %.' },
  ],
  compute: (v) => {
    const amount = num(v.amount);
    const c = num(v.commission);
    const s = num(v.spread);
    const price = num(v.price);
    if (amount === null || c === null || s === null || price === null) return { move: null };
    if (amount <= 0) return { move: null, error: 'Enter an amount invested above 0.' };
    if (c < 0) return { move: null, error: 'Commission cannot be negative. Enter 0 for none.' };
    if (s < 0) return { move: null, error: 'Spread cannot be negative.' };
    if (price <= 0) return { move: null, error: 'Enter a share price above 0.' };

    const fixed = 2 * c;
    const spreadCost = amount * (s / 100);
    const total = fixed + spreadCost;
    const move = total / amount;
    const beprice = price * (1 + move);

    const tone = move < 0.005 ? 'good' : move < 0.02 ? 'ok' : move < 0.05 ? 'warn' : 'bad';
    const badge = move < 0.005 ? 'Low cost' : move < 0.02 ? 'Moderate cost' : move < 0.05 ? 'Costly' : 'Very costly';

    return {
      move,
      beprice,
      total,
      fixed,
      spreadCost,
      tone,
      badge,
      chart: {
        type: 'donut',
        title: 'Where the round-trip cost goes',
        slices: [
          { label: 'Commissions', value: +fixed.toFixed(2) },
          { label: 'Spread', value: +spreadCost.toFixed(2) },
        ].filter((x) => x.value > 0),
        format: { format: 'currency' },
        centerLabel: 'Total cost',
        centerValue: `$${fmt(total)}`,
      },
      steps: [
        `Commissions = 2 × $${fmt(c)} = $${fmt(fixed)}`,
        `Spread cost = $${fmt(amount)} × ${fmt(s, 2)}% = $${fmt(spreadCost)}`,
        `Total cost = $${fmt(fixed)} + $${fmt(spreadCost)} = $${fmt(total)}`,
        `Break-even move = $${fmt(total)} ÷ $${fmt(amount)} = ${fmt(move * 100)}%`,
        `Break-even price = $${fmt(price)} × (1 + ${fmt(move, 4)}) = $${fmt(beprice)}`,
      ],
      note: `The price has to rise ${fmt(move * 100)}% to $${fmt(beprice)} before you are even, after $${fmt(total)} of costs. Costs vary by broker. This is not trading or tax advice.`,
    };
  },
  content: {
    formula: [
      'Commissions = 2 × commission per trade',
      'Spread cost = amount invested × spread %',
      'Total cost = commissions + spread cost',
      'Break-even move = total cost ÷ amount invested',
      'Break-even price = share price × (1 + break-even move)',
    ],
    body: [
      'Every round trip, a purchase and a later sale, costs something. You pay a commission on each trade if your broker charges one, and you give up the bid-ask spread, the gap between what buyers offer and sellers ask. Until the price rises enough to cover those costs, selling locks in a loss.',
      'This calculator adds the two commissions and the spread cost, then divides by what you invested to get the break-even move. To keep it simple, the spread is counted once across the whole round trip, which is an approximation. Real spreads depend on the stock and the time of day.',
      'For $2,000 at $50 a share with a $5 commission and a 0.2% spread, commissions are $10, the spread is $4, and total cost is $14. That is a 0.70% move, so the price must reach $50.35 to break even.',
      'Fixed fees weigh most on small trades. The same $5 commission on $500 is a far bigger share than on $5,000. Costs differ by broker and security, and taxes are not included. This is not trading or tax advice.',
    ],
    faq: [
      { q: 'How far must a stock rise to cover fees?', a: 'Total round-trip cost divided by the amount invested. With $2,000 invested, $5 commissions each way and a 0.2% spread, costs are $14, so the stock must rise 0.70%, from $50 to $50.35.' },
      { q: 'Are commissions charged on both buying and selling?', a: 'This calculator assumes yes, so it doubles the commission you enter. If your broker charges nothing, enter 0 and only the spread counts.' },
      { q: 'How is the spread cost calculated?', a: 'Amount invested × spread %. On $500 at 0.5% that is $2.50. It is treated as paid once across the round trip, which simplifies how spreads actually work.' },
      { q: 'Why do small trades have a higher break-even?', a: 'Commissions are fixed in dollars. With $500 invested, a $10 commission each way and a 0.5% spread, costs are $22.50, so the break-even move is 4.50% and the price goes from $20 to $20.90.' },
      { q: 'Does this include taxes or other fees?', a: 'No. It covers only commissions and the spread. Costs vary by broker, and this is not trading or tax advice.' },
    ],
    sources: [
      { label: 'Investor.gov (SEC): brokerage fees and commissions', url: 'https://www.investor.gov/introduction-investing/investing-basics/glossary/brokerage-commission' },
    ],
  },
  related: ['investment-fee-drag', 'stock-profit-calculator', 'holiday-lights-electricity-cost'],
  examples: [
    // fixed = 2*5 = 10; spread = 2000*0.002 = 4; total 14; move 14/2000 = 0.007; price 50*1.007 = 50.35
    { values: { amount: 2000, commission: 5, spread: 0.2, price: 50 }, expect: { fixed: 10, spreadCost: 4, total: 14, move: 0.007, beprice: 50.35 }, tolerance: 0.001 },
    // fixed = 20; spread = 500*0.005 = 2.5; total 22.5; move 22.5/500 = 0.045; price 20*1.045 = 20.90
    { values: { amount: 500, commission: 10, spread: 0.5, price: 20 }, expect: { fixed: 20, spreadCost: 2.5, total: 22.5, move: 0.045, beprice: 20.9 }, tolerance: 0.001 },
  ],
});
