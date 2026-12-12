import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { pct } from '../../lib/helpers/finance';

const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'property-tax-from-mill-rate',
  title: 'Property Tax From Mill Rate Calculator',
  category: 'finance',
  description: 'Turn a mill rate into a yearly property tax bill from market value, assessment ratio and exemptions, plus the monthly cost and effective tax rate.',
  keywords: ['property tax mill rate calculator', 'how to calculate property tax from mill rate', 'what is a mill property tax', 'millage rate calculator', 'assessment ratio property tax'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'value', label: 'Market value of the home', type: 'number', prefix: '$', default: 350000, min: 0, step: 1000, info: 'What the home would sell for.' },
    { id: 'ratio', label: 'Assessment ratio', type: 'number', suffix: '%', default: 35, min: 0, max: 100, step: 1, info: 'The share of market value that is assessed. An editable figure that varies by place. Use 100 if your area assesses full value. Check your assessor.' },
    { id: 'exemption', label: 'Exemption off assessed value', type: 'number', prefix: '$', default: 25000, min: 0, step: 1000, info: 'For example a homestead exemption. An editable figure you set from your local rules. Use 0 for none.' },
    { id: 'mills', label: 'Mill rate', type: 'number', suffix: 'mills', default: 62.5, min: 0, step: 0.1, info: 'Mills per $1,000 of taxable value. An editable figure. It is on your tax bill or your local tax authority website.' },
  ],
  outputs: [
    { id: 'tax', label: 'Yearly property tax', format: 'currency', primary: true, info: 'Taxable value × mills ÷ 1,000.' },
    { id: 'assessed', label: 'Assessed value', format: 'currency', info: 'Market value × assessment ratio.' },
    { id: 'taxable', label: 'Taxable value', format: 'currency', info: 'Assessed value minus the exemption, never below zero.' },
    { id: 'monthly', label: 'Per month', format: 'currency', info: 'Yearly tax ÷ 12.' },
    { id: 'effective', label: 'Effective tax rate', format: 'percent', precision: 3, info: 'Yearly tax ÷ market value.' },
    { id: 'per100k', label: 'Tax per $100,000 of market value', format: 'currency', info: 'Effective rate × 100,000.' },
  ],
  compute: (v) => {
    const a = num(v.value), r = num(v.ratio), x = num(v.exemption), m = num(v.mills);
    if ([a, r, x, m].some((n) => n === null)) return { tax: null };
    const [value, ratio, exemption, mills] = [a, r, x, m] as number[];
    if (value <= 0) return { tax: null, error: 'Enter a market value above zero.' };
    if (ratio < 0 || ratio > 100) return { tax: null, error: 'Assessment ratio must be between 0 and 100%.' };
    if (exemption < 0 || mills < 0) return { tax: null, error: 'Exemption and mill rate cannot be negative.' };
    const assessed = (value * ratio) / 100;
    const taxable = Math.max(assessed - exemption, 0);
    const tax = (taxable * mills) / 1000;
    const monthly = tax / 12;
    const effective = tax / value;
    const per100k = effective * 100000;
    return {
      tax, assessed, taxable, monthly, effective, per100k,
      badge: `${pct(effective, 2)} of market value`,
      note: 'The ratio, exemption and mill rate are your inputs, so the answer is only as good as they are. Check them with your local assessor. Some places have several mill rates (county, school, city) that add together.',
      chart: {
        type: 'bar' as const,
        title: 'From market value to taxable value ($)',
        categories: ['Market value', 'Assessed value', 'Taxable value'],
        series: [{ name: 'Value', values: [value, assessed, taxable] }],
        format: { format: 'currency' as const },
        highlight: 2,
      },
      steps: [
        `Assessed = ${usd(value)} × ${+ratio.toFixed(2)}% = ${usd(assessed)}`,
        `Taxable = ${usd(assessed)} − ${usd(exemption)} = ${usd(taxable)}`,
        `Tax = ${usd(taxable)} × ${+mills.toFixed(3)} ÷ 1,000 = ${usd(tax)}`,
        `Per month = ${usd(tax)} ÷ 12 = ${usd(monthly)}`,
        `Effective rate = ${usd(tax)} ÷ ${usd(value)} = ${pct(effective, 3)}`,
      ],
    };
  },
  content: {
    formula: [
      'Assessed value = market value × assessment ratio ÷ 100',
      'Taxable value = max(assessed value − exemption, 0)',
      'Yearly tax = taxable value × mills ÷ 1,000',
      'Effective rate = yearly tax ÷ market value',
    ],
    body: [
      'A mill is one thousandth of a dollar, so one mill is $1 of tax for every $1,000 of taxable value. A rate of 62.5 mills means $62.50 of tax per $1,000.',
      'Many places do not tax the full market value. They apply an assessment ratio first, then subtract exemptions such as a homestead exemption, and only then apply the mill rate. This page does each step in order.',
      'Example: a $350,000 home at a 35% ratio is assessed at $122,500. A $25,000 exemption leaves $97,500 taxable. At 62.5 mills the tax is $97,500 × 62.5 ÷ 1,000 = $6,093.75 a year, or $507.81 a month. That is 1.741% of market value, or $1,741.07 per $100,000.',
      'The assessment ratio, exemption and mill rate are editable inputs. This page does not claim any state or local rules, so check the figures on your tax bill or with your assessor. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is a mill?', a: 'One mill is one thousandth of a dollar: $1 of tax per $1,000 of taxable value. 62.5 mills is $62.50 per $1,000, or 6.25%, of taxable value.' },
      { q: 'How do I calculate property tax from a mill rate?', a: 'Multiply market value by the assessment ratio, subtract exemptions, then multiply by mills and divide by 1,000. For the default example that is $97,500 × 62.5 ÷ 1,000 = $6,093.75 a year.' },
      { q: 'Why is the effective rate lower than the mill rate?', a: 'The mill rate applies only to taxable value, which is smaller than market value after the assessment ratio and exemptions. In the example 62.5 mills works out to an effective rate of 1.741% of market value.' },
      { q: 'Where do I find my mill rate and assessment ratio?', a: 'On your property tax bill or assessment notice, or from your county or city assessor. They are editable inputs here because they differ by place and can change each year.' },
      { q: 'Does this include every tax on my bill?', a: 'It uses the single mill rate you enter. If your bill lists separate county, school and city rates, add them together first and enter the total.' },
    ],
    sources: [
      { label: 'IRS: Real estate taxes', url: 'https://www.irs.gov/taxtopics/tc503' },
    ],
  },
  related: ['property-tax-appeal', 'prepay-property-tax', 'escrow-shortage', 'mortgage'],
  examples: [
    // assessed 350000*0.35=122500; taxable 97500; tax 97500*62.5/1000=6093.75; monthly 507.8125; eff 6093.75/350000=0.0174107; per100k 1741.0714
    { values: { value: 350000, ratio: 35, exemption: 25000, mills: 62.5 }, expect: { tax: 6093.75, assessed: 122500, taxable: 97500, monthly: 507.8125, effective: 0.017410714, per100k: 1741.0714 }, tolerance: 0.001 },
    // 200000 at 100%, no exemption, 20 mills: taxable 200000; tax 4000; monthly 333.33; eff 0.02; per100k 2000
    { values: { value: 200000, ratio: 100, exemption: 0, mills: 20 }, expect: { tax: 4000, assessed: 200000, taxable: 200000, monthly: 333.3333333, effective: 0.02, per100k: 2000 }, tolerance: 0.001 },
    // exemption exceeds assessed: 100000*0.1=10000 - 15000 -> 0 taxable, tax 0
    { values: { value: 100000, ratio: 10, exemption: 15000, mills: 50 }, expect: { tax: 0, assessed: 10000, taxable: 0, monthly: 0, effective: 0, per100k: 0 }, tolerance: 0.001 },
  ],
});
