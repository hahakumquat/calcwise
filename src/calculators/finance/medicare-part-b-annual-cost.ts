import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'medicare-part-b-annual-cost',
  title: 'Medicare Part B Yearly Cost Calculator',
  category: 'finance',
  description: 'Estimate your yearly Medicare Part B cost: premiums, the annual deductible and 20% coinsurance on your expected outpatient spending, with a monthly average.',
  keywords: ['medicare part b cost 2027', 'medicare part b premium 2027', 'medicare part b yearly cost', 'part b deductible 2027', 'how much is medicare part b', 'medicare out of pocket calculator'],
  updated: '2026-12-11',
  inputs: [
    { id: 'premium', label: 'Monthly Part B premium', type: 'number', prefix: '$', default: 209.4, min: 0, step: 0.1, help: 'The 2027 standard premium announced by CMS is $209.40.', info: 'The standard monthly Part B premium. You can edit it for another year or for what your own notice shows.' },
    { id: 'surcharge', label: 'Income-related surcharge per month', type: 'number', prefix: '$', optional: true, default: 0, min: 0, step: 1, info: 'Optional. Higher-income households pay an extra monthly amount (IRMAA). The income brackets are not built in, so type the extra amount from your Social Security notice. Leave 0 if you pay the standard premium.' },
    { id: 'deductible', label: 'Annual Part B deductible', type: 'number', prefix: '$', default: 292, min: 0, step: 1, help: 'The 2027 deductible announced by CMS is $292.', info: 'What you pay each year for covered Part B services before Medicare starts sharing the cost.' },
    { id: 'spending', label: 'Expected Part B-approved spending', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'Your guess at the yearly Medicare-approved amount for doctor visits, outpatient care and other Part B services. This is the approved amount, not the bill before Medicare.' },
    { id: 'coinsurance', label: 'Coinsurance', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 1, info: 'Your share of the approved amount after the deductible. Original Medicare Part B is usually 20%.' },
  ],
  outputs: [
    { id: 'total', label: 'Total Part B cost per year', format: 'currency', primary: true, info: 'Premiums plus the deductible you pay plus coinsurance.' },
    { id: 'perMonth', label: 'Average per month', format: 'currency', info: 'Total yearly cost ÷ 12.' },
    { id: 'premiums', label: 'Premiums for the year', format: 'currency', info: '12 × (monthly premium + surcharge).' },
    { id: 'deductiblePaid', label: 'Deductible you pay', format: 'currency', info: 'The smaller of your spending and the deductible.' },
    { id: 'coins', label: 'Coinsurance', format: 'currency', info: 'Coinsurance % × (spending − deductible), never below zero.' },
  ],
  compute: (v) => {
    const prem = num(v.premium);
    const sur = num(v.surcharge) ?? 0;
    const ded = num(v.deductible);
    const sp = num(v.spending);
    const rate = num(v.coinsurance);
    if (prem === null || ded === null || sp === null || rate === null) return { total: null };
    if (prem < 0 || sur < 0 || ded < 0 || sp < 0 || rate < 0 || rate > 100) {
      return { total: null, error: 'Amounts cannot be negative and coinsurance must be between 0% and 100%.' };
    }
    const premiums = 12 * (prem + sur);
    const dedPaid = Math.min(sp, ded);
    const coins = (rate / 100) * Math.max(0, sp - ded);
    const total = premiums + dedPaid + coins;
    const chart: ChartSpec = {
      type: 'bar',
      title: 'Where the yearly cost goes',
      categories: ['Premiums', 'Deductible', 'Coinsurance'],
      series: [{ name: 'Per year', values: [premiums, dedPaid, coins] }],
      format: { format: 'currency' },
    };
    return {
      total,
      perMonth: total / 12,
      premiums,
      deductiblePaid: dedPaid,
      coins,
      tone: 'ok',
      badge: `About ${money(total / 12, 2)} a month`,
      chart,
      note: 'Medigap or Medicare Advantage can change what you pay at the point of care. IRMAA brackets are not built in, so type your surcharge yourself.',
      steps: [
        `Premiums = 12 × (${money(prem, 2)} + ${money(sur, 2)}) = ${money(premiums, 2)}`,
        `Deductible paid = min(${money(sp, 2)}, ${money(ded, 2)}) = ${money(dedPaid, 2)}`,
        `Coinsurance = ${rate}% × max(0, ${money(sp, 2)} − ${money(ded, 2)}) = ${money(coins, 2)}`,
        `Total = ${money(premiums, 2)} + ${money(dedPaid, 2)} + ${money(coins, 2)} = ${money(total, 2)}, or ${money(total / 12, 2)} a month`,
      ],
    };
  },
  content: {
    formula: [
      'Premiums = 12 × (monthly premium + surcharge)',
      'Deductible paid = smaller of spending and the deductible',
      'Coinsurance = rate × max(0, spending − deductible)',
      'Total = premiums + deductible paid + coinsurance',
    ],
    body: [
      'Medicare Part B covers doctor visits, outpatient care and many other medical services. In original Medicare you pay three things: a monthly premium, a yearly deductible, and coinsurance, usually 20% of the approved amount after the deductible.',
      'This calculator adds those up for a year. CMS announced the 2027 standard premium of $209.40 a month and a $292 deductible in November 2026. Those are the defaults, and you can change any of them.',
      'Higher-income households pay an extra monthly amount called IRMAA. The income brackets are not built in here. If you pay a surcharge, type the monthly extra amount from your notice. Confirm all figures at medicare.gov and cms.gov before you plan around them.',
      'Medigap policies and Medicare Advantage plans can change your cost-sharing, so the coinsurance result is for original Medicare on its own.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['With $3,000 of approved spending: premiums are 12 × $209.40 = $2,512.80. You pay the $292 deductible. Coinsurance is 20% × ($3,000 − $292) = $541.60. The total is $3,346.40 a year, about $278.87 a month.'],
      },
    ],
    faq: [
      { q: 'How much is Medicare Part B in 2027?', a: 'CMS announced a standard premium of $209.40 a month and a $292 annual deductible. Premiums alone come to $2,512.80 a year.' },
      { q: 'What is the total yearly cost at $3,000 of spending?', a: 'The total is $3,346.40: $2,512.80 in premiums, $292 deductible and $541.60 coinsurance. That averages $278.87 a month.' },
      { q: 'What if I use no Part B services?', a: 'You still pay the premium, so the cost is $2,512.80 a year at the standard rate. The deductible and coinsurance are $0.' },
      { q: 'Does this include the income-related surcharge?', a: 'Only if you type it in. The income brackets are not built in. Enter the extra monthly amount from your Social Security notice.' },
      { q: 'Does Medigap or Medicare Advantage change this?', a: 'Yes. They can cover or replace some cost-sharing, and they have their own premiums that are not included here.' },
    ],
    sources: [
      { label: 'Medicare.gov: Medicare costs', url: 'https://www.medicare.gov/basics/costs/medicare-costs' },
      { label: 'CMS.gov: Centers for Medicare & Medicaid Services', url: 'https://www.cms.gov/' },
    ],
  },
  related: ['social-security-cola', 'health-plan-comparison', 'hsa-fsa-savings', 'inflation'],
  examples: [
    // Premiums 12 × 209.40 = 2512.80; deductible 292; coinsurance 0.2 × 2708 = 541.60; total 3346.40; /12 = 278.8667.
    { values: { premium: 209.4, surcharge: 0, deductible: 292, spending: 3000, coinsurance: 20 }, expect: { total: 3346.4, perMonth: 3346.4 / 12, premiums: 2512.8, deductiblePaid: 292, coins: 541.6 } },
    // No spending: premiums only.
    { values: { premium: 209.4, surcharge: 0, deductible: 292, spending: 0, coinsurance: 20 }, expect: { total: 2512.8, deductiblePaid: 0, coins: 0 } },
    // Surcharge 74: premiums 12 × 283.40 = 3400.80; spending 250 < deductible, so pays 250 and no coinsurance; total 3650.80.
    { values: { premium: 209.4, surcharge: 74, deductible: 292, spending: 250, coinsurance: 20 }, expect: { total: 3650.8, premiums: 3400.8, deductiblePaid: 250, coins: 0 } },
  ],
});
