import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'nanny-vs-daycare-cost',
  title: 'Nanny vs Daycare Cost Calculator',
  category: 'finance',
  description: 'Compare a full-year nanny, with payroll tax and service fees, against daycare tuition, registration and backup care, and see the yearly and monthly gap.',
  keywords: ['nanny vs daycare cost', 'how much does a nanny cost per year', 'nanny cost calculator', 'daycare vs nanny', 'nanny payroll tax cost'],
  updated: '2026-12-12',
  inputs: [
    { id: 'rate', label: 'Nanny hourly pay', type: 'number', prefix: '$', default: 22, min: 0, step: 0.5, info: 'Gross hourly wage you agree with the nanny.' },
    { id: 'hours', label: 'Nanny hours per week', type: 'number', default: 40, min: 0, max: 168, step: 1, info: 'Paid hours each week.' },
    { id: 'nannyWeeks', label: 'Paid nanny weeks per year', type: 'number', default: 52, min: 0, max: 52, step: 1, info: 'Many families pay for holidays and vacation, so 52 is common.' },
    { id: 'taxRate', label: 'Employer payroll tax', type: 'number', suffix: '%', default: 9.65, min: 0, max: 50, step: 0.01, info: 'Editable. Your share of payroll taxes on the nanny wage. See the household employee tax calculator for how to set it.' },
    { id: 'fee', label: 'Payroll service fee per year', type: 'number', prefix: '$', default: 300, min: 0, step: 10, info: 'Cost of a household payroll service, if you use one.' },
    { id: 'weekly', label: 'Daycare fee per week', type: 'number', prefix: '$', default: 330, min: 0, step: 5, info: 'Weekly tuition for your child at the daycare.' },
    { id: 'dayWeeks', label: 'Weeks daycare charges per year', type: 'number', default: 52, min: 0, max: 52, step: 1, info: 'Most daycares bill all year, including holidays.' },
    { id: 'reg', label: 'Daycare registration fee', type: 'number', prefix: '$', default: 150, min: 0, step: 10, info: 'Yearly registration or supply fee.' },
    { id: 'backupDays', label: 'Backup-care days per year', type: 'number', default: 8, min: 0, step: 1, info: 'Days you need other care, such as when the daycare is closed or your child is sick.' },
    { id: 'backupCost', label: 'Backup cost per day', type: 'number', prefix: '$', default: 120, min: 0, step: 5, info: 'What a day of backup care costs you.' },
  ],
  outputs: [
    { id: 'diff', label: 'Nanny minus daycare, per year', format: 'currency', primary: true, info: 'Nanny total minus daycare total. Positive means the nanny costs more.' },
    { id: 'perMonth', label: 'Difference per month', format: 'currency', info: 'The yearly difference divided by 12.' },
    { id: 'nannyTotal', label: 'Nanny total per year', format: 'currency', info: 'Gross pay + employer payroll tax + service fee.' },
    { id: 'daycareTotal', label: 'Daycare total per year', format: 'currency', info: 'Weekly fee × weeks + registration + backup days × cost.' },
    { id: 'breakEvenRate', label: 'Break-even nanny hourly pay', format: 'currency', info: '(Daycare total − service fee) ÷ (hours × weeks × (1 + tax rate)). At this wage the two cost the same.' },
  ],
  compute: (v) => {
    const r = num(v.rate), h = num(v.hours), nw = num(v.nannyWeeks), t = num(v.taxRate), f = num(v.fee);
    const w = num(v.weekly), dw = num(v.dayWeeks), rg = num(v.reg), bd = num(v.backupDays), bc = num(v.backupCost);
    const all = [r, h, nw, t, f, w, dw, rg, bd, bc];
    if (all.some((x) => x === null)) return { diff: null };
    if (all.some((x) => (x as number) < 0)) return { diff: null, error: 'Enter zero or more for every field.' };
    const rate = r as number, hours = h as number, nWeeks = nw as number, tax = (t as number) / 100, fee = f as number;
    const weekly = w as number, dWeeks = dw as number, reg = rg as number, bDays = bd as number, bCost = bc as number;
    const gross = rate * hours * nWeeks;
    const taxAmt = gross * tax;
    const nannyTotal = gross + taxAmt + fee;
    const daycareTotal = weekly * dWeeks + reg + bDays * bCost;
    const diff = nannyTotal - daycareTotal;
    const perMonth = diff / 12;
    const denom = hours * nWeeks * (1 + tax);
    const breakEvenRate = denom > 0 ? Math.max(0, (daycareTotal - fee) / denom) : null;
    const nannyPricier = diff > 0;
    return {
      diff,
      perMonth,
      nannyTotal,
      daycareTotal,
      breakEvenRate,
      tone: nannyPricier ? 'warn' : 'good',
      badge: nannyPricier ? `Nanny costs $${fmt(diff)} more a year` : `Nanny costs $${fmt(-diff)} less a year`,
      note: nannyPricier
        ? `The nanny costs $${fmt(nannyTotal)} a year against $${fmt(daycareTotal)} for daycare, or $${fmt(perMonth)} more a month.${breakEvenRate !== null ? ` Both cost the same at about $${fmt(breakEvenRate)} an hour.` : ''} A nanny may suit you for flexibility or for several children, which this does not price.`
        : `The nanny costs $${fmt(nannyTotal)} a year against $${fmt(daycareTotal)} for daycare, or $${fmt(-perMonth)} less a month.${breakEvenRate !== null ? ` Both cost the same at about $${fmt(breakEvenRate)} an hour.` : ''} Check that the payroll tax rate matches your situation.`,
      chart: {
        type: 'bar' as const,
        title: 'Yearly cost',
        categories: ['Nanny', 'Daycare'],
        series: [{ name: 'Total per year', values: [nannyTotal, daycareTotal] }],
        format: { format: 'currency' as const },
        highlight: nannyTotal <= daycareTotal ? 0 : 1,
      },
      steps: [
        `Nanny pay = $${fmt(rate)} × ${fmt(hours, 0)} hours × ${fmt(nWeeks, 0)} weeks = $${fmt(gross)}`,
        `Payroll tax = $${fmt(gross)} × ${+(tax * 100).toFixed(3)}% = $${fmt(taxAmt)}`,
        `Nanny total = $${fmt(gross)} + $${fmt(taxAmt)} + $${fmt(fee)} = $${fmt(nannyTotal)}`,
        `Daycare total = $${fmt(weekly)} × ${fmt(dWeeks, 0)} + $${fmt(reg)} + ${fmt(bDays, 0)} × $${fmt(bCost)} = $${fmt(daycareTotal)}`,
        `Difference = $${fmt(nannyTotal)} − $${fmt(daycareTotal)} = $${fmt(diff)}, or $${fmt(perMonth)} a month`,
      ],
    };
  },
  content: {
    formula: [
      'Nanny gross = hourly pay × hours per week × paid weeks',
      'Nanny total = gross + gross × payroll tax rate + payroll service fee',
      'Daycare total = weekly fee × weeks charged + registration + backup days × backup cost',
      'Difference = nanny total − daycare total; per month = difference ÷ 12',
      'Break-even hourly pay = (daycare total − service fee) ÷ (hours × weeks × (1 + tax rate))',
    ],
    body: [
      'A nanny is paid by the hour and you are the employer, so the true yearly cost is more than the wage. This calculator adds your share of payroll tax and any payroll service fee to the nanny pay, then sets the total against daycare tuition, registration and backup care.',
      'Daycare is usually billed by the week all year, whether or not your child attends. Backup days cover closures and sick days, when you pay for other care on top of the tuition.',
      'The payroll tax rate is yours to set, because it depends on your state and on what you have paid already this year. The household employee tax calculator shows how it is built. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a nanny cost per year?', a: 'At $22 an hour for 40 hours over 52 weeks, the pay is $45,760.00. Adding 9.65% payroll tax ($4,415.84) and a $300 service fee makes $50,475.84.' },
      { q: 'How much does daycare cost per year here?', a: 'At $330 a week for 52 weeks that is $17,160.00. Add $150 registration and 8 backup days at $120 ($960.00) to reach $18,270.00.' },
      { q: 'Which is cheaper, a nanny or daycare?', a: 'With these defaults the nanny costs $32,205.84 more a year, which is $2,683.82 a month. Change any figure to see your own result.' },
      { q: 'What nanny wage would match daycare?', a: 'Take the daycare total minus the service fee and divide by hours × weeks × (1 + tax rate): ($18,270.00 − $300) ÷ (2,080 × 1.0965) = about $7.88 an hour.' },
      { q: 'Does this include a tax credit or flexible spending account?', a: 'No. Credits and dependent care accounts can lower either cost, so enter figures after any savings you expect.' },
    ],
  },
  related: ['household-employee-tax', 'childcare-vs-work', 'school-break-childcare', 'baby-first-year-cost', 'dependent-care-fsa'],
  examples: [
    // gross = 22 × 40 × 52 = 45,760; tax = 45,760 × 0.0965 = 4,415.84; nanny = 45,760 + 4,415.84 + 300 = 50,475.84
    // daycare = 330 × 52 = 17,160 + 150 + 8 × 120 = 960 -> 18,270; diff = 32,205.84; month = 2,683.82; break-even = 17,970 / (2,080 × 1.0965) = 7.879
    { values: { rate: 22, hours: 40, nannyWeeks: 52, taxRate: 9.65, fee: 300, weekly: 330, dayWeeks: 52, reg: 150, backupDays: 8, backupCost: 120 }, expect: { nannyTotal: 50475.84, daycareTotal: 18270, diff: 32205.84, perMonth: 2683.82, breakEvenRate: 7.88 }, tolerance: 0.01 },
  ],
});
