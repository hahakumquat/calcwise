import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const pct = (n: number, d = 2) => `${(+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d })}%`;

export default defineCalculator({
  slug: 'rental-property-calculator',
  title: 'Rental Property Calculator',
  category: 'finance',
  description: 'Estimate a rental property\'s cash flow, NOI, cap rate, cash-on-cash return and DSCR from the price, loan, rent and running costs.',
  keywords: ['rental property calculator', 'rental property cash flow', 'rental income calculator', 'investment property calculator', 'cap rate', 'cash on cash return', 'DSCR'],
  updated: '2026-11-29',
  inputs: [
    { id: 'price', label: 'Purchase price', type: 'number', prefix: '$', default: 300000, min: 1, step: 5000, info: 'What you pay for the property.' },
    { id: 'down', label: 'Down payment', type: 'number', suffix: '%', default: 25, min: 0, max: 100, step: 1, info: 'Share of the price you pay in cash. Investment loans often ask for 20% to 25%.' },
    { id: 'rate', label: 'Mortgage interest rate', type: 'number', suffix: '%', default: 7, min: 0, max: 30, step: 0.125, info: 'The yearly rate on the loan.' },
    { id: 'term', label: 'Loan term', type: 'number', suffix: 'years', default: 30, min: 1, max: 50, step: 1, info: 'Length of the mortgage in years.' },
    { id: 'rent', label: 'Monthly rent', type: 'number', prefix: '$', default: 2400, min: 0, step: 50, info: 'Total rent at full occupancy.' },
    { id: 'vacancy', label: 'Vacancy', type: 'number', suffix: '%', default: 5, min: 0, max: 100, step: 1, info: 'Share of the year the property is empty or rent goes unpaid.' },
    { id: 'tax', label: 'Property tax (% of price per year)', type: 'number', suffix: '%', default: 1.1, min: 0, max: 10, step: 0.1, info: 'Yearly property tax as a percent of the price. Check your county rate.' },
    { id: 'insurance', label: 'Insurance per year', type: 'number', prefix: '$', default: 1500, min: 0, step: 100, info: 'Landlord insurance for the year.' },
    { id: 'maint', label: 'Maintenance (% of price per year)', type: 'number', suffix: '%', default: 1, min: 0, max: 10, step: 0.1, info: 'Repairs and upkeep. 1% of the price a year is a common rule of thumb.' },
    { id: 'mgmt', label: 'Property management (% of rent collected)', type: 'number', suffix: '%', default: 8, min: 0, max: 100, step: 0.5, info: 'Fee charged by a manager, as a percent of rent actually collected. Use 0 if you manage it yourself.' },
    { id: 'closing', label: 'Closing costs (% of price)', type: 'number', suffix: '%', default: 3, min: 0, max: 20, step: 0.5, info: 'One-time costs to buy. They count as cash you invest.' },
  ],
  outputs: [
    { id: 'annualCf', label: 'Cash flow per year', format: 'currency', precision: 0, primary: true, info: 'Net operating income minus the year\'s mortgage payments. Negative means you top it up from your own pocket.' },
    { id: 'monthlyCf', label: 'Cash flow per month', format: 'currency', precision: 0, info: 'Yearly cash flow divided by 12.' },
    { id: 'noi', label: 'Net operating income (year)', format: 'currency', precision: 0, info: 'Rent collected minus tax, insurance, maintenance and management. Before the mortgage.' },
    { id: 'cap', label: 'Cap rate', format: 'number', precision: 2, suffix: '%', info: 'Net operating income divided by the purchase price.' },
    { id: 'coc', label: 'Cash-on-cash return', format: 'number', precision: 2, suffix: '%', info: 'Yearly cash flow divided by the cash you invest (down payment plus closing costs).' },
    { id: 'dscr', label: 'DSCR', format: 'number', precision: 2, info: 'Net operating income divided by yearly mortgage payments. Lenders often want 1.25 or more. Blank if there is no loan.' },
    { id: 'cash', label: 'Cash invested', format: 'currency', precision: 0, info: 'Down payment plus closing costs.' },
    { id: 'payment', label: 'Mortgage payment per month', format: 'currency', info: 'Principal and interest only.' },
  ],
  compute: (v) => {
    const none = { annualCf: null };
    const price = num(v.price);
    const down = num(v.down);
    const rate = num(v.rate);
    const term = num(v.term);
    const rent = num(v.rent);
    const vacancy = num(v.vacancy);
    const taxP = num(v.tax);
    const ins = num(v.insurance);
    const maintP = num(v.maint);
    const mgmtP = num(v.mgmt);
    const closingP = num(v.closing);
    if ([price, down, rate, term, rent, vacancy, taxP, ins, maintP, mgmtP, closingP].some((x) => x === null)) return none;
    if (price! <= 0 || down! < 0 || down! > 100 || rate! < 0 || term! < 1 || rent! < 0 || vacancy! < 0 || vacancy! > 100 || taxP! < 0 || ins! < 0 || maintP! < 0 || mgmtP! < 0 || mgmtP! > 100 || closingP! < 0) return none;

    const loan = price! * (1 - down! / 100);
    const n = Math.round(term!) * 12;
    const r = rate! / 100 / 12;
    const payment = loan === 0 ? 0 : r === 0 ? loan / n : (loan * r) / (1 - (1 + r) ** -n);
    const debt = payment * 12;

    const gross = rent! * 12;
    const vacancyLoss = gross * (vacancy! / 100);
    const collected = gross - vacancyLoss;
    const tax = (price! * taxP!) / 100;
    const maint = (price! * maintP!) / 100;
    const mgmt = (collected * mgmtP!) / 100;
    const opex = tax + ins! + maint + mgmt;
    const noi = collected - opex;
    const annualCf = noi - debt;
    const cash = (price! * (down! + closingP!)) / 100;
    const cap = (noi / price!) * 100;
    const coc = cash > 0 ? (annualCf / cash) * 100 : null;
    const dscr = debt > 0 ? noi / debt : null;

    const tone = annualCf < 0 ? 'bad' : dscr !== null && dscr < 1.25 ? 'warn' : coc !== null && coc < 4 ? 'ok' : 'good';
    const badge = annualCf < 0 ? 'Loses money' : dscr !== null && dscr < 1.25 ? 'Thin cushion' : coc !== null && coc < 4 ? 'Low return' : 'Cash-flow positive';

    const notes: string[] = [];
    if (annualCf < 0) notes.push(`This deal loses ${money(-annualCf)} a year after the mortgage, so you would add cash each month to hold it.`);
    else notes.push(`This deal brings in ${money(annualCf)} a year after the mortgage.`);
    if (dscr !== null && dscr < 1) notes.push('Rent does not cover the mortgage, so a lender would likely decline a loan like this on rent alone.');
    else if (dscr !== null && dscr < 1.25) notes.push('Rent covers the mortgage but with a thin cushion; many lenders want a DSCR of 1.25.');

    // Where each rent dollar goes: costs, then what is left after the loan.
    const bars: [string, number][] = [
      ['Vacancy', vacancyLoss],
      ['Property tax', tax],
      ['Insurance', ins!],
      ['Maintenance', maint],
      ['Management', mgmt],
      ['Mortgage', debt],
      [annualCf >= 0 ? 'Left over' : 'Shortfall', Math.abs(annualCf)],
    ];
    return {
      annualCf,
      monthlyCf: annualCf / 12,
      noi,
      cap,
      coc,
      dscr,
      cash,
      payment,
      tone,
      badge,
      note: notes.join(' '),
      chart: {
        type: 'bar',
        title: `Where a year of full rent (${money(gross)}) goes`,
        categories: bars.map((b) => b[0]),
        series: [{ name: 'Dollars per year', values: bars.map((b) => b[1]) }],
        format: CURRENCY,
        highlight: bars.length - 1,
        horizontal: true,
      },
      steps: [
        `Rent collected = ${money(rent!)} × 12 × (1 − ${pct(vacancy!)}) = ${money(collected)}`,
        `Operating costs = tax ${money(tax)} + insurance ${money(ins!)} + maintenance ${money(maint)} + management ${money(mgmt)} = ${money(opex)}`,
        `NOI = ${money(collected)} − ${money(opex)} = ${money(noi)}; cap rate = ${pct(cap)}`,
        `Mortgage on ${money(loan)}: ${money(payment)} a month, ${money(debt)} a year; cash flow = ${money(noi)} − ${money(debt)} = ${money(annualCf)}`,
        `Cash invested = ${money(price!)} × (${pct(down!)} + ${pct(closingP!)}) = ${money(cash)}; cash-on-cash = ${coc === null ? 'n/a' : pct(coc)}; DSCR = ${dscr === null ? 'n/a (no loan)' : dscr.toFixed(2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Loan = price × (1 − down%); payment M = loan·r ÷ (1 − (1 + r)^−n), with r = rate ÷ 12 and n = years × 12 (loan ÷ n if the rate is 0)',
      'Rent collected = monthly rent × 12 × (1 − vacancy); NOI = collected − tax − insurance − maintenance − management',
      'Cash flow = NOI − 12 × M; cap rate = NOI ÷ price; DSCR = NOI ÷ (12 × M)',
      'Cash invested = price × (down% + closing%); cash-on-cash = cash flow ÷ cash invested',
    ],
    body: [
      'This calculator builds a one-year rental pro forma from the purchase price, the loan and the running costs. It gives you the numbers investors and lenders use: cash flow, net operating income (NOI), cap rate, cash-on-cash return and debt service coverage ratio (DSCR).',
      'Start with rent, then take off vacancy. Property tax and maintenance are entered as a percent of the price, insurance as a dollar amount, and management as a percent of the rent you actually collect. What is left is NOI. The mortgage comes out after that, which gives cash flow.',
      'Cap rate ignores the loan, so it compares properties on equal terms. Cash-on-cash and DSCR depend on the loan. Cash-on-cash divides cash flow by the cash you put in, including closing costs. DSCR shows how many times NOI covers the mortgage payments; below 1.00 means the rent alone does not pay the loan.',
      'The defaults are rules of thumb, not quotes. Real tax, insurance and repair costs vary a lot by location and age of the property, and this model leaves out income tax, depreciation, rent growth, capital expenses and appreciation. Use it to screen deals, then check the numbers for the specific property.',
    ],
    faq: [
      { q: 'What does the default example show?', a: 'A $300,000 property with 25% down at 7% for 30 years, rent of $2,400 a month and 5% vacancy. Rent collected is $27,360. After $3,300 tax, $1,500 insurance, $3,000 maintenance and $2,188.80 management, NOI is $17,371.20. The mortgage is $1,496.93 a month ($17,963.17 a year), so cash flow is about −$592 a year. Cap rate is 5.79%, DSCR is 0.97 and cash-on-cash is −0.70% on $84,000 invested.' },
      { q: 'What is included in cash invested?', a: 'The down payment plus closing costs. In the default example that is $75,000 plus 3% of the price, $9,000, for $84,000. Repairs you pay for up front are not included, so add them to the closing cost percent if you want them counted.' },
      { q: 'Why is cash flow negative when the cap rate looks fine?', a: 'Cap rate ignores the mortgage. If the loan rate is higher than the cap rate and you borrow a lot, the payments can be larger than NOI. In the default example the cap rate is 5.79% but the loan costs 7%, so cash flow is negative.' },
      { q: 'What DSCR do I need?', a: 'Rental-based (DSCR) loans commonly ask for about 1.0 to 1.25 or more, but lenders set their own limits. Below 1.00, NOI does not cover the mortgage payments.' },
      { q: 'What if I pay cash or the rate is 0%?', a: 'With a 100% down payment there is no mortgage, so cash flow equals NOI and DSCR is left blank. A 0% rate is handled by dividing the loan evenly over the term. If cash invested is zero, cash-on-cash is left blank.' },
    ],
    sources: [
      { label: 'Capitalization rate (Investopedia)', url: 'https://www.investopedia.com/terms/c/capitalizationrate.asp' },
      { label: 'Net operating income (Investopedia)', url: 'https://www.investopedia.com/terms/n/noi.asp' },
      { label: 'Standard loan amortization formula (fixed-rate installment loans)' },
    ],
  },
  related: ['cap-rate-calculator', 'cash-on-cash-return', 'dscr-calculator', 'rental-rules-screen', 'mortgage', 'rent-vs-buy'],
  examples: [
    // loan 225,000; r = 7%/12; M = 1496.9306; debt 17,963.1674. Collected 27,360; tax 3,300; maint 3,000; mgmt 2,188.80; NOI 17,371.20.
    // Cash flow -591.9674; cap 17,371.2/300,000 = 5.7904%; cash 75,000 + 9,000 = 84,000; CoC -0.70472%; DSCR 0.96705. Checked with a script.
    { values: { price: 300000, down: 25, rate: 7, term: 30, rent: 2400, vacancy: 5, tax: 1.1, insurance: 1500, maint: 1, mgmt: 8, closing: 3 }, expect: { annualCf: -591.9673698379229, monthlyCf: -49.33061415316024, noi: 17371.2, cap: 5.7904, coc: -0.7047230593308607, dscr: 0.967045490494516, cash: 84000, payment: 1496.9306141531601 }, tolerance: 1e-6 },
    // All cash, 0% rate: 24,000 rent - 2,000 tax = 22,000 (tax is 1% of 200,000 = 2,000); no loan so cash flow = NOI; cap = CoC = 22,000/200,000 = 11%; monthly 1,833.33.
    { values: { price: 200000, down: 100, rate: 0, term: 30, rent: 2000, vacancy: 0, tax: 1, insurance: 0, maint: 0, mgmt: 0, closing: 0 }, expect: { annualCf: 22000, monthlyCf: 1833.3333333333333, noi: 22000, cap: 11, coc: 11, cash: 200000, payment: 0 }, tolerance: 1e-9 },
    // 0% rate: loan 80,000 / 120 = 666.667/month = 8,000/yr; NOI 12,000; cash flow 4,000; cash 20,000 -> CoC 20%; DSCR 1.5; cap 12%.
    { values: { price: 100000, down: 20, rate: 0, term: 10, rent: 1000, vacancy: 0, tax: 0, insurance: 0, maint: 0, mgmt: 0, closing: 0 }, expect: { annualCf: 4000, noi: 12000, cap: 12, coc: 20, dscr: 1.5, cash: 20000, payment: 666.6666666666666 }, tolerance: 1e-9 },
  ],
});
