import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'college-savings-goal',
  title: 'College Savings Goal Calculator',
  category: 'finance',
  description: 'Find the monthly amount to save for college, using your own tuition inflation and return rates, the years until school and what you have saved.',
  keywords: ['college savings calculator', 'how much to save for college', '529 monthly contribution calculator', 'tuition inflation calculator', 'college savings goal'],
  updated: '2026-11-30',
  popular: false,
  inputs: [
    { id: 'cost', label: 'Yearly cost today', type: 'number', prefix: '$', default: 30000, min: 0, step: 1000, info: 'Tuition, housing and fees for one year at today\'s prices.' },
    { id: 'infl', label: 'Tuition inflation per year', type: 'number', suffix: '%', default: 4, min: 0, max: 20, step: 0.5, info: 'How fast you assume the yearly cost rises.' },
    { id: 'years', label: 'Years until college starts', type: 'number', default: 10, min: 1, max: 30, step: 1, info: 'Counted from today until the first school year begins.' },
    { id: 'school', label: 'Years of college', type: 'number', default: 4, min: 1, max: 8, step: 1, info: 'How many school years you want to pay for.' },
    { id: 'saved', label: 'Already saved', type: 'number', prefix: '$', default: 5000, min: 0, step: 500, info: 'What is in the college fund today.' },
    { id: 'rate', label: 'Expected yearly return', type: 'number', suffix: '%', default: 6, min: 0, max: 20, step: 0.5, info: 'An assumption you choose, not a forecast.' },
  ],
  outputs: [
    { id: 'monthly', label: 'Monthly amount to save', format: 'currency', primary: true, info: 'Paid at the end of each month until college starts.' },
    { id: 'need', label: 'Needed when college starts', format: 'currency', info: 'Cost of all school years, with later years discounted because the balance keeps earning.' },
    { id: 'grown', label: 'Your savings grown by then', format: 'currency', info: 'What the amount you already saved becomes.' },
    { id: 'gap', label: 'Gap to fill', format: 'currency', info: 'Needed amount minus your savings grown.' },
    { id: 'total', label: 'Total you contribute', format: 'currency', info: 'Monthly amount times the months until college.' },
  ],
  compute: (v) => {
    const cost = num(v.cost);
    const infl = num(v.infl);
    const years = num(v.years);
    const school = num(v.school);
    const saved = num(v.saved);
    const rate = num(v.rate);
    if (cost === null || infl === null || years === null || school === null || saved === null || rate === null) return { monthly: null };
    if (cost <= 0) return { monthly: null, error: 'Enter a yearly cost above zero.' };
    if (years < 1 || school < 1) return { monthly: null, error: 'Enter at least 1 year until college and 1 year of college.' };
    if (saved < 0 || rate < 0 || infl < 0) return { monthly: null, error: 'Amounts and rates cannot be negative.' };
    const r = rate / 100 / 12;
    const n = Math.round(years * 12);
    const yrs = Math.round(years);
    const sy = Math.round(school);
    let need = 0;
    for (let k = 0; k < sy; k++) need += (cost * Math.pow(1 + infl / 100, yrs + k)) / Math.pow(1 + r, 12 * k);
    const grown = saved * Math.pow(1 + r, n);
    const gap = Math.max(0, need - grown);
    const monthly = r === 0 ? gap / n : (gap * r) / (Math.pow(1 + r, n) - 1);
    const bal = (m: number) => saved * Math.pow(1 + r, m) + (r === 0 ? monthly * m : (monthly * (Math.pow(1 + r, m) - 1)) / r);
    const x: number[] = [];
    const s: number[] = [];
    for (let y = 0; y <= yrs; y++) { x.push(y); s.push(bal(y * 12)); }
    return {
      monthly,
      need,
      grown,
      gap,
      total: monthly * n,
      tone: gap === 0 ? 'good' : 'neutral',
      badge: gap === 0 ? 'Already on track' : `${money(monthly, 0)} a month`,
      chart: {
        type: 'line',
        title: 'Your college fund until school starts',
        x,
        xLabel: 'Years from today',
        yFormat: { format: 'currency', precision: 0 },
        series: [{ name: 'Balance', values: s }],
      },
      steps: [
        `Cost at start of school year 1 = ${money(cost, 0)} × (1 + ${infl}%)^${yrs}; later years are inflated further and discounted at the monthly return`,
        `Needed at start = ${money(need)}; savings grown = ${money(saved, 0)} × (1 + r)^${n} = ${money(grown)}`,
        `Gap = ${money(gap)}; monthly = gap × r ÷ ((1 + r)^${n} − 1) = ${money(monthly)}`,
      ],
      note: 'Returns are an assumption you type, not a forecast. Contributions are made at the end of each month; fees, taxes, scholarships and financial aid are ignored.',
    } as never;
  },
  content: {
    formula: [
      'Needed at start = sum over each school year k (0, 1, …) of cost × (1 + inflation)^(years + k) ÷ (1 + r)^(12k)',
      'Savings grown = saved × (1 + r)^n, where r = yearly return ÷ 12 and n = months until college',
      'Monthly = (needed − savings grown) × r ÷ ((1 + r)^n − 1), or gap ÷ n when r = 0',
    ],
    body: [
      'College costs rise every year, so the price you see today is not the price your child will pay. This calculator inflates the yearly cost to each school year, then works out the monthly amount that closes the gap between what you need and what your current savings will grow to.',
      'Take $30,000 a year today, 4% tuition inflation, college starting in 10 years and lasting 4. The four years cost about $172,263 measured at the start, with later years discounted because the balance keeps earning 6% while you spend it. Your $5,000 grows to about $9,097, leaving a gap of about $163,166, or about $995.64 a month.',
      'Try a lower return or higher inflation to see a range. Results are arithmetic on the numbers you type, not advice or a forecast.',
    ],
    faq: [
      { q: 'How much should I save each month for college?', a: 'Enter today\'s yearly cost, tuition inflation, years until college, years of college, what you have saved and your expected return. With the defaults ($30,000 a year, 4% inflation, 10 years, 4 years of school, $5,000 saved, 6% return) it is about $995.64 a month.' },
      { q: 'When are contributions counted?', a: 'At the end of each month, until college starts. The balance keeps earning the same return while you pay for later school years.' },
      { q: 'Does this include fees, taxes, scholarships or aid?', a: 'No. Fees, taxes, scholarships and financial aid are ignored, so real needs may be lower or higher.' },
      { q: 'What if the return is 0%?', a: 'Then the money does not grow. The gap is simply divided by the number of months. For $20,000 a year, no inflation, 4 school years starting in 5 years and nothing saved, you need $80,000, or $1,333.33 a month.' },
    ],
    sources: [
      { label: 'Saving for college (Investor.gov, SEC)', url: 'https://www.investor.gov/introduction-investing/investing-basics/save-and-invest/saving-college' },
      { label: 'Future value of an annuity (Investopedia)', url: 'https://www.investopedia.com/terms/f/future-value-annuity.asp' },
    ],
  },
  related: ['trump-account-growth', '529-state-deduction', 'college-net-price', 'savings-goal', 'gift-tax-annual-exclusion', 'paycheck-savings-goal'],
  examples: [
    // need = sum_{k=0..3} 30000*1.04^(10+k)/(1.005)^(12k) = 172,262.62; grown = 5000*1.005^120 = 9,096.98
    // gap = 163,165.64; monthly = gap*0.005/(1.005^120-1) = 995.64; total = 119,477.39
    { values: { cost: 30000, infl: 4, years: 10, school: 4, saved: 5000, rate: 6 }, expect: { need: 172262.62, grown: 9096.98, gap: 163165.64, monthly: 995.64, total: 119477.39 }, tolerance: 0.01 },
    // zero rate: need 4 x 20,000 = 80,000; monthly = 80,000 / 60
    { values: { cost: 20000, infl: 0, years: 5, school: 4, saved: 0, rate: 0 }, expect: { need: 80000, monthly: 1333.33, total: 80000 }, tolerance: 0.01 },
  ],
});
