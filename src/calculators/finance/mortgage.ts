import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { amortizedPayment, CURRENCY, money, moneyDonut, pct, toMonths, YEAR_S } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'mortgage',
  title: 'Mortgage Calculator',
  category: 'finance',
  description: 'Estimate your full monthly mortgage payment — principal and interest plus property tax, insurance, HOA and PMI.',
  keywords: ['mortgage payment', 'home loan', 'PITI', 'house payment', 'PMI', 'amortization', 'monthly mortgage'],
  popular: true,
  inputs: [
    { id: 'price', label: 'Home price', type: 'number', prefix: '$', default: 400000, min: 0, step: 1000, info: 'The purchase price of the home — the agreed offer, or the list price if you are still shopping.' },
    {
      id: 'downType',
      label: 'Down payment entered as',
      type: 'select',
      segmented: true,
      default: 'percent',
      options: [
        { value: 'percent', label: '% of price' },
        { value: 'amount', label: '$ amount' },
      ],
      info: 'Choose whether to type your down payment as a percentage of the price or as a dollar figure.',
    },
    { id: 'downPercent', label: 'Down payment', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 0.5, showWhen: { input: 'downType', is: 'percent' }, info: 'The share of the price you pay up front. Conventional loans allow as little as 3%; 20% avoids PMI.' },
    { id: 'downAmount', label: 'Down payment', type: 'number', prefix: '$', default: 80000, min: 0, step: 1000, showWhen: { input: 'downType', is: 'amount' }, info: 'The cash you put toward the purchase at closing, not counting closing costs.' },
    { id: 'rate', label: 'Interest rate', type: 'number', suffix: '%', default: 6.5, min: 0, step: 0.125, info: 'The annual note rate on your loan (not the APR). Check a lender quote or recent average 30-year fixed rates.' },
    { id: 'term', label: 'Loan term', type: 'number', unit: 'time', units: ['yr', 'mo'], defaultUnit: 'yr', default: 30, min: 0, info: 'How long you have to repay the loan. 30 years is most common; 15-year loans have higher payments but far less interest.' },
    { id: 'taxRate', label: 'Property tax (per year)', type: 'number', suffix: '% of price', default: 1.1, min: 0, step: 0.05, optional: true, info: 'Yearly property tax as a share of the home value. U.S. averages are about 0.3%–2.2%; the county assessor or listing shows the real bill.' },
    { id: 'insurance', label: 'Homeowners insurance (per year)', type: 'number', prefix: '$', default: 1800, min: 0, optional: true, info: 'Your annual homeowners policy premium. Get a quote from an insurer; $1,200–$3,000 is typical, more in storm-prone areas.' },
    { id: 'hoa', label: 'HOA dues (per month)', type: 'number', prefix: '$', min: 0, optional: true, placeholder: '0', info: 'Monthly homeowners-association fees for condos and planned communities. The listing usually states them; leave blank if none.' },
    { id: 'pmiRate', label: 'PMI rate (per year)', type: 'number', suffix: '% of loan', default: 0.5, min: 0, step: 0.05, optional: true, help: 'Only charged when the down payment is under 20%.', info: 'Private mortgage insurance, charged yearly as a percentage of the loan when you put down less than 20%. Typically 0.3%–1.5% depending on credit score.' },
    { id: 'holdYears', label: 'Years until you sell or compare', type: 'number', suffix: 'years', default: 7, min: 0, step: 1, optional: true, help: 'Used for the balance, equity and interest figures below. Not a claim about how long people stay.', info: 'Pick a point in time, such as when you might sell or refinance. The calculator shows what you would still owe and have paid by then. It is capped at the loan term.' },
  ],
  outputs: [
    { id: 'monthly', label: 'Total monthly payment', format: 'currency', primary: true, info: 'Everything you pay each month: principal, interest, property tax, insurance, HOA and PMI combined.' },
    { id: 'pi', label: 'Principal & interest', format: 'currency', info: 'The fixed loan payment itself. It stays the same for the whole term on a fixed-rate mortgage.' },
    { id: 'monthlyTax', label: 'Property tax', format: 'currency', info: 'One twelfth of the yearly property tax, usually collected by the lender into escrow.' },
    { id: 'monthlyInsurance', label: 'Homeowners insurance', format: 'currency', info: 'One twelfth of the yearly insurance premium, usually paid through escrow.' },
    { id: 'monthlyHoa', label: 'HOA dues', format: 'currency', info: 'Monthly association dues, paid directly to the HOA rather than the lender.' },
    { id: 'monthlyPmi', label: 'PMI', format: 'currency', info: 'Monthly mortgage insurance. It is zero with 20% or more down and can be removed once you reach 20% equity.' },
    { id: 'loanAmount', label: 'Loan amount', format: 'currency', info: 'The amount you borrow: the home price minus your down payment.' },
    { id: 'downPaid', label: 'Down payment', format: 'currency', info: 'Your down payment in dollars, whichever way you entered it.' },
    { id: 'totalInterest', label: 'Total interest over the loan', format: 'currency', info: 'All interest paid if you keep the loan for its full term with no extra payments.' },
    { id: 'holdBalance', label: 'Loan balance at that point', format: 'currency', info: 'What you would still owe on the loan after the chosen number of years of regular payments.' },
    { id: 'holdEquity', label: 'Equity at that point', format: 'currency', info: 'Home price minus the remaining balance. It assumes the home is still worth the purchase price, so it ignores any rise or fall in value.' },
    { id: 'holdInterest', label: 'Interest paid by then', format: 'currency', info: 'The interest portion of all principal-and-interest payments made up to that point.' },
    { id: 'holdPrincipal', label: 'Principal paid by then', format: 'currency', info: 'How much of the loan you have paid down by that point, not counting your down payment.' },
    { id: 'months', label: 'Payments', format: 'integer', suffix: 'months', info: 'The number of monthly payments in the loan term.' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const rate = num(v.rate);
    const termS = num(v.term);
    const down = v.downType === 'amount' ? num(v.downAmount) : num(v.downPercent);
    if (price === null || down === null || rate === null || termS === null) return { monthly: null };
    if (price <= 0 || down < 0 || rate < 0) return { monthly: null };
    const n = toMonths(termS);
    if (n <= 0) return { monthly: null, error: 'Enter a loan term of at least one month.' };
    const downPaid = v.downType === 'amount' ? down : (price * down) / 100;
    if (downPaid > price) return { monthly: null, error: 'The down payment is larger than the home price.' };
    const loan = price - downPaid;
    const ltv = loan / price;
    const pi = loan > 0 ? amortizedPayment(loan, rate, n) : 0;
    const monthlyTax = (price * (num(v.taxRate) ?? 0)) / 100 / 12;
    const monthlyInsurance = (num(v.insurance) ?? 0) / 12;
    const monthlyHoa = num(v.hoa) ?? 0;
    const monthlyPmi = ltv > 0.8 ? (loan * (num(v.pmiRate) ?? 0)) / 100 / 12 : 0;
    const monthly = pi + monthlyTax + monthlyInsurance + monthlyHoa + monthlyPmi;
    const totalInterest = pi * n - loan;
    // Yearly balance for the chart.
    const r = rate / 100 / 12;
    const years: number[] = [0];
    const balance: number[] = [loan];
    const equity: number[] = [downPaid];
    const holdYrs = Math.max(0, num(v.holdYears) ?? 7);
    const holdN = Math.min(n, Math.round(holdYrs * 12));
    let holdBalance = loan;
    const barYears: string[] = [];
    const yearPrincipal: number[] = [];
    const yearInterest: number[] = [];
    let yp = 0;
    let yi = 0;
    let bal = loan;
    for (let m = 1; m <= n; m++) {
      const interest = bal * r;
      const principal = Math.min(bal, pi - interest);
      yi += interest;
      yp += principal;
      bal = Math.max(0, bal - principal);
      if (m === holdN) holdBalance = bal;
      if (m % 12 === 0 || m === n) {
        barYears.push(String(Math.ceil(m / 12)));
        yearPrincipal.push(yp);
        yearInterest.push(yi);
        yp = 0;
        yi = 0;
      }
      if (m % 12 === 0 || m === n) {
        years.push(+(m / 12).toFixed(2));
        balance.push(bal);
        equity.push(price - bal);
      }
    }
    return {
      monthly,
      pi,
      monthlyTax,
      monthlyInsurance,
      monthlyHoa,
      monthlyPmi,
      loanAmount: loan,
      downPaid,
      totalInterest,
      holdBalance,
      holdEquity: price - holdBalance,
      holdInterest: pi * holdN - (loan - holdBalance),
      holdPrincipal: loan - holdBalance,
      months: n,
      chart: [
        moneyDonut(
          'Monthly payment breakdown',
          [
            { label: 'Principal & interest', value: pi },
            { label: 'Property tax', value: monthlyTax },
            { label: 'Insurance', value: monthlyInsurance },
            { label: 'HOA', value: monthlyHoa },
            { label: 'PMI', value: monthlyPmi },
          ],
          money(monthly, 0),
          'per month',
        ),
        { type: 'line', title: 'Loan balance and equity (at purchase price)', x: years, xLabel: 'Years', yFormat: CURRENCY, series: [{ name: 'Loan balance', values: balance }, { name: 'Your equity', values: equity }] },
        { type: 'bar', title: 'Principal vs interest paid each year', categories: barYears, format: CURRENCY, stacked: true, series: [{ name: 'Principal', values: yearPrincipal }, { name: 'Interest', values: yearInterest }] },
      ],
      steps: [
        `Loan = ${money(price, 0)} − ${money(downPaid, 0)} down = ${money(loan, 0)} (loan-to-value ${pct(ltv, 1)})`,
        `Monthly rate r = ${rate}% ÷ 12; n = ${n} payments`,
        `Principal & interest = L·r ÷ (1 − (1 + r)^−n) = ${money(pi)}`,
        `+ tax ${money(monthlyTax)} + insurance ${money(monthlyInsurance)} + HOA ${money(monthlyHoa)} + PMI ${money(monthlyPmi)} = ${money(monthly)}`,
      ],
      note:
        ltv > 0.8
          ? `With ${pct(1 - ltv, 1)} down you will likely pay PMI until the balance falls to 80% of the home's original value.`
          : `With ${pct(1 - ltv, 1)} down there is no PMI. Over ${+(n / 12).toFixed(1)} years you would pay ${money(totalInterest, 0)} in interest.`,
    };
  },
  content: {
    formula: [
      'P&I = L · r ÷ (1 − (1 + r)^−n)',
      'L = home price − down payment, r = annual rate ÷ 12, n = years × 12',
      'Monthly payment = P&I + property tax ÷ 12 + insurance ÷ 12 + HOA + PMI',
    ],
    sections: [
      {
        heading: 'Why early payments are mostly interest',
        paragraphs: [
          'Each month the interest is the current balance times the monthly rate, and whatever is left of the payment reduces the balance. At the start the balance is at its highest, so interest takes most of the payment. On a $320,000 loan at 6.5%, the first payment of $2,022.62 includes $1,733.33 of interest and only $289.29 of principal.',
          'As the balance falls, the interest share shrinks and the principal share grows, even though the payment stays the same. The yearly bar chart shows this shift. It is also why extra principal early in the loan saves the most interest.',
        ],
      },
      {
        heading: 'How a rate change moves the payment',
        paragraphs: [
          'For the same loan and term, a higher rate raises the payment and the total interest. Try changing the rate by 0.5 points and watch the principal-and-interest line. On a 30-year loan the payment moves by roughly 5% for every half point.',
          'Refinancing or buying points changes the rate, but the balance you owe by a given year still follows the same math. The balance, equity and interest figures above update with every input so you can compare options side by side.',
        ],
      },
      {
        heading: 'Worked example: what 10% down adds',
        paragraphs: [
          'Take a $400,000 home at 6.5% over 30 years. With 20% down the loan is $320,000, the principal-and-interest payment is $2,022.62 and there is no PMI. With 10% down the loan is $360,000, the payment is $2,275.44, and at a 0.5% PMI rate the PMI adds $150.00 a month ($360,000 × 0.5% ÷ 12).',
          'Adding the $366.67 of monthly property tax and $150.00 of insurance from the defaults, the full monthly payment is about $2,942.11, against $2,539.29 with 20% down. That is roughly $403 a month more, of which $150 is PMI that can end once your balance reaches 80% of the original value.',
        ],
      },
    ],
    body: [
      'A mortgage payment has two layers. The core is principal and interest (P&I): a fixed amount, set by the loan size, rate and term, that pays the loan off exactly on schedule. On top of that most lenders collect property tax and homeowners insurance through an escrow account, and some homes add HOA dues and private mortgage insurance. Lenders call the full bundle PITI — principal, interest, taxes and insurance.',
      'Property tax is entered as a yearly percentage of the home price because that is how it is usually quoted; U.S. effective rates range from about 0.3% to over 2% depending on the state and county. Check the listing or the county assessor for the real figure, since a new purchase often triggers a reassessment.',
      'Private mortgage insurance protects the lender when you put down less than 20% on a conventional loan. It typically costs 0.3%–1.5% of the loan per year. You can ask to cancel it once your balance reaches 80% of the original value, and it ends automatically at 78%. FHA loans use a different mortgage insurance premium that this calculator does not model.',
      'The total interest figure shows how much the loan really costs. On a 30-year loan it often exceeds half the amount borrowed. A 15-year term, a bigger down payment or occasional extra principal payments all shrink it.',
      'Next step: once you have a payment you can live with, check what price fits your income in the home affordability calculator, compare buying with renting in rent vs buy, see whether paying points for a lower rate is worth it in the mortgage points calculator, or test a lower rate later in the refinance calculator. Each is linked under Related calculators below.',
    ],
    faq: [
      { q: 'How much of my income should go to the mortgage?', a: 'A common guideline is to keep the full housing payment under 28% of gross monthly income and all debt payments under 36%. Lenders may approve more, but staying under these levels leaves room for savings and surprises.' },
      { q: 'Is it worth putting 20% down?', a: 'Putting 20% down avoids PMI and lowers the payment, but it is not required. If a large down payment would empty your emergency fund, a smaller one with PMI for a few years can be the safer choice.' },
      { q: 'Why will my real payment differ from this estimate?', a: 'Escrow amounts change when tax bills and insurance premiums change, and lenders may hold a cushion in escrow. Your Loan Estimate shows the exact figures for your loan.' },
      { q: 'When does this calculator add PMI?', a: 'It adds PMI whenever the loan is more than 80% of the home price, meaning less than 20% down. The monthly charge is the loan amount times your PMI rate, divided by 12. For example, $300,000 with $30,000 down at a 0.6% PMI rate adds $135 a month. At exactly 20% down or more, PMI is zero.' },
      { q: 'How much interest will I pay over a 30-year mortgage?', a: 'Total interest is the principal-and-interest payment times the number of payments, minus the loan. On a $400,000 home with 20% down at 6.5% over 30 years, the payment is about $2,022.62 and total interest is roughly $408,000, more than the $320,000 borrowed.' },
      { q: 'How much do I still owe after 7 years?', a: 'Balance after k payments is L·(1 + r)^k − P&I·((1 + r)^k − 1) ÷ r. For $320,000 at 6.5% over 30 years, 84 payments leave a balance of about $289,332, so you have paid down about $30,668 of principal and roughly $139,232 in interest. Use the "years until you sell or compare" box to change the point in time.' },
      { q: 'How is equity calculated here?', a: 'Equity is the home price minus the remaining loan balance, so it includes your down payment. It assumes the home is worth what you paid. A real sale price, selling costs and any price change will move your actual equity.' },
      { q: 'Why does my balance fall so slowly at first?', a: 'Early payments are mostly interest, because interest is charged on the full balance. In year 1 of the $320,000 example only about $3,577 of the $24,271 paid goes to principal. The share grows every year.' },
      { q: 'How much does PMI cost?', a: 'Here PMI is the loan amount times your PMI rate, divided by 12. On a $400,000 home with 10% down ($360,000 loan) at a 0.5% rate it is $150.00 a month; with 5% down ($380,000 loan) at the same rate it is $158.33. Your real rate depends on your credit score and loan type, so use the quote on your Loan Estimate.' },
      { q: 'How much more is the payment with 10% down instead of 20%?', a: 'On a $400,000 home at 6.5% over 30 years, principal and interest rise from $2,022.62 to $2,275.44 because the loan grows from $320,000 to $360,000. Add $150.00 of PMI at a 0.5% rate and the extra cost is about $403 a month with the default tax and insurance.' },
      { q: 'How much interest is in the first mortgage payment?', a: 'Multiply the balance by the monthly rate. For $320,000 at 6.5%, that is $320,000 × 0.065 ÷ 12 = $1,733.33, so $289.29 of the $2,022.62 payment reduces the loan.' },
    ],
  },
  related: ['mortgage-recast', 'home-affordability', 'refinance', 'loan', 'apr', 'income-tax', 'arm-payment-reset', 'extra-mortgage-payment', 'biweekly-mortgage', 'mortgage-points', 'rent-vs-buy'],
  examples: [
    {
      values: { price: 400000, downType: 'percent', downPercent: 20, downAmount: null, rate: 6.5, term: 30 * YEAR_S, taxRate: 1.1, insurance: 1800, hoa: null, pmiRate: 0.5 },
      expect: { pi: 2022.62, monthlyTax: 366.67, monthlyPmi: 0, monthly: 2539.29, loanAmount: 320000 },
      tolerance: 0.00001,
    },
    {
      values: { price: 400000, downType: 'percent', downPercent: 20, downAmount: null, rate: 6.5, term: 30 * YEAR_S, taxRate: 1.1, insurance: 1800, hoa: null, pmiRate: 0.5, holdYears: 7 },
      expect: { holdBalance: 289331.98, holdEquity: 110668.02, holdPrincipal: 30668.02, holdInterest: 139231.87 },
      tolerance: 0.00001,
    },
    {
      values: { price: 400000, downType: 'percent', downPercent: 20, downAmount: null, rate: 6.5, term: 30 * YEAR_S, taxRate: 1.1, insurance: 1800, hoa: null, pmiRate: 0.5, holdYears: 1 },
      expect: { holdBalance: 316423.28, holdPrincipal: 3576.72, holdInterest: 20694.69 },
      tolerance: 0.00001,
    },
    {
      values: { price: 300000, downType: 'amount', downPercent: null, downAmount: 30000, rate: 6, term: 30 * YEAR_S, taxRate: 0, insurance: 0, hoa: 100, pmiRate: 0.6 },
      expect: { pi: 1618.79, monthlyPmi: 135, monthly: 1853.79 },
      tolerance: 0.00001,
    },
    {
      values: { price: 400000, downType: 'percent', downPercent: 10, downAmount: null, rate: 6.5, term: 30 * YEAR_S, taxRate: 1.1, insurance: 1800, hoa: null, pmiRate: 0.5 },
      expect: { loanAmount: 360000, pi: 2275.44, monthlyPmi: 150, monthly: 2942.11 },
      tolerance: 0.00001,
    },
  ],
});
