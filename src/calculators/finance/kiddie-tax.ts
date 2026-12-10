import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, TAX_YEAR } from '../../lib/helpers/finance';

/** 2026 kiddie tax tiers (Form 8615 instructions; Rev. Proc. 2025-32): first 1,350 free, next 1,350 at the child's rate. */
const FREE = 1350;
const CHILD_TIER = 1350;

const pct = (n: number) => `${(Math.round(n * 100) / 100).toString()}%`;

export default defineCalculator({
  slug: 'kiddie-tax',
  title: 'Kiddie Tax Calculator',
  seoTitle: `Kiddie Tax Calculator (${TAX_YEAR} Unearned Income)`,
  category: 'finance',
  description: `Estimate the ${TAX_YEAR} kiddie tax on a child's interest, dividends and gains: the first ${money(FREE, 0)} is free, the next at the child's rate, the rest at the parent's rate.`,
  keywords: ['kiddie tax calculator', 'kiddie tax 2026', 'form 8615 calculator', 'child unearned income tax', 'kiddie tax threshold', 'tax on child investment income'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'income', label: "Child's unearned income", type: 'number', prefix: '$', default: 2000, min: 0, step: 100, info: 'Taxable interest, ordinary dividends and other unearned income for the year, after any adjustments. Wages and self-employment pay are earned income and are not counted here.' },
    { id: 'parentRate', label: "Parent's marginal rate", type: 'number', default: 24, min: 0, max: 100, step: 0.1, suffix: '%', info: "The parent's top federal bracket (10% to 37%). Form 8615 uses the parent's tax rate on the rest of the child's unearned income." },
    { id: 'childRate', label: "Child's rate", type: 'number', default: 10, min: 0, max: 100, step: 0.1, suffix: '%', info: "The child's own bracket for the middle tier. A child with little other income is usually in the 10% bracket. Edit it if the child's taxable income puts them higher." },
  ],
  outputs: [
    { id: 'tax', label: 'Estimated kiddie tax', format: 'currency', primary: true, info: "Tax on the child's unearned income: the child's rate on the middle tier plus the parent's rate on everything above it." },
    { id: 'free', label: 'Tax-free part', format: 'currency', info: `The first ${money(FREE, 0)} of unearned income, covered by the dependent standard deduction.` },
    { id: 'childPart', label: "Taxed at child's rate", format: 'currency', info: `The next ${money(CHILD_TIER, 0)} of unearned income.` },
    { id: 'parentPart', label: "Taxed at parent's rate", format: 'currency', info: `Unearned income above ${money(FREE + CHILD_TIER, 0)}.` },
    { id: 'childTax', label: "Tax at child's rate", format: 'currency', info: "The tax on the middle tier, at the child's rate." },
    { id: 'parentTax', label: "Tax at parent's rate", format: 'currency', info: "The tax on the top tier, at the parent's marginal rate." },
  ],
  compute: (v) => {
    const u = num(v.income);
    const pr = num(v.parentRate);
    const cr = num(v.childRate);
    if (u === null || pr === null || cr === null) return { tax: null };
    if (u < 0) return { tax: null, error: 'Unearned income cannot be negative.' };
    if (pr < 0 || cr < 0 || pr > 100 || cr > 100) return { tax: null, error: 'Rates must be between 0% and 100%.' };

    const free = Math.min(u, FREE);
    const childPart = Math.min(Math.max(u - FREE, 0), CHILD_TIER);
    const parentPart = Math.max(u - FREE - CHILD_TIER, 0);
    const childTax = (childPart * cr) / 100;
    const parentTax = (parentPart * pr) / 100;
    const tax = childTax + parentTax;

    let tone: 'good' | 'ok' | 'bad';
    let badge: string;
    if (tax === 0) { tone = 'good'; badge = 'No kiddie tax'; }
    else if (parentPart === 0) { tone = 'ok'; badge = "Taxed at child's rate"; }
    else { tone = 'bad'; badge = "Some at parent's rate"; }

    const slices = [
      { label: 'Tax-free', value: free },
      { label: "Child's rate", value: childPart },
      { label: "Parent's rate", value: parentPart },
    ].filter((s) => s.value > 0);

    return {
      tax,
      free,
      childPart,
      parentPart,
      childTax,
      parentTax,
      tone,
      badge,
      note: tax === 0
        ? `${money(u, 0)} of unearned income is within the first ${money(FREE, 0)}, so there is no kiddie tax on it.`
        : `${money(u, 0)} of unearned income gives about ${money(tax, 2)} of tax: ${money(childTax, 2)} at the child's ${pct(cr)} and ${money(parentTax, 2)} at the parent's ${pct(pr)}. Ordinary income only.`,
      steps: [
        `Tax-free: min(${money(u, 0)}, ${money(FREE, 0)}) = ${money(free, 0)}`,
        `Child's rate: ${money(childPart, 0)} x ${pct(cr)} = ${money(childTax, 2)}`,
        `Parent's rate: ${money(parentPart, 0)} x ${pct(pr)} = ${money(parentTax, 2)}`,
        `Total: ${money(childTax, 2)} + ${money(parentTax, 2)} = ${money(tax, 2)}`,
      ],
      chart: u > 0
        ? [{ type: 'donut', title: 'How the unearned income is taxed', slices, format: { format: 'currency' } }]
        : [],
    };
  },
  content: {
    formula: [
      `Tax-free = min(U, ${money(FREE, 0)})`,
      `Child's rate part = min(max(U - ${money(FREE, 0)}, 0), ${money(CHILD_TIER, 0)})`,
      `Parent's rate part = max(U - ${money(FREE + CHILD_TIER, 0)}, 0)`,
      "Kiddie tax = child's rate x child's part + parent's rate x parent's part",
    ],
    body: [
      "The kiddie tax stops parents from moving investments into a child's name just to use the child's lower tax brackets. Under IRC section 1(g), a child's unearned income above a small threshold is taxed at the parent's rate. You report it on IRS Form 8615.",
      `For ${TAX_YEAR}, the first ${money(FREE, 0)} of a child's unearned income is covered by the dependent standard deduction. The next ${money(CHILD_TIER, 0)} is taxed at the child's own rate. Anything above ${money(FREE + CHILD_TIER, 0)} is taxed at the parent's marginal rate.`,
      'Worked example: a child has $2,000 of interest and the parent is in the 24% bracket. The first $1,350 is free. The remaining $650 is taxed at the child\'s 10% rate, so the tax is $65.00. Nothing reaches the parent\'s rate.',
      'A second example: $6,000 of unearned income with a parent in the 32% bracket. The first $1,350 is free, the next $1,350 at 10% is $135.00, and the other $3,300 at 32% is $1,056.00. The total is $1,191.00.',
      'This page covers ordinary income such as interest and non-qualified dividends. Qualified dividends and long-term capital gains use the lower preferential rates (0%, 15% or 20%), so this calculator would overstate the tax on them. Use it as an upper estimate there.',
    ],
    sections: [
      {
        heading: 'Who the kiddie tax applies to',
        paragraphs: [
          "In general, the rule applies to a child who is under 19 at the end of the year, or a full-time student under 24 who does not provide more than half of their own support from earned income. The child must also have a living parent and more than the threshold in unearned income. Age and support tests have extra details, so confirm on the Form 8615 instructions.",
          "The parent whose rate is used is generally the parent who files the larger return in the case of married parents filing separately, or the custodial parent after a divorce. This calculator takes the rate as an input and does not look up brackets.",
        ],
      },
      {
        heading: 'What this calculator leaves out',
        paragraphs: [
          "It does not apply the preferential rates on qualified dividends and long-term gains, the net investment income tax, state tax, the parent's other children (Form 8615 splits the tax among them), or the child's earned income and itemized deductions. Parents can also choose to report the child's income on their own return with Form 8814 in some cases. This is an estimate, not tax advice.",
        ],
      },
    ],
    faq: [
      { q: `What is the kiddie tax threshold for ${TAX_YEAR}?`, a: `${money(FREE + CHILD_TIER, 0)} of unearned income. The first ${money(FREE, 0)} is tax-free and the next ${money(CHILD_TIER, 0)} is taxed at the child's rate. Anything above ${money(FREE + CHILD_TIER, 0)} is taxed at the parent's rate.` },
      { q: 'How much tax on $2,000 of interest if the parent is in the 24% bracket?', a: '$65.00. The first $1,350 is free and the other $650 is taxed at the child\'s 10% rate. None of it reaches the parent\'s 24% rate.' },
      { q: 'What about $6,000 with a parent in the 32% bracket?', a: '$1,191.00. That is $135.00 on the middle $1,350 at 10% plus $1,056.00 on the top $3,300 at 32%.' },
      { q: 'Is there any tax if the child has $1,350 or less?', a: 'No. Unearned income up to $1,350 is covered by the dependent standard deduction, so this calculator shows $0.00. The child may still need to file for other reasons.' },
      { q: "What if the child's rate is not 10%?", a: "Change the child's rate. With $3,000 of income, a 12% child rate and a 22% parent rate, the middle $1,350 costs $162.00 and the top $300 costs $66.00, for $228.00 in total." },
      { q: 'Who does the kiddie tax apply to?', a: 'Generally children under 19 at year end, and full-time students under 24 who do not provide more than half of their own support. Confirm the age and support tests on the Form 8615 instructions.' },
      { q: 'Are qualified dividends and capital gains taxed at the parent\'s ordinary rate?', a: "No. Qualified dividends and long-term gains keep the preferential 0%, 15% or 20% rates, based on the parent's tax situation. This page treats all income as ordinary, so it overstates the tax on them." },
      { q: 'Does earned income count?', a: 'No. Wages and self-employment pay are earned income, taxed at the child\'s own rates. Only unearned income such as interest, dividends and gains is counted here.' },
      { q: 'How can I reduce the kiddie tax?', a: 'Common steps are holding growth investments that pay little until the child is older, or using tax-advantaged accounts such as a 529 plan. A tax professional can advise on your situation.' },
    ],
    sources: [
      { label: 'IRC section 1(g): certain unearned income of children taxed as if parent\'s income', url: 'https://www.law.cornell.edu/uscode/text/26/1' },
      { label: 'IRS: Instructions for Form 8615', url: 'https://www.irs.gov/instructions/i8615' },
      { label: 'IRS: Rev. Proc. 2025-32 (inflation-adjusted items for 2026)', url: 'https://www.irs.gov/pub/irs-drop/rp-25-32.pdf' },
    ],
  },
  related: ['529-superfund-gift', 'gift-tax-annual-exclusion', 'gifted-stock-basis'],
  examples: [
    // A: 2000 - 1350 = 650 at 10% = 65
    { values: { income: 2000, parentRate: 24, childRate: 10 }, expect: { tax: 65, free: 1350, childPart: 650, parentPart: 0, badge: "Taxed at child's rate", tone: 'ok' } },
    // B: 1350 x 10% = 135; (6000 - 2700) = 3300 x 32% = 1056; total 1191
    { values: { income: 6000, parentRate: 32, childRate: 10 }, expect: { tax: 1191, childTax: 135, parentTax: 1056, parentPart: 3300, badge: "Some at parent's rate", tone: 'bad' } },
    // C: child rate 12%: 1350 x 12% = 162; 3000 - 2700 = 300 x 22% = 66; total 228
    { values: { income: 3000, parentRate: 22, childRate: 12 }, expect: { tax: 228, childTax: 162, parentTax: 66 } },
    // D: at or below 1350 -> 0
    { values: { income: 1350, parentRate: 24, childRate: 10 }, expect: { tax: 0, free: 1350, childPart: 0, badge: 'No kiddie tax', tone: 'good' } },
  ],
});
