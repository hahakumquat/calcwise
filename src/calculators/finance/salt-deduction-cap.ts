import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'salt-deduction-cap',
  title: 'SALT Deduction Cap Calculator (2026)',
  metaDescription: 'Work out your state and local tax (SALT) deduction cap after the income phase-down, how much you can deduct, and how much of your SALT is lost to the cap.',
  updated: '2026-12-12',
  category: 'finance',
  description: 'Find your SALT deduction cap after the high-income phase-down and see how much of your state and local taxes you can deduct.',
  keywords: ['salt deduction cap calculator', 'salt cap 2026', '40000 salt cap phase out', 'state and local tax deduction limit', 'salt cap high income'],
  inputs: [
    { id: 'paid', label: 'State and local taxes paid (SALT)', type: 'number', prefix: '$', default: 30000, min: 0, step: 500, info: 'State and local income or sales tax plus property tax you paid in the year.' },
    { id: 'magi', label: 'Modified adjusted gross income', type: 'number', prefix: '$', default: 555000, min: 0, step: 5000, info: 'Your MAGI as defined for the SALT cap. For most filers this is adjusted gross income, with a few add-backs. Check the Schedule A instructions.' },
    { id: 'base', label: 'Base cap', type: 'number', prefix: '$', default: 40400, min: 0, step: 100, info: 'The default is the 2026 figure from the 2025 budget law (P.L. 119-21): $40,000 in 2025, rising 1% a year. Check irs.gov for the current year and edit if needed.' },
    { id: 'start', label: 'Phase-down starts at MAGI of', type: 'number', prefix: '$', default: 505000, min: 0, step: 5000, info: 'The default is the 2026 threshold ($500,000 in 2025, rising 1% a year). Check irs.gov for the current year and edit if needed.' },
    { id: 'floor', label: 'Lowest the cap can go', type: 'number', prefix: '$', default: 10000, min: 0, step: 500, info: 'The cap never drops below this floor. The law sets it at $10,000.' },
    { id: 'rate', label: 'Reduction per $1 of MAGI over the start', type: 'number', suffix: '%', default: 30, min: 0, max: 100, step: 1, info: 'The law cuts the cap by 30 cents for each dollar of MAGI above the threshold.' },
  ],
  outputs: [
    { id: 'cap', label: 'Your SALT deduction cap', format: 'currency', precision: 2, primary: true, info: 'The larger of the floor and base cap − reduction × MAGI over the start.' },
    { id: 'deductible', label: 'SALT you can deduct', format: 'currency', precision: 2, info: 'The smaller of your SALT paid and your cap.' },
    { id: 'lost', label: 'SALT lost to the cap', format: 'currency', precision: 2, info: 'SALT paid minus the amount you can deduct.' },
    { id: 'cut', label: 'Cap reduction from income', format: 'currency', precision: 2, info: 'How much the phase-down trimmed from the base cap, before the floor.' },
  ],
  compute: (v) => {
    const paid = num(v.paid), magi = num(v.magi), base = num(v.base), start = num(v.start), floor = num(v.floor), rate = num(v.rate);
    if (paid === null || magi === null || base === null || start === null || floor === null || rate === null) return { cap: null };
    if (paid < 0 || magi < 0 || base < 0 || start < 0 || floor < 0) return { cap: null, error: 'Amounts cannot be negative.' };
    if (rate < 0 || rate > 100) return { cap: null, error: 'Enter a reduction between 0% and 100%.' };

    const over = Math.max(0, magi - start);
    const cut = (rate / 100) * over;
    const cap = Math.max(floor, base - cut);
    const deductible = Math.min(paid, cap);
    const lost = paid - deductible;
    const atFloor = base - cut < floor;

    return {
      cap,
      deductible,
      lost,
      cut: Math.min(cut, Math.max(0, base - floor)),
      tone: lost > 0 ? 'warn' : 'good',
      badge: lost > 0 ? `${money(lost, 0)} of SALT lost to the cap` : 'All your SALT is deductible',
      chart: {
        type: 'bar',
        title: 'SALT paid vs what you can deduct',
        categories: ['SALT paid', 'Cap', 'Deductible'],
        series: [{ name: 'Amount', values: [paid, cap, deductible] }],
        format: CURRENCY,
        highlight: 2,
      },
      steps: [
        `MAGI over the start = max(0, ${money(magi, 0)} − ${money(start, 0)}) = ${money(over, 0)}`,
        `Cap = max(${money(floor, 0)}, ${money(base, 0)} − ${rate}% × ${money(over, 0)}) = ${money(cap, 2)}${atFloor ? ' (the floor applies)' : ''}`,
        `Deductible = min(${money(paid, 0)}, ${money(cap, 2)}) = ${money(deductible, 2)}; lost = ${money(lost, 2)}`,
      ],
      note: 'General information, not tax advice. The defaults are the 2026 figures from the 2025 budget law (P.L. 119-21); check irs.gov for the current year. Your deduction only helps if you itemize.',
    };
  },
  content: {
    formula: [
      'Cap = max(floor, base cap − reduction % × max(0, MAGI − phase-down start))',
      'Deductible SALT = min(SALT paid, cap)',
      'SALT lost = SALT paid − deductible SALT',
    ],
    body: [
      'The 2025 budget reconciliation law (P.L. 119-21) raised the cap on the state and local tax (SALT) deduction from $10,000 to $40,000 for 2025, with the base cap and the income threshold each rising 1% a year after that. For higher earners the cap shrinks: it falls by 30 cents for every dollar of modified adjusted gross income above the threshold, and it never goes below $10,000.',
      'Example with the 2026 defaults: a base cap of $40,400 and a threshold of $505,000. At a MAGI of $555,000 you are $50,000 over, so the cap drops by 30% × $50,000 = $15,000 to $25,400. If you paid $30,000 in SALT, you can deduct $25,400 and $4,600 is lost to the cap.',
      'The defaults are the 2026 figures as we understand them. The IRS can publish different numbers, so check irs.gov and the Schedule A instructions for the current year and edit the base cap and threshold. Everything runs in your browser and nothing is saved.',
    ],
    sections: [
      {
        heading: 'Where the cap stops falling',
        paragraphs: [
          'The phase-down is linear until it reaches the floor. With the defaults, the cap hits $10,000 when 40,400 − 0.30 × (MAGI − 505,000) reaches 10,000, which is a MAGI of about $606,333. Above that the formula would go lower, so the floor applies instead.',
        ],
      },
      {
        heading: 'What this leaves out',
        paragraphs: [
          'The cap only matters if you itemize on Schedule A, so compare the result with your standard deduction. Filing status can change the figures (for example, married filing separately gets half), so enter the amounts that apply to you. This is general information, not tax advice.',
        ],
      },
    ],
    faq: [
      { q: 'What is the SALT cap in 2026?', a: 'The default base cap here is $40,400, which is the $40,000 2025 cap raised 1%. It phases down for high incomes, to a floor of $10,000. Check irs.gov for the current figure.' },
      { q: 'What is my cap at a MAGI of $555,000?', a: 'With the defaults, you are $50,000 over the $505,000 start, so the cap is $40,400 − 30% × $50,000 = $25,400. If you paid $30,000, $4,600 is lost.' },
      { q: 'Do I get the full cap at a MAGI of $400,000?', a: 'Yes. Below the $505,000 start there is no reduction, so the cap stays at $40,400 and you can deduct up to that much SALT.' },
      { q: 'How low can the cap go?', a: 'To the $10,000 floor. At a MAGI of $700,000 the formula gives $40,400 − 30% × $195,000, which is negative, so the cap is $10,000.' },
      { q: 'Should I edit the defaults?', a: 'Yes if the IRS figures for your tax year differ. The defaults are the 2026 numbers from P.L. 119-21, so check irs.gov and the Schedule A instructions.' },
    ],
    sources: [
      { label: 'IRS: Instructions for Schedule A (Form 1040)', url: 'https://www.irs.gov/instructions/i1040sca' },
      { label: 'Public Law 119-21 (2025 budget reconciliation law), SALT deduction change', url: 'https://www.congress.gov/bill/119th-congress/house-bill/1' },
    ],
  },
  related: ['standard-vs-itemized', 'prepay-property-tax'],
  examples: [
    // over = 555000-505000 = 50000; cut = 0.30*50000 = 15000; cap = 40400-15000 = 25400; deductible min(30000,25400) = 25400; lost 4600
    { values: { paid: 30000, magi: 555000, base: 40400, start: 505000, floor: 10000, rate: 30 }, expect: { cap: 25400, deductible: 25400, lost: 4600 }, tolerance: 1e-6 },
    // MAGI below start: no cut; cap 40400; deductible 30000; lost 0
    { values: { paid: 30000, magi: 400000, base: 40400, start: 505000, floor: 10000, rate: 30 }, expect: { cap: 40400, deductible: 30000, lost: 0 }, tolerance: 1e-6 },
    // over = 195000; cut = 58500; 40400-58500 = -18100 < floor, so cap 10000; lost 20000
    { values: { paid: 30000, magi: 700000, base: 40400, start: 505000, floor: 10000, rate: 30 }, expect: { cap: 10000, deductible: 10000, lost: 20000 }, tolerance: 1e-6 },
  ],
});
