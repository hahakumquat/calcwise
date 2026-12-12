import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'hsa-nonqualified-withdrawal-cost',
  title: 'HSA Non-Qualified Withdrawal Cost Calculator',
  category: 'finance',
  description: 'See what taking money out of an HSA for non-medical spending costs. Get the income tax, the 20% additional tax, the total cost and the cash you keep.',
  keywords: ['hsa non qualified withdrawal calculator', 'hsa withdrawal not medical penalty', 'hsa 20% additional tax', 'form 8889 20% tax', 'hsa withdrawal after 65'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'withdrawn', label: 'Amount withdrawn from the HSA', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'The total you took out of the HSA in the year, before any tax.' },
    { id: 'qualified', label: 'Spent on qualified medical expenses', type: 'number', prefix: '$', default: 1000, min: 0, step: 100, info: 'The part of the withdrawal you used for qualified medical expenses of you, your spouse or your dependents. That part is tax-free.' },
    { id: 'rate', label: 'Your marginal income tax rate', type: 'number', suffix: '%', default: 24, min: 0, max: 100, step: 1, info: 'Federal bracket (add state if you want it included). The non-qualified part is added to your taxable income.' },
    { id: 'extraRate', label: 'Additional tax rate', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 1, info: 'The additional tax on non-qualified HSA withdrawals is 20% under current rules. Editable in case the law changes.' },
    { id: 'age65', label: 'Age 65 or older', type: 'toggle', default: false, info: 'On: the additional tax does not apply, but the withdrawal is still taxed as income. Disability or death of the account owner also waives it; that is not modelled.' },
  ],
  outputs: [
    { id: 'net', label: 'Cash you keep', format: 'currency', precision: 2, primary: true, info: 'Withdrawal minus income tax and any additional tax.' },
    { id: 'nonq', label: 'Non-qualified amount', format: 'currency', precision: 2, info: 'Withdrawn minus qualified expenses, never below zero.' },
    { id: 'tax', label: 'Income tax', format: 'currency', precision: 2, info: 'Non-qualified amount × your marginal rate.' },
    { id: 'extra', label: 'Additional tax', format: 'currency', precision: 2, info: 'Non-qualified amount × additional tax rate, only if under 65.' },
    { id: 'cost', label: 'Total cost', format: 'currency', precision: 2, info: 'Income tax plus additional tax.' },
  ],
  compute: (v) => {
    const withdrawn = num(v.withdrawn);
    const qualified = num(v.qualified);
    const rate = num(v.rate);
    const extraRate = num(v.extraRate);
    const over65 = v.age65 === 'on';
    if ([withdrawn, qualified, rate, extraRate].some((x) => x === null)) return { net: null };
    if ([withdrawn, qualified, rate, extraRate].some((x) => (x as number) < 0)) return { net: null, error: 'Values cannot be negative.' };
    if ([rate, extraRate].some((x) => (x as number) > 100)) return { net: null, error: 'Rates cannot be over 100%.' };
    const nonq = Math.max(0, withdrawn! - qualified!);
    const tax = nonq * (rate! / 100);
    const extra = over65 ? 0 : nonq * (extraRate! / 100);
    const cost = tax + extra;
    const net = withdrawn! - cost;
    return {
      net,
      nonq,
      tax,
      extra,
      cost,
      tone: cost === 0 ? 'good' : cost >= nonq * 0.3 ? 'bad' : 'warn',
      badge: nonq > 0 ? `${money(cost)} lost` : 'Tax-free',
      note: nonq === 0
        ? 'Every dollar went to qualified medical expenses, so nothing is taxed.'
        : over65
          ? `${money(nonq)} was not spent on qualified expenses. At 65 or older there is no additional tax, but you still owe ${money(tax)} of income tax, so you keep ${money(net)}.`
          : `${money(nonq)} was not spent on qualified expenses, so it costs ${money(cost)} in tax and the additional tax. You keep ${money(net)}.`,
      chart: {
        type: 'donut' as const,
        title: 'Where the withdrawal goes',
        slices: [
          { label: 'You keep', value: net },
          { label: 'Income tax', value: tax },
          { label: 'Additional tax', value: extra },
        ].filter((s) => s.value > 0),
        format: CURRENCY,
        centerLabel: 'You keep',
        centerValue: money(net, 0),
      },
      steps: [
        `Non-qualified amount = max(0, ${money(withdrawn!)} − ${money(qualified!)}) = ${money(nonq)}`,
        `Income tax = ${money(nonq)} × ${rate}% = ${money(tax)}`,
        over65 ? 'Additional tax = $0.00 (age 65 or older)' : `Additional tax = ${money(nonq)} × ${extraRate}% = ${money(extra)}`,
        `Cash you keep = ${money(withdrawn!)} − ${money(cost)} = ${money(net)} (${pct(withdrawn! > 0 ? cost / withdrawn! : 0, 1)} of the withdrawal lost)`,
      ],
    };
  },
  content: {
    formula: [
      'Non-qualified amount = max(0, withdrawn − qualified medical expenses)',
      'Income tax = non-qualified amount × marginal rate',
      'Additional tax = non-qualified amount × 20% (0 if age 65 or older)',
      'Cash you keep = withdrawn − income tax − additional tax',
    ],
    body: [
      'An HSA withdrawal is tax-free only when it pays for qualified medical expenses. Anything else you take out is added to your taxable income, and before age 65 the IRS also adds a 20% additional tax on it. The amount is reported on Form 8889.',
      'Example: you withdraw $3,000 and $1,000 pays for qualified medical expenses. The other $2,000 is non-qualified. At a 24% rate, income tax is $480 and the 20% additional tax is $400. The cost is $880, so you keep $2,120.',
      'At 65 or older the 20% additional tax no longer applies, so the same withdrawal costs only the $480 of income tax and you keep $2,520. The additional tax is also waived after the owner becomes disabled or dies. Those cases are not modelled, beyond the age 65 switch. Withdrawals for medical bills can often be reimbursed later, so check the rules on receipts. This is general information, not tax advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does a non-qualified HSA withdrawal cost?', a: 'With $3,000 withdrawn, $1,000 spent on qualified expenses and a 24% rate, the $2,000 non-qualified part costs $480 of income tax plus a $400 additional tax of 20%. The total is $880 and you keep $2,120.' },
      { q: 'Does the 20% additional tax apply after age 65?', a: 'No. From age 65 the additional tax no longer applies, but the non-qualified part is still taxed as income. In the example the cost drops to $480. Turn on the age 65 switch to see it.' },
      { q: 'Is the 20% on top of income tax?', a: 'Yes. Both are charged on the non-qualified amount, so before 65 the combined cost at a 24% rate is 44% of that amount.' },
      { q: 'What if the owner is disabled or has died?', a: 'The additional tax is waived in those cases. That is not modelled here, but you can set the additional tax rate to 0 to see the result.' },
      { q: 'Where is this reported?', a: 'On Form 8889 with your tax return. Check the IRS publication below for the current rules.' },
    ],
    sources: [
      { label: 'IRS: Publication 969, Health Savings Accounts and Other Tax-Favored Health Plans', url: 'https://www.irs.gov/publications/p969' },
      { label: 'IRS: About Form 8889, Health Savings Accounts (HSAs)', url: 'https://www.irs.gov/forms-pubs/about-form-8889' },
    ],
  },
  related: ['hsa-invest-vs-spend', 'hsa-fsa-savings', 'early-withdrawal-penalty', 'bracket-headroom'],
  examples: [
    // nonq 3000-1000 = 2000; tax 2000*.24 = 480; extra 2000*.20 = 400; cost 880; net 3000-880 = 2120
    { values: { withdrawn: 3000, qualified: 1000, rate: 24, extraRate: 20, age65: 'off' }, expect: { nonq: 2000, tax: 480, extra: 400, cost: 880, net: 2120 } },
    // age 65+: extra 0; cost 480; net 2520
    { values: { withdrawn: 3000, qualified: 1000, rate: 24, extraRate: 20, age65: 'on' }, expect: { nonq: 2000, tax: 480, extra: 0, cost: 480, net: 2520 } },
    // all qualified: nothing owed
    { values: { withdrawn: 3000, qualified: 4000, rate: 24, extraRate: 20, age65: 'off' }, expect: { nonq: 0, tax: 0, extra: 0, cost: 0, net: 3000 } },
  ],
});
