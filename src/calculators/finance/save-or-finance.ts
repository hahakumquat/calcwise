import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'save-or-finance',
  title: 'Save Up or Finance: Wait and Pay Cash vs Take the Loan',
  seoTitle: 'Save Up or Finance Calculator',
  metaDescription: 'Should you wait and pay cash or take the loan? Compare the interest a loan costs with the months of saving needed, and the interest your savings earn.',
  updated: '2026-11-30',
  category: 'finance',
  description: 'Compare financing a purchase now with saving up and paying cash: the loan payment and interest, the months you would wait and the interest your savings earn meanwhile.',
  keywords: ['save up or finance', 'pay cash or finance', 'should i wait and save', 'finance vs save calculator', 'save for a car or take a loan', 'wait and pay cash'],
  popular: false,
  inputs: [
    { id: 'price', label: 'Price', type: 'number', prefix: '$', default: 20000, min: 1, step: 500, info: 'What the item costs. Assumed not to change while you wait.' },
    { id: 'cash', label: 'Cash on hand', type: 'number', prefix: '$', default: 2000, min: 0, step: 500, optional: true, info: 'Money you have now. If you finance, it is the down payment. If you wait, it is your starting balance.' },
    { id: 'apr', label: 'Loan interest rate (APR)', type: 'number', suffix: '%', default: 7, min: 0, max: 100, step: 0.125, info: 'The annual rate on the loan. Enter 0 for an interest-free loan.' },
    { id: 'term', label: 'Loan term', type: 'number', suffix: 'months', default: 60, min: 1, max: 600, step: 1, info: 'Number of monthly payments if you finance.' },
    { id: 'saving', label: 'Monthly saving', type: 'number', prefix: '$', default: 500, min: 0.01, step: 25, info: 'What you would put aside each month while you wait, deposited at the end of the month.' },
    { id: 'apy', label: 'Savings interest (APY)', type: 'number', suffix: '%', default: 4, min: 0, max: 30, step: 0.1, optional: true, info: 'Yearly yield of the account holding your savings. Use 0 for none.' },
  ],
  outputs: [
    { id: 'months', label: 'Months to wait', format: 'integer', primary: true, info: 'Whole months of saving until your balance reaches the price. 0 if you already have enough.' },
    { id: 'payment', label: 'Loan payment if financed', format: 'currency', info: 'Monthly payment on the price minus your cash, over the loan term.' },
    { id: 'financeInterest', label: 'Interest if financed', format: 'currency', info: 'Total payments minus the amount borrowed.' },
    { id: 'earned', label: 'Interest earned while waiting', format: 'currency', info: 'Balance when you buy, minus your starting cash and the deposits you made.' },
    { id: 'gap', label: 'What waiting is worth', format: 'currency', info: 'Interest you avoid paying plus interest you earn. It ignores any price rise and anything you miss by waiting.' },
  ],
  compute: (v) => {
    const P = num(v.price), apr = num(v.apr), n = num(v.term), s = num(v.saving);
    const S = num(v.cash) ?? 0, apy = num(v.apy) ?? 0;
    if (P === null || apr === null || n === null || s === null) return { months: null };
    if (P <= 0 || S < 0 || apr < 0 || apy < 0 || s <= 0 || n < 1) return { months: null, error: 'Enter a price and monthly saving above zero, a loan term of at least one month, and no negative amounts.' };
    if (S >= P) return { months: null, error: 'Your cash already covers the price, so there is nothing to save up or finance.' };
    const term = Math.round(n);
    const L = P - S;
    const i = apr / 1200;
    const M = i === 0 ? L / term : (L * i) / (1 - (1 + i) ** -term);
    const financeInterest = M * term - L;
    const j = (1 + apy / 100) ** (1 / 12) - 1;
    const exact = j === 0 ? (P - S) / s : Math.log((P * j + s) / (S * j + s)) / Math.log(1 + j);
    const months = Math.ceil(exact - 1e-9);
    if (months > 1200) return { months: null, error: 'At this saving rate you would wait more than 100 years. Try saving more each month.' };
    const bal = j === 0 ? S + s * months : S * (1 + j) ** months + (s * ((1 + j) ** months - 1)) / j;
    const earned = bal - S - s * months;
    const gap = financeInterest + earned;
    // Savings balance by year, with the price as a reference line.
    const x: number[] = [], balances: number[] = [], prices: number[] = [];
    let cur = S;
    x.push(0); balances.push(S); prices.push(P);
    for (let m = 1; m <= months; m++) {
      cur = cur * (1 + j) + s;
      if (m % 12 === 0 || m === months) { x.push(+(m / 12).toFixed(2)); balances.push(Math.min(cur, bal)); prices.push(P); }
    }
    return {
      months, payment: M, financeInterest, earned, gap,
      tone: 'ok',
      badge: `Wait ${months} months, or pay ${money(financeInterest, 0)} interest`,
      chart: {
        type: 'line',
        title: 'Savings balance vs price',
        x, xLabel: 'Years', xFormat: { format: 'number' },
        series: [{ name: 'Savings', values: balances }, { name: 'Price', values: prices }],
        yFormat: { format: 'currency' },
      },
      steps: [
        `Financed amount = ${money(P, 0)} − ${money(S, 0)} = ${money(L, 0)}`,
        `Loan payment = ${money(M)} for ${term} months, so interest = ${money(M)} × ${term} − ${money(L, 0)} = ${money(financeInterest)}`,
        `Months to save = ${exact.toFixed(2)}, rounded up to ${months}`,
        `Interest earned = ${money(bal)} − ${money(S, 0)} − ${money(s, 0)} × ${months} = ${money(earned)}`,
        `Waiting is worth = ${money(financeInterest)} + ${money(earned)} = ${money(gap)}`,
      ],
      note: 'Assumes the price stays the same, deposits at the end of each month and a fixed savings rate. Prices rise, you may need the item sooner, and waiting has its own cost. This is arithmetic, not financial advice.',
    };
  },
  content: {
    formula: [
      'Loan payment M = (price − cash) × i ÷ (1 − (1 + i)^−n), with i = APR ÷ 12 ÷ 100',
      'Interest if financed = M × n − (price − cash)',
      'Months to save = ln((P·j + s) ÷ (S·j + s)) ÷ ln(1 + j), rounded up, with j = (1 + APY)^(1/12) − 1',
      'What waiting is worth = interest if financed + interest earned while waiting',
    ],
    body: [
      'Financing gets you the item today and costs interest. Saving costs time and earns a little interest. This calculator puts the two side by side: the loan payment and its interest, the months of saving you would need, and the interest your savings earn on the way.',
      'If you finance, your cash on hand is the down payment. If you wait, it is your starting balance, and every month you add your saving amount to an account that earns the yield you enter.',
      'The comparison leaves out price changes and what you lose by waiting. If the price rises or you need the item to earn money, the answer can flip. Nothing here is financial advice.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A $20,000 purchase with $2,000 in cash. Financing $18,000 at 7% over 60 months costs $356.42 a month and $3,385.29 in interest. Saving $500 a month at 4% APY takes 34 months (33.67 rounded up), reaching $20,186.25 and earning $1,186.25 of interest. Waiting is worth $3,385.29 + $1,186.25 = $4,571.54.',
        ],
      },
    ],
    faq: [
      { q: 'Is it better to save up or finance?', a: 'Saving avoids loan interest and earns some, which in the default example is worth $4,571.54. But waiting 34 months has a cost too: prices can rise and you go without the item. Use the numbers as one input, not the whole decision.' },
      { q: 'How long would I need to save?', a: 'For $20,000 with $2,000 saved, $500 a month and 4% APY it is 34 months. With no interest at all, saving the missing $18,000 at $500 a month takes exactly 36 months.' },
      { q: 'What if the price goes up while I wait?', a: 'This calculator assumes the price stays the same, so a rising price makes waiting look better than it is. If you need the item to earn money, compare the cost of waiting with the repair-or-replace calculator.' },
      { q: 'What about a 0% financing offer?', a: 'A 0% loan has no interest, so financing costs nothing extra and waiting only has the interest you earn. Many 0% deals trade away a rebate, which the rebate vs low APR calculator compares.' },
    ],
    sources: [],
  },
  related: ['loan', 'down-payment-savings', 'savings-goal', 'debt-vs-invest', 'repair-vs-replace', 'rebate-vs-low-apr'],
  examples: [
    // L 18000; M = 356.4216; interest 356.4216*60 - 18000 = 3385.2944; j = 1.04^(1/12)-1; months 33.67 -> 34; balance 20186.2502; earned 1186.2502; gap 4571.5446
    { values: { price: 20000, cash: 2000, apr: 7, term: 60, saving: 500, apy: 4 }, expect: { months: 34, payment: 356.4216, financeInterest: 3385.2944, earned: 1186.2502, gap: 4571.5446 }, tolerance: 0.01 },
    // 0% APY: (20000 - 2000) / 500 = 36 months exactly; no interest earned; gap = financing interest
    { values: { price: 20000, cash: 2000, apr: 7, term: 60, saving: 500, apy: 0 }, expect: { months: 36, earned: 0, gap: 3385.2944 }, tolerance: 0.01 },
    // L 12000; i = 0.0075; M = 298.6205; interest 298.6205*48 - 12000 = 2333.7844; 39 months, balance 12265.3048, earned 565.3048; gap 2899.0892
    { values: { price: 12000, cash: 0, apr: 9, term: 48, saving: 300, apy: 3 }, expect: { months: 39, payment: 298.6205, financeInterest: 2333.7844, earned: 565.3048, gap: 2899.0892 }, tolerance: 0.01 },
  ],
});
