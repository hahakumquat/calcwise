import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'qualified-dividend-tax',
  title: 'Qualified vs Ordinary Dividend Tax Calculator',
  category: 'finance',
  description: 'Estimate the federal tax on your 1099-DIV dividends and see how much the lower qualified dividend rate saves compared with ordinary income rates.',
  keywords: ['qualified dividend tax calculator', 'qualified vs ordinary dividends', '1099-DIV tax', 'dividend tax rate', 'tax on dividends', 'qualified dividend savings'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'qualified', label: 'Qualified dividends', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'Box 1b of Form 1099-DIV. These are taxed at the lower long-term capital gain rates.' },
    { id: 'ordinary', label: 'Ordinary (non-qualified) dividends', type: 'number', prefix: '$', default: 500, min: 0, step: 100, optional: true, placeholder: '0', info: 'Box 1a minus box 1b. These are taxed at your normal income tax rate.' },
    { id: 'ordRate', label: 'Ordinary income tax rate', type: 'number', suffix: '%', default: 24, min: 0, max: 50, step: 1, info: 'Your federal marginal bracket.' },
    { id: 'qualRate', label: 'Qualified dividend rate', type: 'select', default: '15', segmented: true, options: [{ value: '0', label: '0%' }, { value: '15', label: '15%' }, { value: '20', label: '20%' }], info: 'The long-term capital gains rate that applies to your income. Check the IRS thresholds for your filing status.' },
    { id: 'niit', label: 'Subject to 3.8% net investment income tax', type: 'select', default: 'no', segmented: true, options: [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], info: 'The NIIT applies to investment income when your income is above $200,000 (single) or $250,000 (married filing jointly).' },
  ],
  outputs: [
    { id: 'total', label: 'Federal tax on dividends', format: 'currency', precision: 0, primary: true, info: 'Qualified tax plus ordinary tax plus any net investment income tax.' },
    { id: 'saved', label: 'Saved by the qualified rate', format: 'currency', precision: 0, info: 'Tax if qualified dividends were taxed at your ordinary rate, minus the tax estimated here.' },
    { id: 'qualTax', label: 'Tax on qualified dividends', format: 'currency', precision: 0, info: 'Qualified dividends times the qualified rate.' },
    { id: 'ordTax', label: 'Tax on ordinary dividends', format: 'currency', precision: 0, info: 'Ordinary dividends times your marginal rate.' },
    { id: 'niitTax', label: 'Net investment income tax', format: 'currency', precision: 0, info: '3.8% of all dividends if the tax applies to you.' },
    { id: 'effective', label: 'Effective rate on all dividends', format: 'percent', precision: 1, info: 'Total tax divided by total dividends.' },
  ],
  compute: (v) => {
    const qualified = num(v.qualified);
    const ordRate = num(v.ordRate);
    if (qualified === null || ordRate === null) return { total: null };
    const ordinary = num(v.ordinary) ?? 0;
    if (qualified < 0 || ordinary < 0 || ordRate < 0) return { total: null };
    if (qualified + ordinary <= 0) return { total: null };
    const qualRate = Number(v.qualRate);
    if (![0, 15, 20].includes(qualRate)) return { total: null };
    const niitOn = v.niit === 'yes';
    const all = qualified + ordinary;
    const qualTax = (qualified * qualRate) / 100;
    const ordTax = (ordinary * ordRate) / 100;
    const niitTax = niitOn ? all * 0.038 : 0;
    const total = qualTax + ordTax + niitTax;
    const asOrdinary = (all * ordRate) / 100 + niitTax;
    const saved = asOrdinary - total;
    const effective = total / all;
    return {
      total,
      saved,
      qualTax,
      ordTax,
      niitTax,
      effective,
      tone: 'ok' as const,
      badge: `${fmt(effective * 100, 1)}% effective rate on dividends`,
      note: `On ${money(all, 0)} of dividends you owe about ${money(total, 0)} in federal tax. Taxing the ${money(qualified, 0)} of qualified dividends at ${qualRate}% instead of ${fmt(ordRate)}% saves ${money(saved, 0)}. Dividends from stocks held too briefly, REITs and money market funds are often non-qualified, so check your 1099-DIV.`,
      chart: {
        type: 'bar' as const,
        title: 'Federal tax on your dividends',
        format: { format: 'currency' as const },
        categories: ['With qualified rate', 'If all ordinary'],
        series: [{ name: 'Federal tax', values: [+total.toFixed(2), +asOrdinary.toFixed(2)] }],
        highlight: 0,
      },
      steps: [
        `Qualified tax = ${money(qualified, 0)} × ${qualRate}% = ${money(qualTax)}`,
        `Ordinary tax = ${money(ordinary, 0)} × ${fmt(ordRate)}% = ${money(ordTax)}${niitOn ? `; NIIT = ${money(all, 0)} × 3.8% = ${money(niitTax)}` : ''}`,
        `Total = ${money(total)}; all taxed as ordinary would be ${money(asOrdinary)}, so the qualified rate saves ${money(saved)}`,
      ],
    };
  },
  content: {
    formula: [
      'Qualified tax = qualified dividends × qualified rate (0%, 15% or 20%)',
      'Ordinary tax = ordinary dividends × marginal income tax rate',
      'NIIT = all dividends × 3.8% (only if it applies)',
      'Saved = (all dividends × marginal rate + NIIT) - total tax',
    ],
    body: [
      'Dividends on your Form 1099-DIV come in two kinds. Qualified dividends, shown in box 1b, are taxed at the lower long-term capital gain rates of 0%, 15% or 20%. Ordinary dividends that are not qualified are taxed like wages at your marginal bracket, up to 37%.',
      'Example: you have $3,000 of qualified and $500 of ordinary dividends, a 24% bracket and a 15% qualified rate. Qualified tax is $450 and ordinary tax is $120, a total of $570. If all $3,500 were taxed as ordinary income the bill would be $840, so the qualified rate saves $270.',
      'Which rate you land on depends on your taxable income and filing status, so pick it from the current IRS thresholds. Higher earners may also owe the 3.8% net investment income tax. State tax is not included. This is an estimate, not tax advice, and it runs entirely in your browser.',
    ],
    faq: [
      { q: 'What is the difference between qualified and ordinary dividends?', a: 'Qualified dividends meet IRS holding-period and source rules and are taxed at 0%, 15% or 20%. Ordinary dividends are taxed at your income tax rate. In the example the qualified rate saves $270 on $3,500 of dividends.' },
      { q: 'Where do I find my numbers?', a: 'Form 1099-DIV from your broker. Box 1a is total ordinary dividends and box 1b is the qualified part. Enter box 1b as qualified and box 1a minus box 1b as ordinary.' },
      { q: 'Which qualified rate applies to me?', a: 'It depends on your taxable income and filing status. The 0% rate covers lower incomes, 15% most people, and 20% the highest incomes. Check the current IRS thresholds, then pick it above.' },
      { q: 'What is the 3.8% net investment income tax?', a: 'A surtax on investment income for people whose modified adjusted gross income is above $200,000 (single) or $250,000 (married filing jointly). Switch it on and it adds 3.8% of all dividends.' },
      { q: 'Are dividends in an IRA taxed this way?', a: 'No. Dividends inside a traditional or Roth IRA are not reported on 1099-DIV, and they follow the account rules instead.' },
    ],
    sources: [
      { label: 'IRS Topic No. 404, Dividends', url: 'https://www.irs.gov/taxtopics/tc404' },
      { label: 'IRS Topic No. 559, Net investment income tax', url: 'https://www.irs.gov/taxtopics/tc559' },
    ],
  },
  related: ['dividend-calculator', 'capital-gains-tax', 'niit-estimate', 'tax-drag'],
  examples: [
    // qual 3000*0.15 = 450; ord 500*0.24 = 120; total 570; all-ordinary 3500*0.24 = 840; saved 270; effective 570/3500 = 0.162857
    { values: { qualified: 3000, ordinary: 500, ordRate: 24, qualRate: '15', niit: 'no' }, expect: { total: 570, saved: 270, qualTax: 450, ordTax: 120, niitTax: 0, effective: 0.162857 }, tolerance: 0.001 },
    // all 10000 qualified at 20% = 2000; NIIT 10000*0.038 = 380; total 2380; as ordinary 3200+380 = 3580; saved 1200
    { values: { qualified: 10000, ordinary: 0, ordRate: 32, qualRate: '20', niit: 'yes' }, expect: { total: 2380, saved: 1200, qualTax: 2000, ordTax: 0, niitTax: 380 } },
  ],
});
