import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const MAX_MONTHS = 1200;

/** Months to clear a debt with a fixed payment: n = -ln(1 - r*B/P) / ln(1 + r); B/P when r = 0. */
function payoffMonths(balance: number, apr: number, payment: number): number {
  const r = apr / 100 / 12;
  if (r === 0) return balance / payment;
  return -Math.log(1 - (r * balance) / payment) / Math.log(1 + r);
}

const debtInputs = (n: number, optional: boolean, def: { b: number; a: number; p: number } | null) => [
  { id: `b${n}`, label: `Debt ${n} balance`, type: 'number' as const, prefix: '$', min: 0, optional, ...(def ? { default: def.b } : {}), info: optional ? `What you owe on a second or third debt. Leave blank if you only have ${n - 1}.` : 'What you owe on this card or loan right now, from your latest statement.' },
  { id: `r${n}`, label: `Debt ${n} APR`, type: 'number' as const, suffix: '%', min: 0, step: 0.1, optional, ...(def ? { default: def.a } : {}), info: 'The yearly interest rate (APR) on this debt, shown on the statement.' },
  { id: `p${n}`, label: `Debt ${n} monthly payment`, type: 'number' as const, prefix: '$', min: 0, optional, ...(def ? { default: def.p } : {}), info: 'What you actually pay each month. It must be more than one month of interest or the debt never shrinks.' },
];

