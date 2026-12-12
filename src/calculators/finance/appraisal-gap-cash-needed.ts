import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'appraisal-gap-cash-needed',
  title: 'Appraisal Gap Cash Needed Calculator',
  category: 'finance',
  description: 'Your offer is above the appraisal? See the extra cash you need at closing, your real down payment percent, and whether your savings cover it.',
  keywords: ['appraisal gap calculator', 'house appraised for less than offer', 'appraisal gap cash needed', 'low appraisal what to do', 'appraisal gap coverage'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'offer', label: 'Offer price', type: 'number', prefix: '$', default: 450000, min: 1, step: 5000, info: 'The contract price you agreed with the seller.' },
    { id: 'appraised', label: 'Appraised value', type: 'number', prefix: '$', default: 430000, min: 1, step: 5000, info: 'What the lender\'s appraiser says the home is worth.' },
    { id: 'down', label: 'Planned down payment', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 0.5, info: 'Percent of the offer price you planned to put down.' },
    { id: 'cash', label: 'Cash you have for down payment and gap', type: 'number', prefix: '$', default: 60000, min: 0, step: 1000, info: 'Savings you can use at closing, before closing costs.' },
  ],
  outputs: [
    { id: 'needed', label: 'Cash needed for down payment and gap', format: 'currency', precision: 0, primary: true, info: 'Offer price minus the loan the lender will make. Closing costs are not included.' },
    { id: 'extra', label: 'Extra cash versus your plan', format: 'currency', precision: 0, info: 'The gap you must cover on top of the planned down payment.' },
    { id: 'effective', label: 'Effective down payment', format: 'percent', precision: 1, info: 'Cash needed as a share of the offer price.' },
    { id: 'left', label: 'Cash left (negative means short)', format: 'currency', precision: 0, info: 'Your cash minus the cash needed.' },
  ],
  compute: (v) => {
    const offer = num(v.offer);
    const appraised = num(v.appraised);
    const down = num(v.down);
    const cash = num(v.cash);
    if (offer === null || appraised === null || down === null || cash === null) return { needed: null };
    if (offer <= 0 || appraised <= 0 || down < 0 || down > 100 || cash < 0) return { needed: null };
    const basis = Math.min(offer, appraised);
    const loan = (1 - down / 100) * basis;
    const needed = offer - loan;
    const planned = (down / 100) * offer;
    const extra = appraised >= offer ? 0 : needed - planned;
    const left = cash - needed;
    const gap = Math.max(0, offer - appraised);
    const short = left < 0;
    return {
      needed,
      extra,
      effective: needed / offer,
      left,
      tone: short ? 'bad' : gap > 0 ? 'warn' : 'good',
      badge: short ? `Short by ${money(-left, 0)}` : gap > 0 ? 'Gap covered' : 'No gap',
      chart: {
        type: 'bar',
        title: 'Cash needed at closing',
        categories: ['Planned down payment', 'Down payment plus gap', 'Cash you have'],
        series: [{ name: 'Cash', values: [planned, needed, cash] }],
        format: { format: 'currency', precision: 0 },
        highlight: 1,
      },
      steps: [
        `Lender lends on the lower of price and value: ${money(basis, 0)}`,
        `Loan = ${money(basis, 0)} × ${+(100 - down).toFixed(3)}% = ${money(loan, 0)}`,
        `Cash needed = ${money(offer, 0)} − ${money(loan, 0)} = ${money(needed, 0)}`,
        gap > 0 ? `Extra versus plan = ${money(needed, 0)} − ${money(planned, 0)} = ${money(extra, 0)}` : 'No appraisal gap, so no extra cash is needed',
      ],
      note: gap > 0
        ? `The appraisal is ${money(gap, 0)} below the offer, so you cover that gap plus ${+down.toFixed(3)}% of the appraised value as down payment. Closing costs are not included. This is an estimate, not lending advice.`
        : 'The appraisal meets the offer, so there is no gap. Closing costs are not included. This is an estimate, not lending advice.',
    };
  },
  content: {
    formula: [
      'Loan = (1 − down payment %) × the lower of offer price and appraised value',
      'Cash needed = offer price − loan',
      'Extra cash = cash needed − down payment % × offer price (zero when the appraisal is at or above the offer)',
      'Effective down payment % = cash needed ÷ offer price',
    ],
    body: [
      'A lender normally lends against the lower of the purchase price and the appraised value. If you agree to pay $450,000 and the home appraises at $430,000, a 10% down payment loan is based on $430,000, so the loan is $387,000 and you must bring the other $63,000.',
      'You had planned $45,000 (10% of $450,000), so the gap costs you $18,000 more: 90% of the $20,000 shortfall. Your effective down payment rises to 14.0%. With $60,000 in savings you would be $3,000 short, before closing costs.',
      'This is general arithmetic, not lending advice. Your lender, loan program and contract decide what is allowed. Use the closing costs estimator to add fees on top.',
    ],
    faq: [
      { q: 'Who pays the appraisal gap?', a: 'You do, unless the seller lowers the price or the lender accepts a higher value after a review. In the example the gap is $20,000 and costs you $18,000 extra at 10% down.' },
      { q: 'Does the lender lend on the price or the appraisal?', a: 'Generally on the lower of the two. That is why a low appraisal raises the cash you need: the loan shrinks but the price stays the same.' },
      { q: 'What are my options if the appraisal is low?', a: 'You can ask the seller to cut the price, negotiate to split the gap, pay the gap in cash if your contract has an appraisal gap clause, or ask the lender to review the value with better comparable sales. You can also walk away if your contract has an appraisal contingency.' },
      { q: 'Does this include closing costs?', a: 'No. The result is the down payment plus the gap only. Add closing costs with the closing costs estimator.' },
      { q: 'Is this lending or financial advice?', a: 'No. It is an estimate based on the simple rule above. Ask your lender and agent how your loan and contract treat a low appraisal.' },
    ],
    sources: [],
  },
  related: ['closing-costs-estimator', 'escalation-clause-cost', 'mortgage', 'down-payment-savings'],
  examples: [
    {
      // python: loan 0.9*430000 = 387000; needed 450000-387000 = 63000; planned 45000; extra 18000 (0.9*20000); effective 63000/450000 = 0.14; left 60000-63000 = -3000
      values: { offer: 450000, appraised: 430000, down: 10, cash: 60000 },
      expect: { needed: 63000, extra: 18000, effective: 0.14, left: -3000 },
      tolerance: 1e-6,
    },
    {
      // appraisal >= offer: loan 0.8*300000 = 240000; needed 60000; extra 0; effective 0.2; left 10000
      values: { offer: 300000, appraised: 310000, down: 20, cash: 70000 },
      expect: { needed: 60000, extra: 0, effective: 0.2, left: 10000 },
      tolerance: 1e-6,
    },
  ],
});
