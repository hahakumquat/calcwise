import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'brrrr-cash-left',
  title: 'BRRRR Cash Left in the Deal Calculator',
  category: 'finance',
  description: 'Buy, rehab, rent, refinance, repeat: see how much cash stays trapped in a BRRRR deal after the refinance and what share you get back.',
  keywords: ['brrrr calculator', 'brrrr cash left in deal', 'brrrr refinance cash out', 'infinite return brrrr', '70% rule brrrr'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'price', label: 'Purchase price', type: 'number', prefix: '$', default: 150000, min: 1, step: 5000, info: 'What you pay for the property.' },
    { id: 'rehab', label: 'Rehab cost', type: 'number', prefix: '$', default: 40000, min: 0, step: 1000, info: 'Total renovation spend.' },
    { id: 'closing', label: 'Purchase closing costs', type: 'number', prefix: '$', default: 5000, min: 0, step: 500, info: 'Title, lender and other fees when you buy.' },
    { id: 'holding', label: 'Holding costs during rehab', type: 'number', prefix: '$', default: 6000, min: 0, step: 500, info: 'Interest, taxes, insurance and utilities until it is rented and refinanced.' },
    { id: 'arv', label: 'After-repair value', type: 'number', prefix: '$', default: 250000, min: 1, step: 5000, info: 'What the finished property appraises for.' },
    { id: 'ltv', label: 'Refinance loan-to-value', type: 'number', suffix: '%', default: 75, min: 1, max: 100, step: 1, info: 'The share of the appraised value the new lender will lend. Cash-out refinances on rentals are often capped near 75%.' },
    { id: 'refiCosts', label: 'Refinance closing costs', type: 'number', prefix: '$', default: 3000, min: 0, step: 500, info: 'Fees to close the new loan.' },
  ],
  outputs: [
    { id: 'left', label: 'Cash left in the deal', format: 'currency', precision: 0, primary: true, info: 'Total cash in minus the refinance loan after its closing costs. A negative number means the refinance paid you more than you put in.' },
    { id: 'cashIn', label: 'Total cash in', format: 'currency', precision: 0, info: 'Price + rehab + closing + holding costs.' },
    { id: 'loan', label: 'Refinance loan', format: 'currency', precision: 0, info: 'After-repair value × loan-to-value.' },
    { id: 'out', label: 'Cash out after refi costs', format: 'currency', precision: 0, info: 'The refinance loan minus its closing costs.' },
    { id: 'recovered', label: 'Share of cash recovered', format: 'percent', precision: 1, info: 'Cash out divided by cash in. Over 100% means you pulled out more than you put in.' },
    { id: 'rule', label: '70% rule check', format: 'text', info: 'Rule of thumb: price plus rehab should be at most 70% of the after-repair value.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const rehab = num(v.rehab);
    const closing = num(v.closing);
    const holding = num(v.holding);
    const arv = num(v.arv);
    const ltv = num(v.ltv);
    const refi = num(v.refiCosts);
    if ([price, rehab, closing, holding, arv, ltv, refi].some((x) => x === null)) return { left: null };
    if (price! <= 0 || arv! <= 0 || ltv! <= 0 || ltv! > 100 || rehab! < 0 || closing! < 0 || holding! < 0 || refi! < 0) return { left: null };
    const cashIn = price! + rehab! + closing! + holding!;
    const loan = (arv! * ltv!) / 100;
    const out = loan - refi!;
    const left = cashIn - out;
    const recovered = out / cashIn;
    const cap = 0.7 * arv!;
    const spend = price! + rehab!;
    const rule = spend <= cap
      ? `Passes: ${money(spend, 0)} is within ${money(cap, 0)}`
      : `Fails: ${money(spend, 0)} is over ${money(cap, 0)}`;
    return {
      left,
      cashIn,
      loan,
      out,
      recovered,
      rule,
      chart: {
        type: 'bar',
        title: 'Cash in versus cash out',
        categories: ['Cash in', 'Cash out at refi', 'Cash left'],
        series: [{ name: 'Amount', values: [cashIn, out, left] }],
        format: { format: 'currency', precision: 0 },
        highlight: 2,
      },
      steps: [
        `Cash in = ${money(price!, 0)} + ${money(rehab!, 0)} + ${money(closing!, 0)} + ${money(holding!, 0)} = ${money(cashIn, 0)}`,
        `Refinance loan = ${money(arv!, 0)} × ${ltv}% = ${money(loan, 0)}`,
        `Cash out = ${money(loan, 0)} − ${money(refi!, 0)} = ${money(out, 0)}`,
        `Cash left = ${money(cashIn, 0)} − ${money(out, 0)} = ${money(left, 0)}`,
      ],
      note: left <= 0
        ? 'You pulled out everything you put in, so any rent you keep earning is return on no money of your own.'
        : 'This ignores the new loan payment, which also affects your cash flow. Lenders may require you to own the property for a few months before a cash-out refinance.',
    };
  },
  content: {
    formula: [
      'Cash in = price + rehab + purchase closing costs + holding costs',
      'Refinance loan = after-repair value × loan-to-value; cash out = loan − refinance closing costs',
      'Cash left = cash in − cash out; share recovered = cash out ÷ cash in',
    ],
    body: [
      'BRRRR stands for buy, rehab, rent, refinance, repeat. You buy a property below its fixed-up value, renovate it, rent it, then refinance at the new higher value and use the loan to pay back what you spent. The goal is to leave as little cash as possible in the deal so you can repeat it.',
      'With the default numbers you spend $201,000 in total. A 75% refinance on a $250,000 appraisal gives a $187,500 loan, or $184,500 after $3,000 of costs. You get back about 91.8% of your cash and leave $16,500 in the deal.',
      'The 70% rule is a quick screen for finding deals: price plus rehab should be no more than 70% of the after-repair value. The defaults spend $190,000 against a $175,000 limit, so they fail it. Check the monthly payment on the new loan with the rental property calculator, because a bigger loan lowers your cash flow.',
    ],
    faq: [
      { q: 'What does BRRRR stand for?', a: 'Buy, rehab, rent, refinance, repeat. You recover your cash through a cash-out refinance and use it on the next property.' },
      { q: 'What is the 70% rule?', a: 'A screening rule that price plus rehab should be at most 70% of the after-repair value. It leaves room for costs and profit. It is a rule of thumb, not a guarantee.' },
      { q: 'Can the cash left be negative?', a: 'Yes. If the loan after costs is bigger than everything you spent, the refinance returns more than you put in. Appraisals are the usual risk.' },
      { q: 'How long must I wait before refinancing?', a: 'Many lenders require several months of ownership, called seasoning, before they lend on the appraised value instead of your purchase price. Rules differ by lender.' },
      { q: 'Does the refinance rate matter?', a: 'Yes. A higher loan at a higher rate means a bigger monthly payment, which cuts your rental cash flow. Check cash on cash return after you refinance.' },
    ],
    sources: [
      { label: 'CFPB: What is a cash-out refinance?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-cash-out-refinance-en-2095/' },
    ],
  },
  related: ['rental-property-calculator', 'cash-on-cash-return', 'ltv-ratio', 'mortgage'],
  examples: [
    {
      // python: in 201000, loan 187500, out 184500, left 16500, recovered 91.79%
      values: { price: 150000, rehab: 40000, closing: 5000, holding: 6000, arv: 250000, ltv: 75, refiCosts: 3000 },
      expect: { cashIn: 201000, loan: 187500, out: 184500, left: 16500, recovered: 0.9179 },
      tolerance: 1e-3,
    },
    {
      // in 138000, loan 126000, out 123500, left 14500, 89.49%
      values: { price: 100000, rehab: 30000, closing: 4000, holding: 4000, arv: 180000, ltv: 70, refiCosts: 2500 },
      expect: { cashIn: 138000, loan: 126000, left: 14500, recovered: 0.8949 },
      tolerance: 1e-3,
    },
    {
      // in 277000, loan 195000, out 191500, left 85500, 69.13%
      values: { price: 200000, rehab: 60000, closing: 8000, holding: 9000, arv: 260000, ltv: 75, refiCosts: 3500 },
      expect: { cashIn: 277000, loan: 195000, left: 85500, recovered: 0.6913 },
      tolerance: 1e-3,
    },
  ],
});
