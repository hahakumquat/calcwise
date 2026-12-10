import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { amortizedPayment, money } from '../../lib/helpers/finance';

const CUTS: Record<string, number[]> = {
  '2-1': [2, 1],
  '1-0': [1],
  '3-2-1': [3, 2, 1],
};

export default defineCalculator({
  slug: 'temporary-rate-buydown',
  title: '2-1 Mortgage Buydown Cost Calculator',
  category: 'finance',
  description: 'See your payment each year of a 2-1, 1-0 or 3-2-1 buydown, how much it saves, and the subsidy a seller or builder must prepay at closing.',
  keywords: ['2-1 buydown calculator', 'temporary rate buydown', '3-2-1 buydown', '1-0 buydown', 'seller paid buydown cost'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'loan', label: 'Loan amount', type: 'number', prefix: '$', default: 400000, min: 1, step: 5000, info: 'The amount you borrow, not the home price.' },
    { id: 'rate', label: 'Note rate', type: 'number', suffix: '%', default: 6.5, min: 0.5, max: 30, step: 0.125, info: 'The full rate written on the loan. It applies from the first payment after the buydown ends.' },
    { id: 'years', label: 'Loan term (years)', type: 'number', default: 30, min: 5, max: 40, step: 1, info: 'Length of the mortgage.' },
    {
      id: 'type',
      label: 'Buydown type',
      type: 'select',
      default: '2-1',
      options: [
        { value: '2-1', label: '2-1 (2 points lower in year 1, 1 in year 2)' },
        { value: '1-0', label: '1-0 (1 point lower in year 1)' },
        { value: '3-2-1', label: '3-2-1 (3, 2, then 1 point lower)' },
      ],
      info: 'How far below the note rate you pay in each of the first years.',
    },
  ],
  outputs: [
    { id: 'subsidy', label: 'Subsidy to prepay', format: 'currency', precision: 0, primary: true, info: 'The extra interest the lender must be paid up front, usually by the seller or builder, into an escrow account.' },
    { id: 'full', label: 'Payment at the note rate', format: 'currency', precision: 2, info: 'Principal and interest from the first payment after the buydown ends.' },
    { id: 'y1', label: 'Payment in year 1', format: 'currency', precision: 2, info: 'Principal and interest at the reduced rate.' },
    { id: 'y1save', label: 'Saving in year 1', format: 'currency', precision: 0, info: 'Twelve times the drop from the note-rate payment.' },
  ],
  compute: (v) => {
    const loan = num(v.loan);
    const rate = num(v.rate);
    const years = num(v.years);
    const cuts = CUTS[String(v.type)];
    if (loan === null || rate === null || years === null || !cuts) return { subsidy: null };
    if (loan <= 0 || rate <= 0 || years < 5) return { subsidy: null };
    const n = Math.round(years * 12);
    const note = amortizedPayment(loan, rate, n);
    const pays = cuts.map((c) => amortizedPayment(loan, Math.max(0, rate - c), n));
    const yearSave = pays.map((p) => 12 * (note - p));
    const subsidy = yearSave.reduce((a, b) => a + b, 0);
    const cats = [...cuts.map((_, i) => `Year ${i + 1}`), `Year ${cuts.length + 1}+`];
    return {
      subsidy,
      full: note,
      y1: pays[0],
      y1save: yearSave[0],
      chart: {
        type: 'bar',
        title: 'Monthly payment by year',
        categories: cats,
        series: [{ name: 'Payment', values: [...pays, note] }],
        format: { format: 'currency', precision: 0 },
        highlight: cuts.length,
      },
      steps: [
        `Note-rate payment at ${rate}% = ${money(note)}`,
        ...cuts.map((c, i) => `Year ${i + 1} at ${+(rate - c).toFixed(3)}% = ${money(pays[i])}, saving ${money(yearSave[i], 0)} for the year`),
        `Subsidy = ${yearSave.map((s) => money(s, 0)).join(' + ')} = ${money(subsidy, 0)}`,
      ],
      note: 'Plan your budget around the full payment: the lower payments end after the buydown.',
    };
  },
  content: {
    formula: [
      'Payment at a rate = loan × r ÷ (1 − (1 + r)⁻ⁿ), r = yearly rate ÷ 12, n = months in the term',
      'Reduced payment in year k = payment at (note rate − cut for year k)',
      'Subsidy = sum over buydown years of 12 × (note-rate payment − reduced payment)',
    ],
    body: [
      'A temporary buydown lowers your mortgage rate for the first one to three years, then the rate steps up to the note rate for the rest of the loan. Sellers and builders often pay for it as an incentive. The loan is still built on the note rate: the lender collects the difference between the full payment and your reduced payment from an escrow account that was funded at closing.',
      'For a $400,000 30-year loan at a 6.5% note rate, the full payment is $2,528.27. A 2-1 buydown drops year 1 to 4.5% ($2,026.74) and year 2 to 5.5% ($2,271.16). The subsidy is 12 × $501.53 + 12 × $257.12, about $9,104. From year 3 on you pay $2,528.27.',
      'The lower payments are real, but the rate is not permanent. Plan for the full payment, and remember that a seller who pays the subsidy might have accepted a lower price instead. Compare it with a permanent rate cut using the mortgage points calculator.',
    ],
    faq: [
      { q: 'Who pays for a 2-1 buydown?', a: 'Usually the seller or builder, as a concession. You can also pay it yourself. Either way the subsidy is paid into escrow at closing and the lender draws on it each month.' },
      { q: 'Is the lower rate permanent?', a: 'No. A 2-1 buydown lasts two years, a 1-0 buydown one year and a 3-2-1 buydown three. After that you pay the note rate.' },
      { q: 'How is a buydown different from mortgage points?', a: 'Points buy a lower rate for the whole loan. A temporary buydown only lowers the first years, so it costs less up front but saves nothing after the buydown ends.' },
      { q: 'Can I refinance later?', a: 'Yes. If rates fall you can refinance, but any unused subsidy may not come back to you, so ask the lender what happens to it.' },
      { q: 'Does the lender qualify me at the lower payment?', a: 'Usually no. Lenders typically qualify you at the full note-rate payment, so check your loan estimate.' },
    ],
    sources: [
      { label: 'CFPB: What are discount points and lender credits?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-are-points-and-lender-credits-and-how-do-they-work-en-136/' },
    ],
  },
  related: ['mortgage', 'mortgage-points', 'refinance', 'home-affordability'],
  examples: [
    {
      // python: 400000 @6.5%/360 note 2528.2721; yr1 4.5% 2026.7412; yr2 5.5% 2271.1560; subsidy 6018.3703 + 3085.3931 = 9103.7633
      values: { loan: 400000, rate: 6.5, years: 30, type: '2-1' },
      expect: { full: 2528.27, y1: 2026.74, y1save: 6018.37, subsidy: 9103.76 },
      tolerance: 1e-2,
    },
    {
      // 300000 @7%: note 1995.9075; yr1 5% 1610.4649; yr2 6% 1798.6516; subsidy 4625.3114 + 2367.0709 = 6992.3823
      values: { loan: 300000, rate: 7, years: 30, type: '2-1' },
      expect: { full: 1995.91, y1: 1610.46, subsidy: 6992.38 },
      tolerance: 1e-2,
    },
    {
      // 250000 @6%: note 1498.8763; yr1 4% 1193.5382; yr2 5% 1342.0541; subsidy 3664.0569 + 1881.8671 = 5545.9240
      values: { loan: 250000, rate: 6, years: 30, type: '2-1' },
      expect: { full: 1498.88, y1: 1193.54, subsidy: 5545.92 },
      tolerance: 1e-2,
    },
    {
      // 400000 @6.5%: 1-0 -> yr1 5.5% saves 3085.3931
      values: { loan: 400000, rate: 6.5, years: 30, type: '1-0' },
      expect: { y1save: 3085.39, subsidy: 3085.39 },
      tolerance: 1e-2,
    },
    {
      // 400000 @6.5%: 3-2-1 -> 8785.1201 + 6018.3703 + 3085.3931 = 17888.8834
      values: { loan: 400000, rate: 6.5, years: 30, type: '3-2-1' },
      expect: { y1save: 8785.12, subsidy: 17888.88 },
      tolerance: 1e-2,
    },
  ],
});
