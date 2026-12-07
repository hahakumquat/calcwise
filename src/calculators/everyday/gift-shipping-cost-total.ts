import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'gift-shipping-cost-total',
  title: 'Gift Shipping Cost Calculator',
  category: 'everyday',
  description: 'Add up postage and packing for the gifts you mail this season and see how much of your gift budget goes to shipping rather than the gifts themselves.',
  keywords: ['gift shipping cost', 'cost to ship christmas gifts', 'holiday shipping budget', 'shipping as percent of gift budget'],
  updated: '2026-12-04',
  inputs: [
    { id: 'packages', label: 'Packages to mail', type: 'number', default: 8, min: 0, step: 1, info: 'One per recipient or box.' },
    { id: 'postage', label: 'Average postage per package', type: 'number', prefix: '$', default: 11.5, min: 0, step: 0.25, info: 'Use a quote from your carrier.' },
    { id: 'packing', label: 'Packing per package', type: 'number', prefix: '$', default: 2.25, min: 0, step: 0.25, info: 'Box, tape, padding and wrap.' },
    { id: 'gift', label: 'Average gift value per package', type: 'number', prefix: '$', default: 60, min: 0, step: 1, info: 'What you spend on the gift itself.' },
  ],
  outputs: [
    { id: 'total', label: 'Total shipping cost', format: 'currency', primary: true, info: 'Packages × (postage + packing).' },
    { id: 'perPackage', label: 'Shipping per package', format: 'currency', info: 'Postage + packing.' },
    { id: 'share', label: 'Shipping as share of gift spend', format: 'percent', info: 'Total shipping ÷ total gift value.' },
  ],
  compute: (v) => {
    const n = num(v.packages), p = num(v.postage), k = num(v.packing), g = num(v.gift);
    if ([n, p, k, g].some((x) => x === null)) return { total: null };
    const N = n as number, P = p as number, K = k as number, Gv = g as number;
    if ([N, P, K, Gv].some((x) => x < 0)) return { total: null, error: 'Enter amounts of zero or more.' };
    const perPackage = P + K;
    const total = N * perPackage;
    const giftTotal = N * Gv;
    const share = giftTotal > 0 ? (total / giftTotal) * 100 : null;
    return {
      total, perPackage, share,
      tone: 'ok',
      chart: { type: 'bar' as const, title: 'Gifts vs shipping', categories: ['Gifts', 'Shipping'], series: [{ name: 'Total', values: [giftTotal, total] }], format: { format: 'currency' as const }, highlight: 1 },
      badge: share === null ? undefined : `${fmt(share, 1)}% on top of the gifts`,
      note: 'Get a quote for the heavy boxes, since postage rises with weight.',
      steps: [
        `Shipping per package = $${fmt(P)} + $${fmt(K)} = $${fmt(perPackage)}`,
        `Total = ${fmt(N, 0)} × $${fmt(perPackage)} = $${fmt(total)}`,
        share === null ? 'No gift value entered, so there is no share to show.' : `Share = $${fmt(total)} ÷ $${fmt(giftTotal)} = ${fmt(share, 1)}%`,
      ],
    };
  },
  content: {
    formula: ['Shipping per package = postage + packing', 'Total shipping = packages × shipping per package', 'Share of gift spend = total shipping ÷ (packages × gift value)'],
    body: [
      'Mailing gifts is easy to forget when you set a budget. This calculator adds the postage and packing on top, so you can see what the gifts really cost to send.',
      'Prices are your own inputs and nothing is saved. It runs in your browser.',
    ],
    faq: [
      { q: 'What does shipping 8 gifts cost?', a: 'At $11.50 postage and $2.25 packing, each is $13.75, so 8 packages cost $110.' },
      { q: 'How much of the budget is that?', a: '8 gifts at $60 total $480, and $110 ÷ $480 is 22.9%.' },
      { q: 'Does it include insurance?', a: 'Only if you add it to the postage figure.' },
      { q: 'Are the prices from a carrier?', a: 'No. Use a quote from your own carrier.' },
    ],
  },
  related: ['holiday-card-cost', 'free-shipping-threshold', 'holiday-tipping-budget', 'gift-return-deadline'],
  examples: [
    // 11.5+2.25=13.75; *8=110; gifts 480; 110/480=22.9166667%
    { values: { packages: 8, postage: 11.5, packing: 2.25, gift: 60 }, expect: { perPackage: 13.75, total: 110, share: 22.9166667 }, tolerance: 1e-6 },
  ],
});
