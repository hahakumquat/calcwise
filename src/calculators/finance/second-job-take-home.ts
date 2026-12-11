import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'second-job-take-home',
  title: 'Second Job Take-Home Pay Calculator',
  category: 'finance',
  description: 'See how much of a second job or side gig you actually keep after income tax, payroll tax and the cost of getting to each shift.',
  keywords: ['second job take home pay', 'second job tax calculator', 'how much will i keep from a second job', 'side job after tax', 'part time job take home'],
  updated: '2026-12-11',
  inputs: [
    { id: 'rate', label: 'Hourly pay', type: 'number', prefix: '$', default: 22, min: 0, step: 0.5, info: 'Gross pay per hour at the second job, before any tax.' },
    { id: 'hours', label: 'Hours per week', type: 'number', default: 15, min: 0, max: 100, step: 1, info: 'Hours you work at the second job in a typical week.' },
    { id: 'weeks', label: 'Weeks per year', type: 'number', default: 50, min: 0, max: 52, step: 1, info: 'Weeks you expect to work it, after time off.' },
    { id: 'taxRate', label: 'Combined marginal income tax', type: 'number', suffix: '%', default: 27, min: 0, max: 80, step: 0.5, info: 'Federal plus state tax at your top bracket. Extra income stacks on top of your main pay, so it is taxed at your highest rate, not your average one.' },
    { id: 'payrollRate', label: 'Payroll tax', type: 'number', suffix: '%', default: 7.65, min: 0, max: 30, step: 0.05, info: 'The default 7.65% is the US employee share of FICA: 6.2% Social Security plus 1.45% Medicare.' },
    { id: 'shiftCost', label: 'Extra costs per shift', type: 'number', prefix: '$', default: 8, min: 0, step: 0.5, info: 'Gas, parking, food or anything else you spend because you worked that shift.' },
    { id: 'shifts', label: 'Shifts per week', type: 'number', default: 3, min: 0, max: 21, step: 1, info: 'How many separate shifts you work each week. Used for the per-shift costs.' },
  ],
  outputs: [
    { id: 'net', label: 'Take-home per year', format: 'currency', primary: true, info: 'Gross pay minus income tax, payroll tax and extra costs.' },
    { id: 'perHour', label: 'Take-home per hour worked', format: 'currency', info: 'Take-home per year divided by the hours you work in the year.' },
    { id: 'kept', label: 'Share of gross kept', format: 'percent', precision: 1, info: 'Take-home divided by gross pay.' },
    { id: 'gross', label: 'Gross per year', format: 'currency', info: 'Hourly pay × hours per week × weeks per year.' },
    { id: 'incomeTax', label: 'Income tax', format: 'currency', info: 'Gross pay × combined marginal income tax rate.' },
    { id: 'payrollTax', label: 'Payroll tax', format: 'currency', info: 'Gross pay × payroll tax rate.' },
    { id: 'costs', label: 'Extra costs', format: 'currency', info: 'Cost per shift × shifts per week × weeks per year.' },
  ],
  compute: (v) => {
    const rate = num(v.rate);
    const hours = num(v.hours);
    const weeks = num(v.weeks);
    const taxRate = num(v.taxRate);
    const payrollRate = num(v.payrollRate);
    const shiftCost = num(v.shiftCost);
    const shifts = num(v.shifts);
    if (rate === null || hours === null || weeks === null || taxRate === null || payrollRate === null || shiftCost === null || shifts === null) return { net: null };
    if (rate < 0 || hours < 0 || weeks < 0 || taxRate < 0 || payrollRate < 0 || shiftCost < 0 || shifts < 0 || taxRate + payrollRate > 100) return { net: null };
    const gross = rate * hours * weeks;
    const incomeTax = gross * (taxRate / 100);
    const payrollTax = gross * (payrollRate / 100);
    const costs = shiftCost * shifts * weeks;
    const net = gross - incomeTax - payrollTax - costs;
    const hoursYear = hours * weeks;
    const perHour = hoursYear > 0 ? net / hoursYear : null;
    const kept = gross > 0 ? net / gross : null;
    const slices = [
      { label: 'Take-home', value: Math.max(net, 0) },
      { label: 'Income tax', value: incomeTax },
      { label: 'Payroll tax', value: payrollTax },
      { label: 'Extra costs', value: costs },
    ].filter((s) => s.value > 0);
    return {
      net,
      perHour,
      kept,
      gross,
      incomeTax,
      payrollTax,
      costs,
      tone: net <= 0 ? ('bad' as const) : kept !== null && kept >= 0.6 ? ('good' as const) : ('ok' as const),
      badge: net <= 0 ? 'Costs more than it pays' : kept !== null ? `Keep ${fmt(kept * 100, 0)}%` : 'No pay entered',
      note:
        gross > 0 && perHour !== null && kept !== null
          ? `Of $${fmt(gross, 2)} gross you keep $${fmt(net, 2)} (${fmt(kept * 100, 1)}%), which is $${fmt(perHour, 2)} for every hour you work. This is an estimate, not tax advice.`
          : 'Enter an hourly pay and hours to see what you keep.',
      chart:
        gross > 0
          ? {
              type: 'donut',
              title: 'Where the gross pay goes',
              slices,
              format: { format: 'currency' },
              centerLabel: 'Gross',
              centerValue: `$${fmt(gross)}`,
            }
          : undefined,
      steps: [
        `Gross = $${fmt(rate, 2)} × ${fmt(hours, 1)} × ${fmt(weeks)} = $${fmt(gross, 2)}`,
        `Income tax = $${fmt(gross, 2)} × ${fmt(taxRate, 1)}% = $${fmt(incomeTax, 2)}`,
        `Payroll tax = $${fmt(gross, 2)} × ${fmt(payrollRate, 2)}% = $${fmt(payrollTax, 2)}`,
        `Extra costs = $${fmt(shiftCost, 2)} × ${fmt(shifts, 1)} × ${fmt(weeks)} = $${fmt(costs, 2)}`,
        `Take-home = $${fmt(gross, 2)} − $${fmt(incomeTax, 2)} − $${fmt(payrollTax, 2)} − $${fmt(costs, 2)} = $${fmt(net, 2)}`,
      ],
    };
  },
  content: {
    formula: [
      'Gross = hourly pay × hours per week × weeks per year',
      'Take-home = gross − gross × income tax % − gross × payroll tax % − cost per shift × shifts per week × weeks',
      'Per hour = take-home ÷ (hours per week × weeks)',
    ],
    body: [
      'A second job looks great at the hourly rate on the offer letter, then shrinks once tax and the cost of getting to every shift come off. This calculator takes the rate, hours and weeks, subtracts income tax, payroll tax and your per-shift costs, and shows what is left per year and per hour.',
      'Use your marginal tax rate rather than your average one. Extra income stacks on top of your main pay, so it is taxed at your top bracket. Enter the federal and state rates combined.',
      'This is a simple estimate. Withholding on your paycheck is not the same as tax owed, because you reconcile when you file. The tool also does not apply the Social Security wage cap, which can lower payroll tax if your combined pay is very high, and it ignores credits and deductions. It is general information, not tax advice.',
    ],
    faq: [
      { q: 'Why use a marginal tax rate?', a: 'Pay from a second job is added on top of your main income, so each extra dollar is taxed at your highest bracket. Entering your top federal plus state rate gives a more realistic number than your average rate.' },
      { q: 'Is the tax withheld the same as the tax I owe?', a: 'No. Withholding is an advance payment. When you file, your actual tax is worked out on all your income, and you get a refund or owe the difference. This tool estimates the tax owed on the extra pay, not your withholding.' },
      { q: 'Does it include the Social Security wage cap?', a: 'No. Social Security tax stops above a yearly wage limit, which can matter if your combined jobs pay a lot. If you are near it, lower the payroll tax rate yourself. This is not tax advice.' },
      { q: 'What is the 7.65% payroll tax?', a: 'It is the US employee share of FICA: 6.2% for Social Security plus 1.45% for Medicare. It is an editable input, so change it if your situation differs.' },
    ],
  },
  related: ['side-hustle-goal', 'take-home-pay', 'real-hourly-wage', 'bonus-tax'],
  examples: [
    // gross 22×15×50=16,500; tax 16,500×0.27=4,455; payroll 16,500×0.0765=1,262.25; costs 8×3×50=1,200; net 16,500−4,455−1,262.25−1,200=9,582.75; per hour 9,582.75÷750=12.777; kept 9,582.75÷16,500=0.58077...
    { values: { rate: 22, hours: 15, weeks: 50, taxRate: 27, payrollRate: 7.65, shiftCost: 8, shifts: 3 }, expect: { gross: 16500, incomeTax: 4455, payrollTax: 1262.25, costs: 1200, net: 9582.75, perHour: 12.777, kept: 0.580772727 }, tolerance: 1e-6 },
    // gross 20×10×40=8,000; tax 8,000×0.22=1,760; payroll 8,000×0.0765=612; costs 5×2×40=400; net 5,228; per hour 5,228÷400=13.07; kept 5,228÷8,000=0.6535
    { values: { rate: 20, hours: 10, weeks: 40, taxRate: 22, payrollRate: 7.65, shiftCost: 5, shifts: 2 }, expect: { gross: 8000, incomeTax: 1760, payrollTax: 612, costs: 400, net: 5228, perHour: 13.07, kept: 0.6535 }, tolerance: 1e-9 },
  ],
});
