import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { amortizedPayment, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'escalation-clause-cost',
  title: 'Escalation Clause Calculator',
  category: 'finance',
  description: 'See the price an escalation clause could make you pay, the premium over your base offer, and the extra down payment and monthly cost.',
  keywords: ['escalation clause calculator', 'what is an escalation clause', 'escalation clause cost', 'escalation clause real estate', 'offer escalation cap'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'base', label: 'Base offer', type: 'number', prefix: '$', default: 400000, min: 1, step: 5000, info: 'The price you offer if nobody outbids you.' },
    { id: 'increment', label: 'Escalation increment', type: 'number', prefix: '$', default: 2000, min: 0, step: 500, info: 'How much you beat the best competing offer by.' },
    { id: 'cap', label: 'Maximum price cap', type: 'number', prefix: '$', default: 430000, min: 1, step: 5000, info: 'The most you will pay under the clause.' },
    { id: 'competing', label: 'Highest competing offer', type: 'number', prefix: '$', default: 418500, min: 0, step: 500, info: 'The best rival bid, or your guess at it.' },
    { id: 'down', label: 'Down payment', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 0.5, info: 'Percent of the final price you put down.' },
    { id: 'rate', label: 'Mortgage rate', type: 'number', suffix: '%', default: 6.5, min: 0.1, max: 30, step: 0.125, info: 'Yearly interest rate on the loan.' },
    { id: 'years', label: 'Loan term (years)', type: 'number', default: 30, min: 5, max: 40, step: 1, info: 'Length of the mortgage.' },
  ],
  outputs: [
    { id: 'final', label: 'Final price you would pay', format: 'currency', precision: 0, primary: true, info: 'Base offer if the clause is not triggered, otherwise the best competing bid plus the increment, never above your cap.' },
    { id: 'premium', label: 'Premium over base offer', format: 'currency', precision: 0, info: 'Final price minus base offer.' },
    { id: 'headroom', label: 'Headroom under cap', format: 'currency', precision: 0, info: 'How far the final price is below your cap.' },
    { id: 'extraDown', label: 'Extra down payment', format: 'currency', precision: 0, info: 'Premium times your down payment percent.' },
    { id: 'extraMonthly', label: 'Extra monthly payment', format: 'currency', precision: 2, info: 'Principal and interest at the final price minus at the base offer.' },
  ],
  compute: (v) => {
    const base = num(v.base);
    const inc = num(v.increment);
    const cap = num(v.cap);
    const comp = num(v.competing);
    const down = num(v.down);
    const rate = num(v.rate);
    const years = num(v.years);
    if ([base, inc, cap, comp, down, rate, years].some((x) => x === null)) return { final: null };
    if (base! <= 0 || cap! < base! || inc! < 0 || comp! < 0 || down! < 0 || down! > 100 || rate! <= 0 || years! < 5) return { final: null };
    const n = Math.round(years! * 12);
    let final: number;
    let state: 'idle' | 'ok' | 'capped';
    if (comp! < base!) {
      final = base!;
      state = 'idle';
    } else if (comp! + inc! <= cap!) {
      final = comp! + inc!;
      state = 'ok';
    } else {
      final = cap!;
      state = 'capped';
    }
    const premium = final - base!;
    const headroom = cap! - final;
    const extraDown = premium * (down! / 100);
    const payBase = amortizedPayment((1 - down! / 100) * base!, rate!, n);
    const payFinal = amortizedPayment((1 - down! / 100) * final, rate!, n);
    const extraMonthly = payFinal - payBase;
    const label = state === 'idle' ? 'Clause not triggered' : state === 'ok' ? 'Within your cap' : 'Cap reached';
    return {
      final,
      premium,
      headroom,
      extraDown,
      extraMonthly,
      tone: state === 'capped' ? 'bad' : state === 'ok' ? 'warn' : 'good',
      badge: label,
      chart: {
        type: 'bar',
        title: 'Price: base offer, final price and cap',
        categories: ['Base offer', 'Final price', 'Cap'],
        series: [{ name: 'Price', values: [base!, final, cap!] }],
        format: { format: 'currency', precision: 0 },
        highlight: 1,
      },
      steps: [
        state === 'idle'
          ? `Competing offer ${money(comp!, 0)} is below your base offer, so you pay ${money(base!, 0)}`
          : state === 'ok'
            ? `Final = ${money(comp!, 0)} + ${money(inc!, 0)} = ${money(final, 0)}, under your cap of ${money(cap!, 0)}`
            : `${money(comp!, 0)} + ${money(inc!, 0)} is above your cap, so the final price stops at ${money(cap!, 0)}`,
        `Payment at base = ${money(payBase)}, at final = ${money(payFinal)}`,
        `Extra per month = ${money(extraMonthly)}; extra down payment = ${money(extraDown, 0)}`,
      ],
      note: (state === 'capped'
        ? 'Warning: a bid at or above your cap beats you, so the clause may not win this home. '
        : state === 'idle'
          ? 'The clause is not triggered, so you pay your base offer. '
          : '') + 'The appraisal may come in below the final price, see the appraisal gap calculator. This is an estimate, not financial advice.',
    };
  },
  content: {
    formula: [
      'Clause not triggered if the best competing offer is below your base offer: final = base',
      'Otherwise final = best competing offer + increment, but never more than your cap',
      'Premium = final − base; headroom = cap − final',
      'Extra down payment = premium × down payment %',
      'Extra monthly = payment on (1 − down %) × final − payment on (1 − down %) × base',
    ],
    body: [
      'An escalation clause says you will beat any rival offer by a set amount, up to a cap. With a $400,000 base offer, a $2,000 increment, a $430,000 cap and a best competing offer of $418,500, you would pay $420,500. That is $20,500 above your base and $9,500 under the cap.',
      'At 10% down, the premium adds $2,050 to your down payment. A 30-year loan at 6.5% costs $2,275.44 a month at the base price and $2,392.06 at the final price, which is $116.62 more a month.',
      'If a rival bids at or above your cap, the clause cannot beat them. Set the cap at a price you can afford and that the home is likely to appraise for. Practice varies by state and seller, so ask your agent. This is general arithmetic, not financial advice.',
    ],
    faq: [
      { q: 'Do sellers want proof of the competing bid?', a: 'Often yes. Many clauses require the seller to show a copy of the competing offer, but the terms are in your contract, so ask your agent.' },
      { q: 'Can the appraisal come in below the final price?', a: 'Yes. A higher price makes a low appraisal more likely. The appraisal gap cash needed calculator shows the extra cash you would need.' },
      { q: 'Does an escalation clause work in every state?', a: 'Practice varies by state, by seller and by the type of loan. Ask your agent whether sellers in your market accept them.' },
      { q: 'What happens if the competing offer is higher than my cap?', a: 'You pay the cap at most, so a rival bid at or above your cap beats you. The calculator shows this as Cap reached.' },
      { q: 'Is this financial advice?', a: 'No. It is an estimate from the figures you enter. Check taxes, insurance and fees with your lender.' },
    ],
    sources: [],
  },
  related: ['appraisal-gap-cash-needed', 'mortgage', 'closing-costs-estimator', 'home-affordability'],
  examples: [
    {
      // python: final 418500+2000 = 420500; premium 20500; headroom 430000-420500 = 9500; extraDown 2050; pay base 360000@6.5%/360 = 2275.4449; pay final 378450 -> 2392.0614; extra 116.6166
      values: { base: 400000, increment: 2000, cap: 430000, competing: 418500, down: 10, rate: 6.5, years: 30 },
      expect: { final: 420500, premium: 20500, headroom: 9500, extraDown: 2050, extraMonthly: 116.62 },
      tolerance: 1e-2,
    },
    {
      // competing below base: final = base; all extras zero
      values: { base: 400000, increment: 2000, cap: 430000, competing: 390000, down: 10, rate: 6.5, years: 30 },
      expect: { final: 400000, premium: 0, headroom: 30000, extraDown: 0, extraMonthly: 0 },
      tolerance: 1e-6,
    },
    {
      // competing 429000 + 2000 = 431000 > cap -> final = cap 430000; premium 30000; headroom 0; extraDown 3000
      values: { base: 400000, increment: 2000, cap: 430000, competing: 429000, down: 10, rate: 6.5, years: 30 },
      expect: { final: 430000, premium: 30000, headroom: 0, extraDown: 3000 },
      tolerance: 1e-6,
    },
  ],
});