export default defineCalculator({
  slug: 'debt-consolidation',
  title: 'Debt Consolidation Calculator',
  category: 'finance',
  description: 'See whether one consolidation loan would save you money compared with paying your cards and loans as you do now, including the origination fee.',
  keywords: ['debt consolidation', 'consolidation loan', 'consolidate credit cards', 'debt consolidation calculator', 'personal loan to pay off cards'],
  inputs: [
    ...debtInputs(1, false, { b: 8000, a: 24, p: 300 }),
    ...debtInputs(2, true, { b: 4000, a: 19, p: 150 }),
    ...debtInputs(3, true, null),
    { id: 'newApr', label: 'New loan APR', type: 'number', suffix: '%', default: 11, min: 0, step: 0.1, info: 'The interest rate the lender quotes for the consolidation loan.' },
    { id: 'term', label: 'New loan term', type: 'number', suffix: 'months', default: 48, min: 1, step: 1, info: 'How many monthly payments the new loan has, for example 48 for four years.' },
    { id: 'fee', label: 'Origination fee', type: 'number', suffix: '%', default: 3, min: 0, max: 50, step: 0.1, info: 'A fee some lenders charge, as a percent of the loan. This calculator adds it to the loan, so you borrow a bit more.' },
  ],
  outputs: [
    { id: 'saving', label: 'Net saving from consolidating', format: 'currency', primary: true, info: 'Interest you pay now minus interest and fee on the new loan. Negative means the new loan costs more.' },
    { id: 'newMonthly', label: 'New monthly payment', format: 'currency', info: 'The single payment on the consolidation loan, fee included.' },
    { id: 'monthlyChange', label: 'Change in monthly payment', format: 'currency', info: 'New payment minus your current total of payments. Negative means a lower monthly bill.' },
    { id: 'interestNow', label: 'Interest if you keep paying as now', format: 'currency', info: 'Total interest on all your debts at your current payments, assuming no new charges.' },
    { id: 'interestNew', label: 'Interest and fee on the new loan', format: 'currency', info: 'Total paid on the new loan minus what you borrowed to clear the debts. It includes the origination fee.' },
    { id: 'monthsNow', label: 'Months until debt-free now', format: 'integer', suffix: 'months', info: 'How long your slowest debt takes at its current payment, rounded up.' },
    { id: 'monthsNew', label: 'Months until debt-free with the loan', format: 'integer', suffix: 'months', info: 'The length of the new loan.' },
  ],
  compute: (v) => {
    const none = { saving: null };
    const debts: { b: number; a: number; p: number }[] = [];
    for (const n of [1, 2, 3]) {
      const b = num(v[`b${n}`]);
      const a = num(v[`r${n}`]);
      const p = num(v[`p${n}`]);
      if (n > 1 && !b && a === null && p === null) continue;
      if (b === null || a === null || p === null) return { ...none, error: `Fill in the balance, APR and monthly payment for debt ${n}, or clear all three if you do not have it.` };
      if (b < 0 || a < 0 || p < 0) return none;
      if (b === 0) continue;
      if (p <= 0) return { ...none, error: `Enter the monthly payment for debt ${n}.` };
      if (p <= (b * a) / 1200) return { ...none, error: `The payment on debt ${n} (${money(p)}) does not cover its monthly interest of ${money((b * a) / 1200)}, so it would never be paid off.` };
      debts.push({ b, a, p });
    }
    const newApr = num(v.newApr);
    const termRaw = num(v.term);
    const fee = num(v.fee);
    if (debts.length === 0) return { ...none, error: 'Enter at least one debt with a balance.' };
    if (newApr === null || termRaw === null || fee === null || newApr < 0 || termRaw < 1 || fee < 0 || fee >= 100) return { ...none, error: 'Enter the new loan APR, term in months and fee.' };
    const term = Math.round(termRaw);

    const sumB = debts.reduce((s, d) => s + d.b, 0);
    const currentMonthly = debts.reduce((s, d) => s + d.p, 0);
    const ns = debts.map((d) => payoffMonths(d.b, d.a, d.p));
    const interestNow = debts.reduce((s, d, i) => s + d.p * ns[i] - d.b, 0);
    const maxN = Math.max(...ns);
    if (maxN > MAX_MONTHS) return { ...none, error: 'One of these debts would take more than 100 years to pay off at its current payment.' };

    const loan = sumB / (1 - fee / 100);
    const r = newApr / 100 / 12;
    const newMonthly = r === 0 ? loan / term : (loan * r) / (1 - (1 + r) ** -term);
    const interestNew = newMonthly * term - sumB;
    const saving = interestNow - interestNew;
    const monthsNow = Math.ceil(maxN - 1e-9);
    const monthlyChange = newMonthly - currentMonthly;
    const longer = term > monthsNow;

    const tone = saving > 50 ? (longer ? 'ok' : 'good') : saving >= -50 ? 'warn' : 'bad';
    const badge = saving > 50 ? 'Saves money' : saving >= -50 ? 'About break-even' : 'Costs more';
    const parts: string[] = [];
    if (saving >= 0) parts.push(`Consolidating would save about ${money(saving)} in interest and fees and change your monthly bill by ${money(monthlyChange)}.`);
    else parts.push(`Consolidating would cost about ${money(-saving)} more than your current plan.`);
    if (longer) parts.push(`The new loan runs ${term} months against ${monthsNow} months for your current debts, so a lower rate can still cost more when it is spread over more time. Compare total interest, not just the monthly payment.`);

    const chart: ChartSpec[] = [
      { type: 'bar', title: 'Interest and fees: now vs new loan', categories: ['Keep paying as now', 'Consolidation loan'], series: [{ name: 'Interest and fees', values: [interestNow, interestNew] }], format: CURRENCY, highlight: saving > 0 ? 1 : 0 },
    ];
    return {
      saving,
      newMonthly,
      monthlyChange,
      interestNow,
      interestNew,
      monthsNow,
      monthsNew: term,
      chart,
      tone,
      badge,
      note: parts.join(' '),
      steps: [
        `Current: ${money(sumB)} owed, ${money(currentMonthly)} a month, ${money(interestNow)} of interest, last debt cleared in ${monthsNow} months`,
        `New loan L = ${money(sumB)} ÷ (1 − ${fee}%) = ${money(loan)}`,
        `New payment M = L·r ÷ (1 − (1 + r)^−n) with r = ${newApr}% ÷ 12 and n = ${term} → ${money(newMonthly)}`,
        `New cost = M·n − ${money(sumB)} = ${money(interestNew)}; saving = ${money(interestNow)} − ${money(interestNew)} = ${money(saving)}`,
      ],
    };
  },
  content: {
    formula: [
      'Months per debt n = −ln(1 − r·B ÷ P) ÷ ln(1 + r), interest = P·n − B',
      'New loan L = total balance ÷ (1 − fee), payment M = L·r ÷ (1 − (1 + r)^−n)',
      'Saving = interest now − (M·n − total balance)',
    ],
    body: [
      'A debt consolidation loan pays off several cards or loans and replaces them with one new loan, ideally at a lower rate and with one payment to track. This calculator compares the total interest you would pay by carrying on as you are with the total cost of the new loan, fee included.',
      'Enter up to three debts with their balance, APR and what you pay each month. Then enter the new loan\'s APR, term and origination fee. The fee is added to the loan, so you borrow slightly more than you owe. Everything assumes fixed rates and no new charges.',
      'Watch the term. A lower rate stretched over a longer time can cost more in total than your current plan, even though the monthly payment looks smaller. The calculator warns you when the new loan is longer than your current payoff time.',
      'This is an estimate for comparison, not financial advice. Real lenders set rates by credit profile, may charge other fees, and your cards may use daily interest, so check the lender\'s quote before you decide.',
    ],
    faq: [
      { q: 'Does consolidating always save money?', a: 'No. In the default example, $8,000 at 24% paid at $300 a month and $4,000 at 19% paid at $150 a month cost about $4,784 in interest. An 11% loan over 48 months with a 3% fee costs about $3,347, saving about $1,437. But a loan with a longer term or a higher fee can cost more than your current plan.' },
      { q: 'How is the origination fee handled?', a: 'It is financed into the loan. The loan amount is the total balance divided by (1 − fee). With $12,000 of debt and a 3% fee, you borrow about $12,371 so that $12,000 is left after the fee. You then pay interest on the fee too.' },
      { q: 'Why did my monthly payment fall but the saving is negative?', a: 'Spreading the debt over more months lowers each payment but adds months of interest. If the new term is longer than your current payoff time, total cost can rise even at a lower rate. The calculator shows both months so you can compare.' },
      { q: 'What happens if my current payment is too low?', a: 'If a payment does not cover one month of interest, the balance never falls and there is no payoff date to compare. The calculator asks you to raise that payment.' },
      { q: 'Does this include new purchases or changing rates?', a: 'No. It assumes fixed APRs, fixed payments and no new charges. If you run the cards up again after consolidating, you can end up worse off than before.' },
    ],
    sources: [
      { label: 'CFPB: Ask CFPB (consumer guidance on loans and debt)', url: 'https://www.consumerfinance.gov/ask-cfpb/' },
      { label: 'Standard loan amortization formula (fixed-rate installment loans)' },
    ],
  },
  related: ['credit-card-payoff', 'debt-payoff-planner', 'minimum-payment-trap', 'student-loan-refinance'],
  examples: [
    // Debt 1: 8000 at 24% paying 300: n = -ln(1-0.02*8000/300)/ln(1.02) = 38.4868, interest 300n-8000 = 3546.0445
    // Debt 2: 4000 at 19% paying 150: n = 34.9198, interest 1237.9753. Now = 4784.0198, current monthly 450.
    // Loan L = 12000/0.97 = 12371.1340, r = 11%/12, M = 319.7384 (48 mo), cost = 48M - 12000 = 3347.4444. Saving 1436.5754.
    // Computed independently with a script at full precision.
    { values: { b1: 8000, r1: 24, p1: 300, b2: 4000, r2: 19, p2: 150, b3: null, r3: null, p3: null, newApr: 11, term: 48, fee: 3 }, expect: { saving: 1436.5754492933966, newMonthly: 319.7384240592072, monthlyChange: -130.2615759407928, interestNow: 4784.019804135342, interestNew: 3347.444354841946, monthsNow: 39, monthsNew: 48 }, tolerance: 1e-6 },
    // 0% everywhere, no fee: 1000 at 100/month = 10 months; loan 1000/10 = 100/month; nothing saved.
    { values: { b1: 1000, r1: 0, p1: 100, b2: null, r2: null, p2: null, b3: null, r3: null, p3: null, newApr: 0, term: 10, fee: 0 }, expect: { saving: 0, newMonthly: 100, interestNow: 0, interestNew: 0, monthsNow: 10, monthsNew: 10 } },
    // Same with a 3% fee: L = 1000/0.97 = 1030.9278, M = 103.0928, cost = 30.9278, saving = -30.9278.
    { values: { b1: 1000, r1: 0, p1: 100, b2: null, r2: null, p2: null, b3: null, r3: null, p3: null, newApr: 0, term: 10, fee: 3 }, expect: { saving: -30.927835051546, interestNew: 30.927835051546, newMonthly: 103.0927835051546 }, tolerance: 1e-9 },
  ],
});
