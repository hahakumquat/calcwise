import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'closing-costs-estimator',
  title: 'Home Closing Costs and Cash to Close Calculator',
  category: 'finance',
  description: 'Estimate home closing costs and the total cash to close from the price, down payment, lender fees, prepaid taxes, insurance and interest.',
  keywords: ['closing costs calculator', 'how much cash to close', 'home closing costs estimator', 'cash to close calculator', 'buyer closing costs'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'price', label: 'Home price', type: 'number', prefix: '$', default: 400000, min: 0, step: 5000, info: 'The purchase price.' },
    { id: 'down', label: 'Down payment', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 1, info: 'Share of the price you pay up front.' },
    { id: 'lenderPct', label: 'Lender fees', type: 'number', suffix: '% of loan', default: 1, min: 0, max: 10, step: 0.25, info: 'Origination, underwriting and points as a percent of the loan. Use your loan estimate.' },
    { id: 'title', label: 'Title and settlement', type: 'number', prefix: '$', default: 1800, min: 0, step: 100, info: 'Title search, title insurance, escrow and recording fees.' },
    { id: 'appraisal', label: 'Appraisal and inspection', type: 'number', prefix: '$', default: 600, min: 0, step: 50, info: 'Appraisal, home inspection and similar third-party reports.' },
    { id: 'other', label: 'Other fees', type: 'number', prefix: '$', default: 1200, min: 0, step: 100, info: 'Credit report, survey, flood certificate, attorney and anything else listed.' },
    { id: 'tax', label: 'Annual property tax', type: 'number', prefix: '$', default: 4800, min: 0, step: 100, info: 'Yearly property tax bill.' },
    { id: 'taxMonths', label: 'Months of tax prepaid', type: 'number', default: 3, min: 0, max: 24, step: 1, info: 'Months of property tax collected into escrow at closing.' },
    { id: 'insurance', label: 'Homeowners insurance prepaid', type: 'number', prefix: '$', default: 1500, min: 0, step: 100, info: 'First-year premium, often paid at closing.' },
    { id: 'rate', label: 'Mortgage rate', type: 'number', suffix: '%', default: 6.5, min: 0, max: 30, step: 0.125, info: 'Interest rate, used for prepaid interest.' },
    { id: 'days', label: 'Days of prepaid interest', type: 'number', default: 15, min: 0, max: 60, step: 1, info: 'Interest from the closing date to the end of that month.' },
  ],
  outputs: [
    { id: 'cash', label: 'Total cash to close', format: 'currency', precision: 0, primary: true, info: 'Down payment plus closing costs.' },
    { id: 'closing', label: 'Closing costs', format: 'currency', precision: 0, info: 'Lender, title, appraisal, other fees, prepaid taxes, insurance and prepaid interest.' },
    { id: 'closingPct', label: 'Closing costs as % of price', format: 'percent', precision: 2, info: 'Closing costs divided by the home price, not the loan.' },
    { id: 'downAmt', label: 'Down payment', format: 'currency', precision: 0, info: 'Price × down payment %.' },
    { id: 'loan', label: 'Loan amount', format: 'currency', precision: 0, info: 'Price minus the down payment.' },
  ],
  compute: (v) => {
    const raw = [v.price, v.down, v.lenderPct, v.title, v.appraisal, v.other, v.tax, v.taxMonths, v.insurance, v.rate, v.days].map(num);
    if (raw.some((x) => x === null)) return { cash: null };
    const [price, down, lenderPct, title, appraisal, other, tax, taxMonths, insurance, rate, days] = raw as number[];
    if (raw.some((x) => (x as number) < 0) || price <= 0 || down > 100) return { cash: null };
    const downAmt = (price * down) / 100;
    const loan = price - downAmt;
    const lender = (loan * lenderPct) / 100;
    const taxes = (tax / 12) * taxMonths;
    const interest = (((loan * rate) / 100) / 365) * days;
    const closing = lender + title + appraisal + other + taxes + insurance + interest;
    const cash = downAmt + closing;
    const closingPct = closing / price;
    return {
      cash,
      closing,
      closingPct,
      downAmt,
      loan,
      tone: 'ok' as const,
      badge: `${fmt(closingPct * 100, 1)}% of price in closing costs`,
      note: `On a ${money(loan, 0)} loan, closing costs are about ${money(closing, 0)} (${fmt(closingPct * 100, 2)}% of the price). With the ${money(downAmt, 0)} down payment you need about ${money(cash, 0)} at closing. These are estimates: fees vary by state and lender, so use your Loan Estimate for real figures.`,
      chart: {
        type: 'donut' as const,
        title: 'Where your closing costs go',
        format: { format: 'currency' as const },
        slices: [
          { label: 'Lender fees', value: +lender.toFixed(2) },
          { label: 'Title and settlement', value: title },
          { label: 'Appraisal and inspection', value: appraisal },
          { label: 'Other fees', value: other },
          { label: 'Prepaid taxes', value: +taxes.toFixed(2) },
          { label: 'Prepaid insurance', value: insurance },
          { label: 'Prepaid interest', value: +interest.toFixed(2) },
        ].filter((s) => s.value > 0),
        centerValue: money(closing, 0),
        centerLabel: 'closing costs',
      },
      steps: [
        `Loan = ${money(price, 0)} × (1 - ${fmt(down)}%) = ${money(loan, 0)}; lender fees = ${money(loan, 0)} × ${fmt(lenderPct)}% = ${money(lender)}`,
        `Prepaid taxes = ${money(tax, 0)} ÷ 12 × ${fmt(taxMonths, 0)} = ${money(taxes)}; prepaid interest = ${money(loan, 0)} × ${fmt(rate)}% ÷ 365 × ${fmt(days, 0)} = ${money(interest)}`,
        `Closing = ${money(closing)} (${fmt(closingPct * 100, 3)}% of price); cash to close = ${money(downAmt, 0)} + ${money(closing)} = ${money(cash)}`,
      ],
    };
  },
  content: {
    formula: [
      'Loan = price × (1 - down payment %)',
      'Lender fees = loan × fee %',
      'Prepaid taxes = annual tax ÷ 12 × months',
      'Prepaid interest = loan × rate ÷ 365 × days',
      'Closing costs = lender + title + appraisal + other + taxes + insurance + interest',
      'Cash to close = price × down payment % + closing costs',
    ],
    body: [
      'Cash to close is more than your down payment. On top of it you pay lender and title fees, plus prepaid items such as property tax, the first year of insurance and interest up to the end of the month. This calculator adds them up so you know how much to have ready.',
      'Example: a $400,000 home with 10% down has a $360,000 loan. Lender fees of 1% are $3,600, three months of $4,800 tax is $1,200, and 15 days of interest at 6.5% is $961.64. With title, appraisal, other fees and insurance, closing costs are $10,861.64, or 2.715% of the price. Add the $40,000 down payment and cash to close is $50,861.64.',
      'These are estimates only. Fees vary by state, lender and loan type, and some can be negotiated or paid by the seller. Your Loan Estimate and Closing Disclosure show the real numbers. This is not financial advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much are closing costs?', a: 'Often a few percent of the price. In the example they are $10,861.64, or 2.715% of the $400,000 price. Your own figure depends on your state, lender and prepaid items.' },
      { q: 'Is the closing cost percent of the price or the loan?', a: 'Here it is a percent of the price, not the loan. Dividing by the loan would give a higher figure, so check which one a source uses.' },
      { q: 'What is cash to close?', a: 'Your down payment plus closing costs, before any credits. In the example, $40,000 + $10,861.64 = $50,861.64.' },
      { q: 'What are prepaid items?', a: 'Costs paid in advance at closing: property tax for some months, the first insurance premium and interest from closing to month end. They fund your escrow rather than being fees.' },
      { q: 'Can I reduce closing costs?', a: 'Sometimes. You can compare lenders, ask the seller for credits or choose a later closing date to cut prepaid interest. Use your Loan Estimate to compare.' },
    ],
    sources: [],
  },
  related: ['mortgage', 'appraisal-gap-cash-needed', 'escalation-clause-cost', 'mortgage-points'],
  examples: [
    // loan 360000; lender 3600; taxes 4800/12*3 = 1200; interest 360000*0.065/365*15 = 961.6438; closing 3600+1800+600+1200+1200+1500+961.6438 = 10861.6438; pct 10861.6438/400000 = 0.0271541; cash 40000+10861.6438 = 50861.6438
    { values: { price: 400000, down: 10, lenderPct: 1, title: 1800, appraisal: 600, other: 1200, tax: 4800, taxMonths: 3, insurance: 1500, rate: 6.5, days: 15 }, expect: { cash: 50861.6438, closing: 10861.6438, closingPct: 0.0271541, downAmt: 40000, loan: 360000 }, tolerance: 0.001 },
  ],
});
