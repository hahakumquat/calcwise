import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { amortizedPayment, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'seller-credit-vs-price-cut',
  title: 'Seller Credit vs Price Cut Calculator',
  category: 'finance',
  description: 'Compare a seller credit with an equal price cut: the monthly saving, months for the cut to repay the credit, and which wins for how long you stay.',
  keywords: ['seller credit vs price reduction', 'seller concession vs lower price', 'seller credit calculator', 'price cut or closing cost credit', 'negotiate home price'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'price', label: 'Asking price', type: 'number', prefix: '$', default: 400000, min: 1, step: 5000, info: 'The agreed price before any concession.' },
    { id: 'down', label: 'Down payment', type: 'number', suffix: '%', default: 20, min: 0, max: 99, step: 1, info: 'Share of the price you pay in cash. It is the same percentage in both offers.' },
    { id: 'rate', label: 'Interest rate', type: 'number', suffix: '%', default: 6.5, min: 0.1, max: 30, step: 0.125, info: 'Your mortgage rate.' },
    { id: 'years', label: 'Loan term (years)', type: 'number', default: 30, min: 5, max: 40, step: 1, info: 'Length of the mortgage.' },
    { id: 'amount', label: 'Concession amount', type: 'number', prefix: '$', default: 8000, min: 1, step: 500, info: 'The credit the seller would give, or the same dollars taken off the price.' },
    { id: 'hold', label: 'Years you will keep the loan', type: 'number', default: 7, min: 1, max: 40, step: 1, info: 'You sell or refinance after this long.' },
  ],
  outputs: [
    { id: 'saving', label: 'Monthly saving from the price cut', format: 'currency', precision: 2, primary: true, info: 'How much lower your payment is with the price cut than with the credit.' },
    { id: 'payCredit', label: 'Payment with the credit', format: 'currency', precision: 2, info: 'Principal and interest on the full price.' },
    { id: 'payCut', label: 'Payment with the price cut', format: 'currency', precision: 2, info: 'Principal and interest on the reduced price.' },
    { id: 'breakEven', label: 'Months for the cut to repay the credit', format: 'number', precision: 0, info: 'The credit amount divided by the monthly saving.' },
    { id: 'holdSaving', label: 'Saving from the cut over your stay', format: 'currency', precision: 0, info: 'Monthly saving times the months you keep the loan.' },
    { id: 'downDiff', label: 'Less cash down with the price cut', format: 'currency', precision: 0, info: 'The concession times your down payment percentage. It is extra cash you keep with a price cut.' },
    { id: 'verdict', label: 'Over your stay', format: 'text', info: 'Compares the credit with the total payment saving from the cut. Ignores the lower down payment.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const down = num(v.down);
    const rate = num(v.rate);
    const years = num(v.years);
    const amount = num(v.amount);
    const hold = num(v.hold);
    if ([price, down, rate, years, amount, hold].some((x) => x === null)) return { saving: null };
    if (price! <= 0 || down! < 0 || down! >= 100 || rate! <= 0 || years! < 5 || amount! <= 0 || amount! >= price! || hold! < 1) return { saving: null };
    const n = Math.round(years! * 12);
    const d = down! / 100;
    const payCredit = amortizedPayment(price! * (1 - d), rate!, n);
    const payCut = amortizedPayment((price! - amount!) * (1 - d), rate!, n);
    const saving = payCredit - payCut;
    const breakEven = amount! / saving;
    const holdMonths = Math.min(hold!, years!) * 12;
    const holdSaving = saving * holdMonths;
    const downDiff = amount! * d;
    const creditWins = amount! > holdSaving;
    const verdict = creditWins
      ? `The credit is worth more: ${money(amount!, 0)} now beats ${money(holdSaving, 0)} of lower payments`
      : `The price cut is worth more: ${money(holdSaving, 0)} of lower payments beats ${money(amount!, 0)} now`;
    return {
      saving,
      payCredit,
      payCut,
      breakEven,
      holdSaving,
      downDiff,
      verdict,
      chart: {
        type: 'bar',
        title: 'Value of each offer over your stay',
        categories: ['Seller credit', 'Price cut'],
        series: [{ name: 'Value', values: [amount!, holdSaving] }],
        format: { format: 'currency', precision: 0 },
        highlight: creditWins ? 0 : 1,
      },
      steps: [
        `Payment on the full price = ${money(payCredit)}`,
        `Payment on the price less ${money(amount!, 0)} = ${money(payCut)}`,
        `Monthly saving = ${money(saving)}, so the cut repays the credit in ${money(breakEven, 0).replace('$', '')} months`,
        `Saving over ${+(holdMonths / 12).toFixed(2)} years = ${money(saving)} × ${holdMonths} = ${money(holdSaving, 0)}`,
      ],
      note: 'This ignores property tax, mortgage insurance and the interest you could earn on the credit. Many loans cap how large a seller credit can be.',
    };
  },
  content: {
    formula: [
      'Payment = loan × r ÷ (1 − (1 + r)⁻ⁿ), r = yearly rate ÷ 12, n = months',
      'Loan with credit = price × (1 − down%); loan with cut = (price − concession) × (1 − down%)',
      'Monthly saving = payment with credit − payment with cut; months to repay = concession ÷ monthly saving',
    ],
    body: [
      'When a seller offers to help, you can often take the money as a credit toward closing costs or as a lower price. The same dollars do different jobs. A credit cuts the cash you need on closing day. A price cut shrinks the loan, so you pay a little less every month for as long as you keep it.',
      'On a $400,000 home with 20% down at 6.5% over 30 years, an $8,000 price cut lowers the payment from $2,022.62 to $1,982.17, a saving of $40.45 a month. It would take about 198 months, nearly 16.5 years, for those savings to add up to the $8,000 credit. If you keep the loan 7 years, the cut saves $3,398, so the credit wins.',
      'A price cut also lowers your down payment by the concession times your down payment percentage ($1,600 in this example), and it can lower your property tax. A credit is worth more the shorter you stay. Use the 2-1 buydown calculator if you want to put the credit toward your rate instead.',
    ],
    faq: [
      { q: 'Why does a credit usually beat a price cut?', a: 'A price cut only returns a few dollars a month, because you pay interest on a smaller loan. For stays shorter than the break-even months, the cash up front is worth more.' },
      { q: 'Does a lower price help with the appraisal or taxes?', a: 'It can. A lower price may make an appraisal easier to meet and may reduce property tax. This calculator does not include either effect.' },
      { q: 'Are there limits on seller credits?', a: 'Yes. Loan programs cap seller concessions at a share of the price, and the cap depends on the loan type and your down payment. Ask your lender.' },
      { q: 'What can I do with the credit?', a: 'Usually closing costs, prepaid items or a rate buydown. It generally cannot be paid to you as cash.' },
      { q: 'Does this include mortgage insurance?', a: 'No. With less than 20% down, a lower price also lowers mortgage insurance, which makes the price cut look slightly better than shown.' },
    ],
    sources: [
      { label: 'CFPB: What are closing costs?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-are-closing-costs-en-1873/' },
    ],
  },
  related: ['temporary-rate-buydown', 'mortgage', 'mortgage-points', 'home-affordability'],
  examples: [
    {
      // python: 2022.6177 / 1982.1653 / saving 40.4524 / 197.76 months / 7y 3398.00 / down 1600
      values: { price: 400000, down: 20, rate: 6.5, years: 30, amount: 8000, hold: 7 },
      expect: { payCredit: 2022.62, payCut: 1982.17, saving: 40.45, breakEven: 198, holdSaving: 3398, downDiff: 1600 },
      tolerance: 0.5,
    },
    {
      // 350000, 10%, 7%, 10500: 2095.7029 / 2032.8318 / 62.8711 / 167.01 / 5281.17 / 1050
      values: { price: 350000, down: 10, rate: 7, years: 30, amount: 10500, hold: 7 },
      expect: { payCredit: 2095.7, payCut: 2032.83, saving: 62.87, breakEven: 167, holdSaving: 5281.17, downDiff: 1050 },
      tolerance: 0.5,
    },
    {
      // 500000, 5%, 6%, 15000: 2847.865 / 2762.429 / 85.4359 / 175.57 / 7176.62 / 750
      values: { price: 500000, down: 5, rate: 6, years: 30, amount: 15000, hold: 7 },
      expect: { payCredit: 2847.87, payCut: 2762.43, saving: 85.44, breakEven: 176, holdSaving: 7176.62, downDiff: 750 },
      tolerance: 0.5,
    },
  ],
});
