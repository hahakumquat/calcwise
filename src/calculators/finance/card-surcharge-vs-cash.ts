import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, moneyDonut } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'card-surcharge-vs-cash',
  title: 'Card Surcharge vs Cash Calculator',
  category: 'finance',
  description: 'A shop adds a card fee or offers a cash discount. Compare your net cost after card rewards and find the rewards rate where paying by card breaks even.',
  keywords: ['credit card surcharge', 'card fee vs cash', 'cash discount vs card rewards', '3% card fee worth it', 'surcharge break even rewards'],
  inputs: [
    { id: 'price', label: 'Price', type: 'number', prefix: '$', default: 200, min: 0, info: 'The listed price before any card fee or cash discount.' },
    { id: 'surcharge', label: 'Card surcharge', type: 'number', suffix: '%', default: 3, min: 0, max: 20, step: 0.1, info: 'The fee the merchant adds when you pay by card, as a percent of the price.' },
    { id: 'rewards', label: 'Your card rewards', type: 'number', suffix: '%', default: 2, min: 0, max: 20, step: 0.1, info: 'Cash back or the cash value of points you earn on the amount you pay by card.' },
    { id: 'discount', label: 'Cash discount', type: 'number', suffix: '%', min: 0, max: 50, step: 0.5, optional: true, placeholder: '0', info: 'Optional. A discount the merchant gives for paying cash, on top of avoiding the surcharge.' },
  ],
  outputs: [
    { id: 'diff', label: 'Card costs you more than cash by', format: 'currency', primary: true, info: 'Net cost by card minus cost in cash. Negative means paying by card is cheaper.' },
    { id: 'cardPaid', label: 'You pay by card', format: 'currency', info: 'The price plus the surcharge.' },
    { id: 'reward', label: 'Rewards you earn', format: 'currency', info: 'Your rewards rate applied to the amount charged to the card.' },
    { id: 'netCard', label: 'Net cost by card', format: 'currency', info: 'Amount charged minus rewards.' },
    { id: 'cashCost', label: 'Cost in cash', format: 'currency', info: 'The price minus any cash discount.' },
    { id: 'breakEven', label: 'Break-even rewards rate', format: 'percent', precision: 2, info: 'The card rewards rate at which card and cash cost the same: (surcharge + cash discount) ÷ (1 + surcharge).' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const s = num(v.surcharge);
    const rw = num(v.rewards);
    const d = num(v.discount) ?? 0;
    if (price === null || s === null || rw === null || price < 0 || s < 0 || rw < 0 || d < 0 || d >= 100) return { diff: null };
    const cardPaid = price * (1 + s / 100);
    const reward = (cardPaid * rw) / 100;
    const netCard = cardPaid - reward;
    const cashCost = price * (1 - d / 100);
    const diff = netCard - cashCost;
    const breakEven = (s / 100 + d / 100) / (1 + s / 100);
    return {
      diff,
      cardPaid,
      reward,
      netCard,
      cashCost,
      breakEven,
      chart: moneyDonut('What you pay by card', [{ label: 'Net after rewards', value: netCard }, { label: 'Rewards back', value: reward }], `${(rw).toFixed(1)}%`, 'rewards'),
      steps: [
        `Charged to card = ${money(price)} × (1 + ${s}%) = ${money(cardPaid)}`,
        `Rewards = ${money(cardPaid)} × ${rw}% = ${money(reward)}; net card cost = ${money(netCard)}`,
        `Cash cost = ${money(price)}${d ? ` × (1 − ${d}%)` : ''} = ${money(cashCost)}`,
        `Break-even rewards = (${s}% + ${d}%) ÷ (1 + ${s}%) = ${(breakEven * 100).toFixed(3)}%`,
      ],
      note: diff > 0 ? `Cash is cheaper by ${money(diff)}. Your card would need to earn at least ${(breakEven * 100).toFixed(2)}% to match it.` : `Paying by card is cheaper by ${money(-diff)}, since your ${rw}% rewards cover the fee.`,
    };
  },
  content: {
    formula: ['Charged to card = price × (1 + surcharge)', 'Net card cost = charged × (1 − rewards)', 'Cash cost = price × (1 − cash discount)', 'Break-even rewards = (surcharge + cash discount) ÷ (1 + surcharge)'],
    body: [
      'Some merchants add a fee when you pay by card, or give a discount for cash. Whether card is still worth it depends on how much your card gives back. A 3% fee against 2% rewards is a net loss: the rewards are earned on the slightly larger amount, but they still fall short of the fee.',
      'On a $200 purchase with a 3% fee you are charged $206. At 2% rewards you earn $4.12, so the net cost is $201.88, which is $1.88 more than paying $200 in cash. The break-even rewards rate is 0.03 ÷ 1.03 = 2.91%.',
      'Rewards are only worth what you can really redeem them for, and the maths assumes you pay the card off in full. Carrying a balance costs far more than any rewards. This tool does not say whether a surcharge is allowed where you shop; rules differ by place and card network.',
    ],
    faq: [
      { q: 'Is a 3% card surcharge worth paying with a 2% rewards card?', a: 'No. On $200 you are charged $206, earn $4.12 back and pay a net $201.88, so cash saves $1.88. You would need about 2.91% rewards to break even.' },
      { q: 'How do I find the break-even rewards rate?', a: 'Divide the surcharge by one plus the surcharge. For a 3% fee that is 0.03 ÷ 1.03 = 2.91%. If the merchant also gives a cash discount, add it to the surcharge first.' },
      { q: 'Does the cash discount change the answer?', a: 'Yes. A 2% cash discount on top of a 3% fee raises break-even to (0.03 + 0.02) ÷ 1.03 = 4.85%, so card almost never wins.' },
      { q: 'What if I carry a balance on the card?', a: 'Then interest outweighs any rewards, so use cash or a debit card. Rewards only make sense when you pay the full statement each month.' },
    ],
  },
  related: ['cash-back-rewards', 'credit-card-annual-fee', 'rent-on-card', 'discount'],
  examples: [
    // 200 × 1.03 = 206; reward 4.12; net 201.88; cash 200; diff 1.88; break-even 0.03 / 1.03 = 0.029126
    { values: { price: 200, surcharge: 3, rewards: 2, discount: null }, expect: { cardPaid: 206, reward: 4.12, netCard: 201.88, cashCost: 200, diff: 1.88, breakEven: 0.029126 }, tolerance: 1e-5 },
    // with 2% cash discount: cash 196; net 201.88; diff 5.88; break-even 0.05 / 1.03 = 0.048544
    { values: { price: 200, surcharge: 3, rewards: 2, discount: 2 }, expect: { cashCost: 196, diff: 5.88, breakEven: 0.048544 }, tolerance: 1e-5 },
  ],
});
