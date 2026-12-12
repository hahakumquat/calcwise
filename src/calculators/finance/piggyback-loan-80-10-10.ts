import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const pmt = (loan: number, annualPct: number, n: number) => {
  const i = annualPct / 100 / 12;
  return i === 0 ? loan / n : (loan * i) / (1 - (1 + i) ** -n);
};

export default defineCalculator({
  slug: 'piggyback-loan-80-10-10',
  title: 'Piggyback Loan (80-10-10) vs PMI',
  category: 'finance',
  description: 'Compare one 90% loan with PMI against an 80-10-10 piggyback loan with a second mortgage. See both monthly payments and the total paid over your horizon.',
  keywords: ['80-10-10 loan calculator', 'piggyback loan calculator', 'piggyback loan vs pmi', '80 10 10 mortgage', 'second mortgage to avoid pmi', 'avoid pmi with 10 percent down'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'price', label: 'Home price', type: 'number', prefix: '$', default: 400000, min: 0, step: 1000, info: 'Purchase price. Both options assume 10% down.' },
    { id: 'rate1', label: 'First-loan interest rate', type: 'number', suffix: '%', default: 6.5, min: 0, step: 0.05, info: 'Annual rate on the single 90% loan and on the 80% first loan. Both run 30 years.' },
    { id: 'rate2', label: 'Second-loan interest rate', type: 'number', suffix: '%', default: 8.5, min: 0, step: 0.05, info: 'Annual rate on the 10% second loan, which runs 20 years here. Second-loan rates and availability vary, so use a lender quote.' },
    { id: 'pmiRate', label: 'PMI rate', type: 'number', suffix: '% a year', default: 0.7, min: 0, step: 0.05, info: 'Annual PMI as a percent of the 90% loan. Read it from your lender estimate.' },
    { id: 'horizon', label: 'Comparison horizon', type: 'number', suffix: 'years', default: 10, min: 1, max: 30, step: 1, info: 'How many years of payments to total up.' },
  ],
  outputs: [
    { id: 'savings', label: 'Piggyback saves over the horizon', format: 'currency', precision: 2, primary: true, info: 'Total paid with one 90% loan plus PMI, minus total paid with the 80-10-10 loans. Negative means the piggyback costs more.' },
    { id: 'payA', label: 'Option A monthly (loan + PMI)', format: 'currency', precision: 2, info: 'Principal and interest on the 90% loan plus PMI, while PMI lasts.' },
    { id: 'payB', label: 'Option B monthly (both loans)', format: 'currency', precision: 2, info: 'First-loan payment plus second-loan payment.' },
    { id: 'pmiMonths', label: 'PMI ends after payment', format: 'number', precision: 0, suffix: 'months', info: 'First payment after which the 90% loan balance is at or below 80% of the price.' },
    { id: 'totalA', label: 'Option A total paid', format: 'currency', precision: 2, info: 'P&I over the horizon plus PMI until it ends.' },
    { id: 'totalB', label: 'Option B total paid', format: 'currency', precision: 2, info: 'Both loans\' payments over the horizon (the second loan stops after 20 years).' },
  ],
  compute: (v) => {
    const price = num(v.price);
    const r1 = num(v.rate1);
    const r2 = num(v.rate2);
    const pmiRate = num(v.pmiRate);
    const horizon = num(v.horizon);
    if (price === null || r1 === null || r2 === null || pmiRate === null || horizon === null) return { savings: null };
    if (price <= 0 || r1 < 0 || r2 < 0 || pmiRate < 0 || horizon < 1) return { savings: null };
    const h = Math.round(horizon * 12);
    const n1 = 360;
    const n2 = 240;
    const loanA = price * 0.9;
    const loan1 = price * 0.8;
    const loan2 = price * 0.1;
    const pA = pmt(loanA, r1, n1);
    const p1 = pmt(loan1, r1, n1);
    const p2 = pmt(loan2, r2, n2);
    const pmiMonthly = (loanA * pmiRate) / 100 / 12;
    const i = r1 / 100 / 12;
    let bal = loanA;
    let pmiEnd = 0;
    for (let k = 1; k <= n1; k++) {
      bal = Math.max(0, bal * (1 + i) - pA);
      if (bal <= 0.8 * price + 1e-9) { pmiEnd = k; break; }
    }
    const pmiPaidMonths = Math.min(pmiEnd, h);
    const totalA = Math.min(h, n1) * pA + pmiPaidMonths * pmiMonthly;
    const totalB = Math.min(h, n1) * p1 + Math.min(h, n2) * p2;
    const savings = totalA - totalB;
    const years = Math.ceil(h / 12);
    const x: number[] = [];
    const sa: number[] = [];
    const sb: number[] = [];
    for (let y = 0; y <= years; y++) {
      const m = Math.min(y * 12, h);
      x.push(y);
      sa.push(Math.min(m, n1) * pA + Math.min(m, pmiEnd) * pmiMonthly);
      sb.push(Math.min(m, n1) * p1 + Math.min(m, n2) * p2);
    }
    return {
      savings,
      payA: pA + pmiMonthly,
      payB: p1 + p2,
      pmiMonths: pmiEnd,
      totalA,
      totalB,
      tone: savings >= 0 ? 'good' : 'warn',
      badge: savings >= 0 ? `Piggyback ${money(savings)} cheaper` : `PMI ${money(-savings)} cheaper`,
      note: `Option A: one ${money(loanA)} loan costs ${money(pA)} plus ${money(pmiMonthly)} PMI = ${money(pA + pmiMonthly)} a month, and PMI ends after payment ${pmiEnd}. Option B: ${money(loan1)} first loan (${money(p1)}) plus ${money(loan2)} second loan (${money(p2)}) = ${money(p1 + p2)} a month. Over ${horizon} years you pay ${money(totalA)} with A and ${money(totalB)} with B. Second-loan terms vary by lender, and a piggyback second loan often has a variable rate; this assumes a fixed one.`,
      chart: {
        type: 'line',
        title: 'Cumulative payments',
        x,
        xLabel: 'Years',
        yFormat: { format: 'currency' },
        series: [
          { name: 'One 90% loan + PMI', values: sa },
          { name: '80-10-10 piggyback', values: sb },
        ],
      },
      steps: [
        `Option A loan = ${money(price)} × 90% = ${money(loanA)}; payment ${money(pA)}`,
        `PMI = ${money(loanA)} × ${pmiRate}% ÷ 12 = ${money(pmiMonthly)} a month until the balance is at or below ${money(price * 0.8)} (payment ${pmiEnd})`,
        `Option B = ${money(loan1)} first loan at ${r1}% (${money(p1)}) + ${money(loan2)} second loan at ${r2}% over 20 years (${money(p2)})`,
        `Over ${h} months: A ${money(totalA)}, B ${money(totalB)}, difference ${money(savings)}`,
      ],
    };
  },
  content: {
    formula: [
      'Payment = L × i ÷ (1 − (1 + i)^−n), with i = annual rate ÷ 12 (first loans n = 360, second loan n = 240)',
      'Option A: loan = 90% of price; monthly cost = payment + loan × PMI rate ÷ 12 until balance ≤ 80% of price',
      'Option B: 80% first loan payment + 10% second loan payment',
      'Total = payments over the horizon (months × payment, PMI only for months it applies); savings = A − B',
    ],
    body: [
      'An 80-10-10 piggyback loan splits the purchase into an 80% first mortgage, a 10% second mortgage and 10% down. Because the first loan is only 80% of the price, no PMI is charged. The trade-off is a second loan, usually at a higher rate. This calculator compares that with one 90% loan that pays PMI until the balance falls to 80% of the price.',
      'Example: a $400,000 home with 10% down. Option A is a $360,000 loan at 6.5% for 30 years: $2,275.44 plus $210.00 PMI at 0.7%, or $2,485.44 a month, and the balance first reaches 80% of the price after payment 95. Option B is a $320,000 first loan ($2,022.62) plus a $40,000 second loan at 8.5% for 20 years ($347.13), $2,369.75 a month. Over 10 years A totals $293,003.39 and B totals $284,369.64, so B is cheaper by $8,633.75.',
      'Results swing with the second-loan rate, your PMI quote and how long you stay. Piggyback loans are less common than they were, many second loans have variable rates, and lender rules differ. Use real quotes for every input. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is an 80-10-10 loan?', a: 'A first mortgage for 80% of the price, a second mortgage for 10% and a 10% down payment. The first loan is at 80%, so no PMI is charged on it.' },
      { q: 'Is a piggyback loan cheaper than PMI?', a: 'It depends on the rates. In the example, 8.5% on the second loan and 0.7% PMI, the piggyback costs $2,369.75 a month against $2,485.44 for the 90% loan with PMI, and saves $8,633.75 over 10 years.' },
      { q: 'When does PMI end in the example?', a: 'The $360,000 loan balance first falls to 80% of the $400,000 price ($320,000) after payment 95, about 7.9 years.' },
      { q: 'Does the second loan keep costing money after PMI ends?', a: 'Yes. The second loan runs its full 20 years in this calculator, so a longer horizon can narrow or reverse the gap. Try a longer horizon to see it.' },
      { q: 'Are the second-loan rate and availability guaranteed?', a: 'No. They vary by lender and credit profile, and many second loans have variable rates. Both rates are inputs here and no lender is implied.' },
    ],
    sources: [
      { label: 'CFPB: What is private mortgage insurance?', url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/' },
      { label: 'CFPB: How do I get rid of private mortgage insurance (PMI)?', url: 'https://www.consumerfinance.gov/ask-cfpb/how-do-i-get-rid-of-private-mortgage-insurance-pmi-en-202/' },
    ],
  },
  related: ['pmi-calculator', 'mortgage', 'mortgage-points', 'extra-mortgage-payment'],
  examples: [
    // A: 360000 loan, P&I 2275.44, PMI 210.00, ends month 95; B: 2022.62 + 347.13; 120 months: A 293003.39, B 284369.64
    { values: { price: 400000, rate1: 6.5, rate2: 8.5, pmiRate: 0.7, horizon: 10 }, expect: { payA: 2485.44, payB: 2369.75, pmiMonths: 95, totalA: 293003.39, totalB: 284369.64, savings: 8633.75 }, tolerance: 0.02 },
    // 300000 at 7% / 10% second, PMI 0.5%, 5 yr: P&I 1796.32, PMI 112.50, ends month 101 (PMI all 60 months); B 1596.73 + 289.51; A 114529.00, B 113173.95
    { values: { price: 300000, rate1: 7, rate2: 10, pmiRate: 0.5, horizon: 5 }, expect: { payA: 1908.82, payB: 1886.23, pmiMonths: 101, totalA: 114529, totalB: 113173.95, savings: 1355.06 }, tolerance: 0.02 },
  ],
});
