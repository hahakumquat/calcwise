import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'prescription-cash-vs-copay',
  title: 'Prescription Cash Price vs Insurance',
  metaDescription: 'Compare paying cash or with a discount card against using insurance with a deductible and copay, and see the break-even cash price for your prescription.',
  updated: '2026-12-12',
  category: 'finance',
  description: 'Work out whether a cash or discount-card price beats your insurance deductible and copay across a year of fills.',
  keywords: ['prescription cash price vs insurance', 'discount card vs copay calculator', 'pay cash for prescription', 'goodrx vs insurance', 'prescription deductible copay cost'],
  inputs: [
    { id: 'cash', label: 'Cash or discount-card price per fill', type: 'number', prefix: '$', default: 25, min: 0, step: 1, info: 'What the pharmacy or a discount card charges without insurance.' },
    { id: 'plan', label: 'Plan price per fill, before copay', type: 'number', prefix: '$', default: 80, min: 0, step: 1, info: 'The insurer\'s negotiated price that counts toward your deductible. Ask your pharmacy or plan.' },
    { id: 'copay', label: 'Copay after the deductible', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'What you pay per fill once your deductible is met.' },
    { id: 'ded', label: 'Deductible remaining', type: 'number', prefix: '$', default: 300, min: 0, step: 50, info: 'How much of your deductible you still owe. Enter 0 if it is met.' },
    { id: 'fills', label: 'Fills per year', type: 'number', default: 12, min: 1, max: 60, step: 1, info: 'How many times you will fill this prescription over the period.' },
  ],
  outputs: [
    { id: 'diff', label: 'Cash is cheaper by', format: 'currency', precision: 2, primary: true, info: 'Insured total minus cash total. Negative means insurance is cheaper.' },
    { id: 'insured', label: 'Insured total', format: 'currency', precision: 2, info: 'Deductible portion plus copays across all fills.' },
    { id: 'cashTotal', label: 'Cash total', format: 'currency', precision: 2, info: 'Cash price times the number of fills.' },
    { id: 'breakeven', label: 'Break-even cash price per fill', format: 'currency', precision: 2, info: 'Insured total divided by fills. A cash price below this beats insurance.' },
  ],
  compute: (v) => {
    const cash = num(v.cash), plan = num(v.plan), copay = num(v.copay), ded = num(v.ded), n = num(v.fills);
    if (cash === null || plan === null || copay === null || ded === null || n === null) return { diff: null };
    if (cash < 0 || plan < 0 || copay < 0 || ded < 0) return { diff: null, error: 'Amounts cannot be negative.' };
    if (n < 1 || n > 60 || !Number.isInteger(n)) return { diff: null, error: 'Enter a whole number of fills from 1 to 60.' };

    let remaining = ded;
    let insured = 0;
    const cumInsured: number[] = [];
    const cumCash: number[] = [];
    for (let i = 1; i <= n; i++) {
      if (remaining > 0) {
        const paid = Math.min(plan, remaining);
        remaining -= paid;
        insured += paid;
        if (plan > paid) insured += copay;
      } else {
        insured += copay;
      }
      cumInsured.push(insured);
      cumCash.push(cash * i);
    }
    const cashTotal = cash * n;
    const diff = insured - cashTotal;
    const breakeven = insured / n;

    return {
      diff,
      insured,
      cashTotal,
      breakeven,
      tone: diff > 0 ? 'good' : diff < 0 ? 'warn' : 'ok',
      badge: diff > 0 ? `Cash saves ${money(diff, 0)}` : diff < 0 ? `Insurance saves ${money(-diff, 0)}` : 'Same cost either way',
      chart: {
        type: 'line',
        title: 'Running total by fill',
        x: cumInsured.map((_, i) => i + 1),
        xLabel: 'Fill number',
        yFormat: CURRENCY,
        series: [
          { name: 'Insurance', values: cumInsured },
          { name: 'Cash', values: cumCash },
        ],
      },
      steps: [
        `Insured total = deductible portion + copays across ${n} fills = ${money(insured, 2)}`,
        `Cash total = ${money(cash, 2)} × ${n} = ${money(cashTotal, 2)}`,
        `Cash is cheaper by ${money(insured, 2)} − ${money(cashTotal, 2)} = ${money(diff, 2)}`,
        `Break-even cash price = ${money(insured, 2)} ÷ ${n} = ${money(breakeven, 2)} per fill`,
      ],
      note: 'General information, not medical, insurance or financial advice. Premiums are not included. Cash purchases often do not count toward your deductible or out-of-pocket maximum, so check with your plan. Do not change how you take a medicine without asking your prescriber.',
    };
  },
  content: {
    formula: [
      'For each fill: if deductible remains, you pay min(plan price, remaining deductible), plus the copay if the plan price is larger than that; otherwise you pay the copay',
      'Insured total = sum over all fills; cash total = cash price × fills',
      'Break-even cash price = insured total ÷ fills',
    ],
    body: [
      'A discount-card or cash price can beat your insurance, especially for generic drugs while you are still in your deductible. This calculator walks through each fill in order, so you can see how the deductible is used up and when copays take over.',
      'Example: the plan price is $80 per fill, the copay is $10 and you have $300 of deductible left. The first three fills cost $80 each ($240). The fourth uses the last $60 of deductible plus the $10 copay, $70. The remaining eight fills cost $10 each, $80. Insured total over 12 fills is $390.00. Paying $25 cash costs $300.00, so cash is cheaper by $90.00, and the break-even cash price is $32.50 per fill.',
      'Everything runs in your browser and nothing is saved. Ask your pharmacist for both prices before you pay.',
    ],
    sections: [
      {
        heading: 'Things this does not cover',
        paragraphs: [
          'Cash purchases often do not count toward your deductible or out-of-pocket maximum, which can matter if you expect other big medical costs this year. Insurance premiums are not included. Some drugs need insurance for prior authorisation or are only covered when billed to the plan. Ask your plan and pharmacist. This is not advice.',
        ],
      },
    ],
    faq: [
      { q: 'Is paying cash cheaper than using insurance?', a: 'Sometimes. In the default example, insurance costs $390.00 over 12 fills and cash at $25 costs $300.00, so cash is cheaper by $90.00.' },
      { q: 'What is the break-even cash price?', a: 'It is the insured total divided by the number of fills. In the default example that is $390.00 ÷ 12 = $32.50, so any cash price under $32.50 per fill beats insurance.' },
      { q: 'How is the deductible handled?', a: 'Each fill first uses up the remaining deductible. If the plan price is larger than what is left, you pay that remainder plus the copay. After that you pay only the copay.' },
      { q: 'Do cash purchases count toward my deductible?', a: 'Often not. Many plans do not credit cash or discount-card purchases toward your deductible or out-of-pocket maximum, so check with your plan.' },
      { q: 'Does this include my premium?', a: 'No. Premiums are paid either way, so they are left out. Some drugs also need insurance for prior authorisation, so ask your plan before switching to cash.' },
    ],
    sources: [
      { label: 'HealthCare.gov: Copayment', url: 'https://www.healthcare.gov/glossary/copayment/' },
      { label: 'HealthCare.gov: Deductible', url: 'https://www.healthcare.gov/glossary/deductible/' },
    ],
  },
  related: ['health-plan-comparison', 'deductible-breakeven', 'hsa-fsa-savings'],
  examples: [
    // fills 1-3: 80 each = 240; fill 4: min(80,60)=60 + copay 10 = 70; fills 5-12: 8*10 = 80; insured 390; cash 25*12 = 300; diff 90; breakeven 390/12 = 32.5
    { values: { cash: 25, plan: 80, copay: 10, ded: 300, fills: 12 }, expect: { insured: 390, cashTotal: 300, diff: 90, breakeven: 32.5 }, tolerance: 1e-6 },
    // deductible met: 12 * 10 = 120; cash 300; diff -180; breakeven 10
    { values: { cash: 25, plan: 80, copay: 10, ded: 0, fills: 12 }, expect: { insured: 120, cashTotal: 300, diff: -180, breakeven: 10 }, tolerance: 1e-6 },
  ],
});
