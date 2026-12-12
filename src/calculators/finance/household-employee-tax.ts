import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'household-employee-tax',
  title: 'Nanny Tax Calculator',
  category: 'finance',
  description: 'Estimate the federal nanny tax for a household employee: employer and employee Social Security and Medicare, FUTA, and your true yearly cost.',
  keywords: ['nanny tax calculator', 'household employee tax', 'schedule h calculator', 'nanny payroll tax', 'futa household employee'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'wages', label: 'Annual cash wages', type: 'number', prefix: '$', default: 26000, min: 0, step: 500, info: 'Total cash pay to the household employee for the year.' },
    { id: 'threshold', label: 'Social Security and Medicare coverage threshold', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'Editable. Wages at or below this amount owe no Social Security or Medicare tax. The IRS changes it most years, so check IRS.gov (Schedule H instructions).' },
    { id: 'fica', label: 'Social Security and Medicare rate, each side', type: 'number', suffix: '%', default: 7.65, min: 0, max: 50, step: 0.01, info: 'Editable. 6.2% Social Security plus 1.45% Medicare, paid by you and by the employee. Check IRS.gov.' },
    { id: 'futaOn', label: 'FUTA applies (quarterly wage test met)', type: 'toggle', default: true, info: 'Federal unemployment tax applies only if you paid $1,000 or more in any calendar quarter. Check IRS.gov. Turn off if it does not apply.' },
    { id: 'futa', label: 'FUTA net rate', type: 'number', suffix: '%', default: 0.6, min: 0, max: 10, step: 0.1, info: 'Editable. 0.6% after the usual credit for state unemployment tax. The credit can be lower or lost if state tax is paid late. Check IRS.gov.' },
    { id: 'base', label: 'FUTA wage base', type: 'number', prefix: '$', default: 7000, min: 0, step: 100, info: 'Editable. FUTA is charged only on the first wages up to this amount per employee. Check IRS.gov.' },
    {
      id: 'payer', label: 'Who pays the employee share', type: 'select', segmented: true, default: 'withheld',
      options: [{ value: 'withheld', label: 'Withheld from pay' }, { value: 'top', label: 'You pay on top' }],
      info: 'Withheld: you take the employee share out of the wages. On top: you pay it from your own money without reducing the wages.',
    },
  ],
  outputs: [
    { id: 'cost', label: 'True yearly cost to you', format: 'currency', precision: 2, primary: true, info: 'Wages plus your employer Social Security and Medicare, plus FUTA, plus the employee share if you pay it on top.' },
    { id: 'erFica', label: 'Employer Social Security and Medicare', format: 'currency', precision: 2, info: 'Your half: wages times the rate, when wages are over the threshold.' },
    { id: 'eeFica', label: 'Employee Social Security and Medicare', format: 'currency', precision: 2, info: 'The employee half. Taken from their pay, or paid by you on top.' },
    { id: 'futaAmt', label: 'FUTA', format: 'currency', precision: 2, info: 'Net FUTA rate times wages up to the wage base.' },
    { id: 'onTop', label: 'Employee share paid on top of wages', format: 'currency', precision: 2, info: 'Zero when the share is withheld from pay.' },
  ],
  compute: (v) => {
    const wages = num(v.wages);
    const threshold = num(v.threshold);
    const rate = num(v.fica);
    const futaRate = num(v.futa);
    const base = num(v.base);
    if (wages === null || threshold === null || rate === null || futaRate === null || base === null) return { cost: null };
    if (wages < 0 || threshold < 0 || rate < 0 || futaRate < 0 || base < 0) return { cost: null };
    const covered = wages > threshold;
    const erFica = covered ? wages * rate / 100 : 0;
    const eeFica = erFica;
    const futaApplies = v.futaOn !== 'off';
    const futaAmt = futaApplies ? Math.min(wages, base) * futaRate / 100 : 0;
    const onTop = v.payer === 'top' ? eeFica : 0;
    const cost = wages + erFica + futaAmt + onTop;
    return {
      cost,
      erFica,
      eeFica,
      futaAmt,
      onTop,
      tone: 'ok',
      badge: `${money(cost - wages, 2)} on top of wages`,
      chart: {
        type: 'donut',
        title: 'Where your yearly cost goes',
        slices: [
          { label: 'Wages', value: wages },
          { label: 'Employer SS and Medicare', value: erFica },
          { label: 'FUTA', value: futaAmt },
          { label: 'Employee share paid on top', value: onTop },
        ].filter((s) => s.value > 0),
        format: { format: 'currency', precision: 0 },
      },
      steps: [
        covered ? `Wages ${money(wages, 2)} are over the ${money(threshold, 0)} threshold, so Social Security and Medicare apply` : `Wages ${money(wages, 2)} are at or below the ${money(threshold, 0)} threshold, so no Social Security or Medicare tax`,
        `Employer share = ${money(wages, 2)} × ${+rate.toFixed(3)}% = ${money(erFica, 2)}`,
        futaApplies ? `FUTA = ${money(Math.min(wages, base), 2)} × ${+futaRate.toFixed(3)}% = ${money(futaAmt, 2)}` : 'FUTA switched off',
        `Cost = ${money(wages, 2)} + ${money(erFica, 2)} + ${money(futaAmt, 2)}${onTop > 0 ? ` + ${money(onTop, 2)}` : ''} = ${money(cost, 2)}`,
      ],
      note: 'Thresholds and rates are editable inputs: check them against IRS.gov (Schedule H instructions and Publication 926) for the tax year. State income tax, state unemployment tax and workers compensation are not modelled. This is an estimate, not tax advice.',
    };
  },
  content: {
    formula: [
      'If wages are at or below the coverage threshold, Social Security and Medicare = 0',
      'Employer share = wages × rate (7.65% by default); employee share = the same amount',
      'FUTA = the lower of wages and the FUTA wage base × the net FUTA rate (only if FUTA applies)',
      'True cost = wages + employer share + FUTA (+ employee share if you pay it on top)',
    ],
    body: [
      'If you pay a nanny, housekeeper or other household worker enough in a year, you are an employer for tax purposes. You owe the employer half of Social Security and Medicare, and usually federal unemployment tax (FUTA). You also owe or withhold the employee half.',
      'With $26,000 of wages and the default rates, your share is $1,989.00 (26,000 × 7.65%), the employee share is another $1,989.00, and FUTA is $42.00 (7,000 × 0.6%). If the employee share is withheld from pay, your true cost is $28,031.00. If you pay it on top, it is $30,020.00.',
      'The threshold, rates and wage base are inputs so you can set them to the current IRS figures. Check IRS.gov before you file. State taxes are not modelled.',
    ],
    faq: [
      { q: 'Who counts as a household employee?', a: 'Generally someone you pay to work in or around your home, such as a nanny, housekeeper or caregiver, whom you control as to how the work is done. A contractor who runs their own business is usually not. There are age and relationship exceptions, so check the IRS rules.' },
      { q: 'Where is the nanny tax reported?', a: 'On Schedule H, filed with your Form 1040. Check the IRS Schedule H instructions for the current thresholds and rules.' },
      { q: 'What does the calculator show for the default example?', a: 'Employer Social Security and Medicare of $1,989.00, employee share of $1,989.00, FUTA of $42.00, and a true cost of $28,031.00 when the employee share is withheld or $30,020.00 if you pay it on top.' },
      { q: 'Does it include state taxes?', a: 'No. State unemployment tax, state income tax withholding and workers compensation insurance are not modelled and can add to the cost.' },
      { q: 'Are the rates and thresholds up to date?', a: 'They are editable inputs, not guaranteed current. The IRS updates them, so confirm each figure on IRS.gov for the tax year.' },
    ],
    sources: [
      { label: 'IRS: Schedule H (Form 1040) instructions', url: 'https://www.irs.gov/instructions/i1040sh' },
      { label: 'IRS: Publication 926, Household Employer\'s Tax Guide', url: 'https://www.irs.gov/publications/p926' },
    ],
  },
  related: ['child-dependent-care-credit', 'baby-first-year-cost'],
  examples: [
    {
      // 26000*0.0765 = 1989; futa 7000*0.006 = 42; withheld cost 26000+1989+42 = 28031
      values: { wages: 26000, threshold: 3000, fica: 7.65, futaOn: 'on', futa: 0.6, base: 7000, payer: 'withheld' },
      expect: { cost: 28031, erFica: 1989, eeFica: 1989, futaAmt: 42, onTop: 0 },
      tolerance: 1e-6,
    },
    {
      // on top: 28031 + 1989 = 30020
      values: { wages: 26000, threshold: 3000, fica: 7.65, futaOn: 'on', futa: 0.6, base: 7000, payer: 'top' },
      expect: { cost: 30020, onTop: 1989 },
      tolerance: 1e-6,
    },
    {
      // wages 2500 <= threshold 3000: FICA 0; futa 2500*0.006 = 15; cost 2515
      values: { wages: 2500, threshold: 3000, fica: 7.65, futaOn: 'on', futa: 0.6, base: 7000, payer: 'withheld' },
      expect: { cost: 2515, erFica: 0, futaAmt: 15 },
      tolerance: 1e-6,
    },
  ],
});
