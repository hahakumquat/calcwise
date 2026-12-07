import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (cents: number) => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const COINS: { id: 'quarters' | 'dimes' | 'nickels' | 'pennies'; name: string; one: string; cents: number }[] = [
  { id: 'quarters', name: 'quarters', one: 'quarter', cents: 25 },
  { id: 'dimes', name: 'dimes', one: 'dime', cents: 10 },
  { id: 'nickels', name: 'nickels', one: 'nickel', cents: 5 },
  { id: 'pennies', name: 'pennies', one: 'penny', cents: 1 },
];

export default defineCalculator({
  slug: 'fewest-coins-change',
  title: 'Fewest Coins for Change Calculator',
  category: 'math',
  description: 'Find the fewest US coins to make change: enter an amount, or a price and what you paid, and get the quarters, dimes, nickels and pennies.',
  keywords: ['fewest coins for change', 'make change calculator', 'minimum coins for change', 'coin change calculator', 'how to make change', 'greedy coin change'],
  updated: '2026-11-29',
  inputs: [
    { id: 'mode', label: 'I know', type: 'select', segmented: true, default: 'paid', options: [{ value: 'paid', label: 'Price and paid' }, { value: 'change', label: 'Change amount' }], info: 'Choose price and amount paid to work out the change due, or type the change amount directly.' },
    { id: 'price', label: 'Price', type: 'number', prefix: '$', default: 12.37, min: 0, step: 0.01, showWhen: { input: 'mode', is: 'paid' }, info: 'What the customer owes, in dollars and cents.' },
    { id: 'paid', label: 'Amount paid', type: 'number', prefix: '$', default: 20, min: 0, step: 0.01, showWhen: { input: 'mode', is: 'paid' }, info: 'The cash handed over. It must be at least the price.' },
    { id: 'amount', label: 'Change amount', type: 'number', prefix: '$', default: 0.87, min: 0, step: 0.01, showWhen: { input: 'mode', is: 'change' }, info: 'The amount of change to make, in dollars and cents.' },
  ],
  outputs: [
    { id: 'coins', label: 'Fewest coins', format: 'integer', primary: true, info: 'The smallest number of coins that makes the cents part of the change, using quarters, dimes, nickels and pennies.' },
    { id: 'change', label: 'Change due', format: 'currency', precision: 2, info: 'The total change: the amount paid minus the price, or the amount you typed.' },
    { id: 'dollars', label: 'Whole dollars', format: 'integer', info: 'Whole dollars in the change, given as bills (or dollar coins) and not counted in the coin total.' },
    { id: 'quarters', label: 'Quarters (25c)', format: 'integer', info: 'Number of quarters, worth 25 cents each.' },
    { id: 'dimes', label: 'Dimes (10c)', format: 'integer', info: 'Number of dimes, worth 10 cents each.' },
    { id: 'nickels', label: 'Nickels (5c)', format: 'integer', info: 'Number of nickels, worth 5 cents each.' },
    { id: 'pennies', label: 'Pennies (1c)', format: 'integer', info: 'Number of pennies, worth 1 cent each.' },
  ],
  compute: (v) => {
    let total: number;
    if (v.mode === 'change') {
      const a = num(v.amount);
      if (a === null) return { coins: null };
      if (a < 0) return { coins: null, error: 'The change amount cannot be negative.' };
      total = Math.round(a * 100);
    } else {
      const p = num(v.price), paid = num(v.paid);
      if (p === null || paid === null) return { coins: null };
      if (p < 0 || paid < 0) return { coins: null, error: 'Amounts cannot be negative.' };
      if (Math.round(paid * 100) < Math.round(p * 100)) return { coins: null, error: 'The amount paid is less than the price, so no change is due.' };
      total = Math.round(paid * 100) - Math.round(p * 100);
    }
    if (total > 100000000) return { coins: null, error: 'Enter an amount under $1,000,000.' };
    const dollars = Math.floor(total / 100);
    let rest = total % 100;
    const counts: Record<string, number> = {};
    const parts: string[] = [];
    let coins = 0;
    for (const c of COINS) {
      const n = Math.floor(rest / c.cents);
      rest -= n * c.cents;
      counts[c.id] = n;
      coins += n;
      if (n > 0) parts.push(`${n} ${n === 1 ? c.one : c.name} (${n * c.cents}c)`);
    }
    const out = {
      coins,
      change: total / 100,
      dollars,
      quarters: counts.quarters,
      dimes: counts.dimes,
      nickels: counts.nickels,
      pennies: counts.pennies,
      tone: 'ok' as const,
      badge: `${coins} ${coins === 1 ? 'coin' : 'coins'}`,
      steps: [
        `Change due = ${money(total)}${dollars > 0 ? `: ${dollars} whole ${dollars === 1 ? 'dollar' : 'dollars'} plus ${total % 100} cents` : ''}.`,
        total % 100 === 0 ? 'There are no cents, so no coins are needed.' : `Take the biggest coin that fits each time: ${parts.join(' + ')} = ${total % 100} cents in ${coins} ${coins === 1 ? 'coin' : 'coins'}.`,
      ],
      note: 'Uses US coins (quarter, dime, nickel, penny). For these coins, always taking the biggest coin that fits gives the fewest coins. Other currencies can need a different method.',
    };
    if (coins === 0) return out;
    return {
      ...out,
      chart: {
        type: 'bar' as const,
        title: 'Coins of each kind',
        categories: COINS.map((c) => c.name),
        series: [{ name: 'Coins', values: COINS.map((c) => counts[c.id]) }],
        format: { format: 'integer' as const },
      },
    };
  },
  content: {
    formula: [
      'Change = amount paid - price',
      'Quarters = floor(cents / 25), then repeat with the remainder for dimes (10), nickels (5) and pennies (1)',
    ],
    body: [
      'To make change with the fewest coins, take the biggest coin that still fits, then repeat with what is left. For US coins (25, 10, 5 and 1 cents) this greedy method is guaranteed to use the smallest number of coins.',
      'Enter a price and the amount paid and the calculator works out the change, or type a change amount directly. Whole dollars are shown separately as bills, and the coin count covers only the cents part.',
      'The greedy method does not always work for other coin sets. With coins of 1, 3 and 4, making 6 takes 4 + 1 + 1 = 3 coins by greedy but 3 + 3 = 2 coins is better. US coins do not have that problem.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '87 cents: 3 quarters = 75, leaving 12; 1 dime = 10, leaving 2; no nickels; 2 pennies. That is 3 + 1 + 0 + 2 = 6 coins.',
          'A $12.37 price paid with $20.00 gives $7.63 change: 7 one-dollar bills and 63 cents, which is 2 quarters (50) + 1 dime (10) + 3 pennies (3) = 6 coins.',
        ],
      },
    ],
    faq: [
      { q: 'What is the fewest coins for 87 cents?', a: '6 coins: 3 quarters, 1 dime and 2 pennies (75 + 10 + 2 = 87).' },
      { q: 'How much change do I get from $20.00 for a $12.37 price?', a: '$7.63, which is 7 one-dollar bills plus 2 quarters, 1 dime and 3 pennies: 6 coins for the cents part.' },
      { q: 'Does the biggest-coin-first method always give the fewest coins?', a: 'For US quarters, dimes, nickels and pennies, yes. For some other coin sets it does not, so this calculator is for US coins only.' },
      { q: 'Are the whole dollars counted as coins?', a: 'No. Whole dollars are shown as bills and left out of the coin total, which covers only the cents.' },
    ],
    sources: [],
  },
  related: ['coin-counter', 'sales-tax', 'discount', 'successive-percent-change'],
  examples: [
    // 87 = 3 x 25 (75) + 1 x 10 (10) + 0 x 5 + 2 x 1 (2); 3+1+0+2 = 6 coins.
    { values: { mode: 'change', amount: 0.87 }, expect: { coins: 6, change: 0.87, dollars: 0, quarters: 3, dimes: 1, nickels: 0, pennies: 2 } },
    // 2000 - 1237 = 763 cents: 7 dollars + 63 = 2 x 25 + 1 x 10 + 0 x 5 + 3 x 1 = 6 coins.
    { values: { mode: 'paid', price: 12.37, paid: 20 }, expect: { coins: 6, change: 7.63, dollars: 7, quarters: 2, dimes: 1, nickels: 0, pennies: 3 } },
    // 99 = 3 x 25 (75) + 2 x 10 (20) + 0 x 5 + 4 x 1 = 9 coins.
    { values: { mode: 'change', amount: 0.99 }, expect: { coins: 9, quarters: 3, dimes: 2, nickels: 0, pennies: 4 } },
    { values: { mode: 'paid', price: 5, paid: 4 }, expect: { error: 'The amount paid is less than the price, so no change is due.' } },
  ],
});
