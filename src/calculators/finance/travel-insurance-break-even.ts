import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'travel-insurance-break-even',
  title: 'Travel Insurance Break-Even Calculator',
  category: 'finance',
  description: 'Find the chance of a claim at which travel insurance pays for itself, and the expected gain or loss, from your trip cost, premium and refund share.',
  keywords: ['is travel insurance worth it', 'travel insurance cost calculator', 'travel insurance break even', 'trip cancellation insurance worth it', 'travel insurance expected value'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'cost', label: 'Prepaid trip cost', type: 'number', prefix: '$', default: 3500, min: 0, step: 100, info: 'Non-refundable money you have already paid or will pay before you go.' },
    { id: 'premium', label: 'Premium as % of trip cost', type: 'number', suffix: '%', default: 6, min: 0, max: 100, step: 0.5, info: 'The quote divided by the trip cost. Quotes are often around 4 to 10 percent, so use your own quote.' },
    { id: 'chance', label: 'Chance you make a claim', type: 'number', suffix: '%', default: 4, min: 0, max: 100, step: 0.5, info: 'Your own estimate of the chance you cancel or interrupt for a covered reason. It is not insurer data.' },
    { id: 'cover', label: 'Share of cost the policy refunds', type: 'number', suffix: '%', default: 80, min: 0, max: 100, step: 5, info: 'The part of the prepaid cost a covered claim pays back, after limits and deductibles.' },
  ],
  outputs: [
    { id: 'net', label: 'Expected net gain (negative = expected loss)', format: 'currency', precision: 2, primary: true, info: 'Expected payout minus premium.' },
    { id: 'premiumAmt', label: 'Premium', format: 'currency', precision: 2, info: 'Trip cost × premium %.' },
    { id: 'payout', label: 'Expected payout', format: 'currency', precision: 2, info: 'Refundable amount × chance of a claim.' },
    { id: 'breakEven', label: 'Break-even chance of a claim', format: 'percent', precision: 1, info: 'Premium ÷ refundable amount. If your real chance is higher, the policy is worth it on average.' },
    { id: 'refundable', label: 'Amount refunded on a claim', format: 'currency', precision: 2, info: 'Trip cost × share the policy refunds.' },
  ],
  compute: (v) => {
    const cost = num(v.cost);
    const premium = num(v.premium);
    const chance = num(v.chance);
    const cover = num(v.cover);
    if ([cost, premium, chance, cover].some((x) => x === null)) return { net: null };
    const [c, p, ch, cv] = [cost!, premium!, chance!, cover!];
    if ([c, p, ch, cv].some((x) => x < 0) || p > 100 || ch > 100 || cv > 100) return { net: null };
    const premiumAmt = (c * p) / 100;
    const refundable = (c * cv) / 100;
    const payout = (refundable * ch) / 100;
    const net = payout - premiumAmt;
    if (refundable <= 0) return { net: null };
    const breakEven = (premiumAmt / refundable) * 100;
    const worth = ch >= breakEven;
    return {
      net,
      premiumAmt,
      payout,
      breakEven: breakEven / 100,
      refundable,
      tone: worth ? 'good' : 'warn',
      badge: worth ? 'Worth it on average' : `Break-even is ${fmt(breakEven, 1)}%`,
      note: `The policy costs ${money(premiumAmt)} and would refund ${money(refundable)} on a claim. It pays for itself on average if your chance of a claim is at least ${fmt(breakEven, 1)}%. At ${fmt(ch, 1)}% the expected payout is ${money(payout)}, a net of ${money(net)}. The chance is your own estimate, and insurance can still be right to buy to cap a large loss. Check card benefits and what the policy excludes.`,
      chart: {
        type: 'bar' as const,
        title: 'Premium vs expected payout',
        categories: ['Premium', 'Expected payout', 'Refund if you claim'],
        series: [{ name: 'Amount', values: [+premiumAmt.toFixed(2), +payout.toFixed(2), +refundable.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Premium = ${money(c)} × ${fmt(p)}% = ${money(premiumAmt)}; refundable = ${money(c)} × ${fmt(cv)}% = ${money(refundable)}`,
        `Expected payout = ${money(refundable)} × ${fmt(ch)}% = ${money(payout)}; net = ${money(payout)} - ${money(premiumAmt)} = ${money(net)}`,
        `Break-even chance = ${money(premiumAmt)} ÷ ${money(refundable)} = ${fmt(breakEven, 1)}%`,
      ],
    };
  },
  content: {
    formula: [
      'Premium = trip cost × premium %',
      'Refundable amount = trip cost × share refunded',
      'Expected payout = refundable amount × chance of a claim',
      'Break-even chance = premium ÷ refundable amount',
      'Expected net = expected payout - premium',
    ],
    body: [
      'Travel insurance is a bet that costs a small amount to cover a large, unlikely loss. This calculator shows the chance of a claim at which the policy breaks even, and what you would gain or lose on average at your own estimate.',
      'Example: a $3,500 trip with a premium of 6% costs $210. If the policy refunds 80%, a claim pays $2,800. At a 4% chance of claiming, the expected payout is $112, so the expected net is -$98. The break-even chance is $210 ÷ $2,800 = 7.5%.',
      'Insurance usually has a negative expected value, since insurers need to cover costs and profit. People still buy it to cap a loss they could not absorb. The chance you enter is your own guess, not insurer data. Also check whether a credit card already gives trip protection. This is not financial advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is travel insurance worth it?', a: 'On average, only if your real chance of a claim is above the break-even. In the example the break-even is 7.5% and the chance is 4%, so the expected net is -$98. It can still make sense if losing the trip money would hurt.' },
      { q: 'How is the break-even chance worked out?', a: 'It is the premium divided by the amount refunded on a claim. In the example, $210 ÷ $2,800 = 7.5%.' },
      { q: 'What is usually excluded?', a: 'Common exclusions include pre-existing conditions unless waived, changing your mind, known events such as a forecast storm, and risky activities. Read the policy, since covered reasons and limits differ.' },
      { q: 'Where do I get the chance of a claim?', a: 'It is your own estimate, for example from your health, your travel party and how likely your plans are to change. It is not insurer data.' },
      { q: 'Could my credit card already cover this?', a: 'Some cards include trip cancellation or interruption cover when you pay with them. Check the benefit guide, then enter a lower refund share or skip the policy.' },
    ],
    sources: [],
  },
  related: ['trip-budget', 'cruise-true-cost', 'pet-insurance-break-even'],
  examples: [
    // premium 3500*6% = 210; refundable 3500*80% = 2800; payout 2800*4% = 112; net = -98; break-even 210/2800 = 7.5%
    { values: { cost: 3500, premium: 6, chance: 4, cover: 80 }, expect: { net: -98, premiumAmt: 210, payout: 112, breakEven: 0.075, refundable: 2800 }, tolerance: 0.001 },
  ],
});
