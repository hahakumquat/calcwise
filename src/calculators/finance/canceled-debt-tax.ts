import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'canceled-debt-tax',
  title: 'Canceled Debt Tax Calculator (1099-C)',
  category: 'finance',
  description: 'Estimate the tax on forgiven or canceled debt from a 1099-C, including how much the insolvency exclusion removes from your taxable income.',
  keywords: ['canceled debt tax calculator', '1099-C tax', 'forgiven debt taxable', 'cancellation of debt income', 'insolvency exclusion calculator', 'settled debt tax'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'forgiven', label: 'Debt canceled (1099-C amount)', type: 'number', prefix: '$', default: 12000, min: 0, step: 500, info: 'The amount a lender forgave or settled for less than you owed. It is shown in box 2 of Form 1099-C.' },
    { id: 'debts', label: 'Total debts just before the cancellation', type: 'number', prefix: '$', default: 60000, min: 0, step: 1000, info: 'Everything you owed the moment before the debt was canceled, including the canceled debt itself.' },
    { id: 'assets', label: 'Total assets just before the cancellation', type: 'number', prefix: '$', default: 50000, min: 0, step: 1000, info: 'Fair market value of everything you owned, including retirement accounts and the value of your home and car.' },
    { id: 'fedRate', label: 'Federal marginal tax rate', type: 'number', suffix: '%', default: 22, min: 0, max: 50, step: 1, info: 'The top federal bracket your income falls in. Canceled debt is added on top of your other income.' },
    { id: 'stateRate', label: 'State tax rate', type: 'number', suffix: '%', default: 5, min: 0, max: 20, step: 0.25, optional: true, placeholder: '0', info: 'A flat estimate of your state income tax rate. Leave blank or 0 if your state has none.' },
  ],
  outputs: [
    { id: 'tax', label: 'Estimated tax on canceled debt', format: 'currency', precision: 0, primary: true, info: 'Taxable canceled debt times federal plus state rate.' },
    { id: 'taxable', label: 'Taxable canceled debt', format: 'currency', precision: 0, info: 'Debt canceled minus the amount excluded because you were insolvent.' },
    { id: 'excluded', label: 'Excluded by insolvency', format: 'currency', precision: 0, info: 'The smaller of the canceled debt and the amount your debts exceeded your assets.' },
    { id: 'insolvency', label: 'Amount insolvent', format: 'currency', precision: 0, info: 'Total debts minus total assets just before the cancellation, never below zero.' },
    { id: 'saved', label: 'Tax saved by the exclusion', format: 'currency', precision: 0, info: 'Tax you would owe if the whole canceled amount were taxable, minus the tax estimated here.' },
  ],
  compute: (v) => {
    const raw = [v.forgiven, v.debts, v.assets, v.fedRate].map(num);
    if (raw.some((x) => x === null)) return { tax: null };
    const [forgiven, debts, assets, fedRate] = raw as number[];
    const stateRate = num(v.stateRate) ?? 0;
    if (forgiven < 0 || debts < 0 || assets < 0 || fedRate < 0 || stateRate < 0) return { tax: null };
    if (forgiven <= 0) return { tax: null };
    const rate = (fedRate + stateRate) / 100;
    const insolvency = Math.max(0, debts - assets);
    const excluded = Math.min(forgiven, insolvency);
    const taxable = forgiven - excluded;
    const tax = taxable * rate;
    const full = forgiven * rate;
    const saved = full - tax;
    const fed = (taxable * fedRate) / 100;
    const state = tax - fed;
    const tone = taxable === 0 ? ('good' as const) : ('warn' as const);
    return {
      tax,
      taxable,
      excluded,
      insolvency,
      saved,
      tone,
      badge: taxable === 0 ? 'Fully excluded by insolvency' : `${fmt((taxable / forgiven) * 100, 0)}% of the canceled debt is taxable`,
      note: `Of the ${money(forgiven, 0)} canceled, ${money(excluded, 0)} is excluded because your debts exceeded your assets by ${money(insolvency, 0)}. The remaining ${money(taxable, 0)} is taxed at ${fmt(fedRate + stateRate)}% combined, about ${money(tax, 0)}. Other exclusions, such as bankruptcy, are not modelled. Form 982 is how the insolvency exclusion is claimed.`,
      chart: {
        type: 'donut' as const,
        title: 'Where the canceled debt goes',
        format: { format: 'currency' as const },
        slices: [
          { label: 'Excluded (insolvent)', value: +excluded.toFixed(2) },
          { label: 'Federal tax', value: +fed.toFixed(2) },
          { label: 'State tax', value: +state.toFixed(2) },
          { label: 'Taxable income kept after tax', value: +(taxable - tax).toFixed(2) },
        ].filter((s) => s.value > 0),
        centerValue: money(tax, 0),
        centerLabel: 'estimated tax',
      },
      steps: [
        `Insolvent by = ${money(debts, 0)} - ${money(assets, 0)} = ${money(insolvency, 0)}; excluded = smaller of ${money(forgiven, 0)} and ${money(insolvency, 0)} = ${money(excluded, 0)}`,
        `Taxable = ${money(forgiven, 0)} - ${money(excluded, 0)} = ${money(taxable, 0)}`,
        `Tax = ${money(taxable, 0)} × (${fmt(fedRate)}% + ${fmt(stateRate)}%) = ${money(tax)}; without the exclusion it would be ${money(full)}`,
      ],
    };
  },
  content: {
    formula: [
      'Insolvent by = total debts - total assets (not below zero)',
      'Excluded = smaller of the canceled debt and the amount insolvent',
      'Taxable canceled debt = canceled debt - excluded',
      'Tax = taxable canceled debt × (federal rate + state rate)',
    ],
    body: [
      'When a lender cancels or settles a debt for less than you owe, the IRS usually treats the forgiven amount as income. The lender reports it on Form 1099-C, generally when $600 or more is canceled. You then owe tax on it at your normal rates, even though you never received cash.',
      'One common way out is the insolvency exclusion. If your total debts were larger than your total assets just before the cancellation, you can exclude canceled debt up to the amount you were insolvent. You claim it on Form 982. Example: $12,000 is canceled, debts were $60,000 and assets $50,000. You were insolvent by $10,000, so $10,000 is excluded and $2,000 is taxable. At 22% federal and 5% state, the tax is $540, compared with $3,240 with no exclusion.',
      'Other exclusions exist, including debt discharged in bankruptcy and some home loan debt, and they are not modelled here. Treat the result as an estimate and check IRS Publication 4681 or ask a tax professional before you file. Nothing you type leaves your browser.',
    ],
    faq: [
      { q: 'Is canceled debt taxable?', a: 'Often yes. The IRS generally counts canceled debt as ordinary income. In the example, $12,000 is canceled and $2,000 of it stays taxable after the insolvency exclusion, so the estimated tax is $540.' },
      { q: 'What is the insolvency exclusion?', a: 'If your debts exceeded your assets just before the cancellation, you can exclude canceled debt up to that gap. With $60,000 of debts and $50,000 of assets, the gap is $10,000, so $10,000 of the $12,000 is excluded.' },
      { q: 'How do I claim it?', a: 'You file Form 982 with your return and report the amount excluded. This calculator only estimates the tax; it does not prepare the form.' },
      { q: 'Does the excluded amount have any cost?', a: 'It can reduce certain tax attributes such as loss carryovers or the basis of property. That reduction is not calculated here, so a tax professional should check it.' },
      { q: 'What rate is used?', a: 'Your federal marginal rate plus a flat state rate, applied to the taxable part. That assumes the canceled debt sits on top of your other income, which is how it is taxed.' },
    ],
    sources: [
      { label: 'IRS Topic No. 431, Canceled debt', url: 'https://www.irs.gov/taxtopics/tc431' },
      { label: 'IRS Publication 4681', url: 'https://www.irs.gov/publications/p4681' },
    ],
  },
  related: ['income-tax', 'debt-payoff-planner', 'bracket-headroom', 'tax-refund-estimator'],
  examples: [
    // insolvency 60000-50000 = 10000; excluded min(12000,10000) = 10000; taxable 2000; tax 2000*0.27 = 540; full 12000*0.27 = 3240; saved 2700
    { values: { forgiven: 12000, debts: 60000, assets: 50000, fedRate: 22, stateRate: 5 }, expect: { tax: 540, taxable: 2000, excluded: 10000, insolvency: 10000, saved: 2700 } },
    // solvent: debts below assets, so nothing excluded; 8000*0.24 = 1920
    { values: { forgiven: 8000, debts: 20000, assets: 30000, fedRate: 24, stateRate: 0 }, expect: { tax: 1920, taxable: 8000, excluded: 0, insolvency: 0, saved: 0 } },
  ],
});
