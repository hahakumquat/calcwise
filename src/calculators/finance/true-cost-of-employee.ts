import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'true-cost-of-employee',
  title: 'True Cost of an Employee Calculator',
  seoTitle: 'True Cost of an Employee Calculator',
  metaDescription: 'Find the fully loaded cost of an employee: salary plus employer payroll tax, benefits and equipment, as a yearly total, a multiplier and an hourly cost.',
  updated: '2026-11-30',
  category: 'finance',
  description: 'Add employer payroll tax, benefits and equipment to a salary to see the fully loaded yearly cost, the multiplier on salary and the cost per productive hour.',
  keywords: ['true cost of an employee', 'fully loaded cost of employee', 'cost of hiring an employee', 'employee cost calculator', 'salary multiplier'],
  inputs: [
    { id: 'salary', label: 'Annual salary', type: 'number', prefix: '$', default: 60000, min: 0, step: 1000, info: 'Gross yearly pay for the role.' },
    { id: 'taxPct', label: 'Employer payroll tax', type: 'number', suffix: '%', default: 7.65, min: 0, max: 100, step: 0.05, info: 'The employer share of Social Security and Medicare (6.2% plus 1.45% = 7.65%). It ignores the Social Security wage base and unemployment taxes, so adjust it for your case.' },
    { id: 'benefits', label: 'Benefits per year', type: 'number', prefix: '$', default: 9000, min: 0, step: 500, info: 'Employer cost of health insurance, retirement match and other benefits.' },
    { id: 'equipment', label: 'Equipment and software per year', type: 'number', prefix: '$', default: 2400, min: 0, step: 100, info: 'Laptop, licences, phone and tools averaged over a year.' },
    { id: 'hours', label: 'Paid hours per year', type: 'number', default: 2080, min: 1, step: 10, info: '2,080 is 40 hours × 52 weeks.' },
    { id: 'pto', label: 'Paid time off hours', type: 'number', default: 120, min: 0, step: 8, info: 'Vacation, holidays and sick hours that are paid but not worked.' },
  ],
  outputs: [
    { id: 'total', label: 'Total yearly cost', format: 'currency', primary: true, info: 'Salary + payroll tax + benefits + equipment.' },
    { id: 'multiplier', label: 'Multiplier on salary', format: 'number', precision: 4, suffix: '×', info: 'Total cost ÷ salary.' },
    { id: 'hourly', label: 'Loaded cost per productive hour', format: 'currency', info: 'Total cost ÷ (paid hours - paid time off hours).' },
    { id: 'payrollTax', label: 'Employer payroll tax', format: 'currency', info: 'Salary × payroll tax %.' },
    { id: 'productive', label: 'Productive hours', format: 'integer', info: 'Paid hours minus paid time off hours.' },
  ],
  compute: (v) => {
    const salary = num(v.salary), pct = num(v.taxPct), ben = num(v.benefits), eq = num(v.equipment), hours = num(v.hours), pto = num(v.pto);
    if ([salary, pct, ben, eq, hours, pto].some((x) => x === null)) return { total: null };
    if ((salary as number) <= 0) return { total: null, error: 'Enter a salary above zero.' };
    if ([pct, ben, eq, pto].some((x) => (x as number) < 0) || (hours as number) < 1) return { total: null, error: 'Enter zero or more for every value.' };
    if ((pto as number) >= (hours as number)) return { total: null, error: 'Paid time off must be less than paid hours.' };
    const payrollTax = (salary as number) * (pct as number) / 100;
    const total = (salary as number) + payrollTax + (ben as number) + (eq as number);
    const multiplier = total / (salary as number);
    const productive = (hours as number) - (pto as number);
    const hourly = total / productive;
    return {
      total, multiplier, hourly, payrollTax, productive,
      tone: 'ok',
      badge: `${fmt(multiplier, 2)}× salary`,
      note: 'Payroll tax is simplified: it ignores the wage base and unemployment taxes. Recruiting, training and office costs are not included.',
      chart: {
        type: 'donut' as const,
        title: 'What the yearly cost is made of',
        slices: [
          { label: 'Salary', value: salary as number },
          { label: 'Payroll tax', value: payrollTax },
          { label: 'Benefits', value: ben as number },
          { label: 'Equipment', value: eq as number },
        ].filter((s) => s.value > 0),
        format: CURRENCY,
        centerLabel: 'per year',
        centerValue: money(total, 0),
      },
      steps: [
        `Payroll tax = ${money(salary as number, 0)} × ${fmt(pct as number, 2)}% = ${money(payrollTax, 2)}`,
        `Total = ${money(salary as number, 0)} + ${money(payrollTax, 2)} + ${money(ben as number, 0)} + ${money(eq as number, 0)} = ${money(total, 2)}`,
        `Multiplier = ${money(total, 2)} ÷ ${money(salary as number, 0)} = ${fmt(multiplier, 4)}`,
        `Productive hours = ${fmt(hours as number)} - ${fmt(pto as number)} = ${fmt(productive)}; loaded hourly = ${money(total, 2)} ÷ ${fmt(productive)} = ${money(hourly, 2)}`,
      ],
    };
  },
  content: {
    formula: ['Payroll tax = salary × payroll tax %', 'Total = salary + payroll tax + benefits + equipment', 'Multiplier = total ÷ salary', 'Loaded hourly = total ÷ (paid hours - paid time off hours)'],
    body: [
      'An employee costs more than their salary. The employer pays its share of payroll taxes, usually benefits, and the equipment and software the person needs. Adding these gives the fully loaded cost.',
      'The default payroll rate of 7.65% is the employer share of Social Security (6.2%) and Medicare (1.45%). It is simplified: Social Security stops above a yearly wage base and unemployment taxes are not included, so change the rate to match your situation. Recruiting, training, management time and office space are also left out.',
      'The hourly figure divides by productive hours, because paid time off is paid but not worked. That is the number to compare with a freelancer or contractor rate.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['On a $60,000 salary, 7.65% payroll tax is $4,590. Adding $9,000 of benefits and $2,400 of equipment gives $75,990 a year, or 1.2665 times the salary. With 2,080 paid hours less 120 of time off, 1,960 hours are productive, so the loaded cost is $38.77 per productive hour.'] },
    ],
    faq: [
      { q: 'What is the true cost of an employee?', a: 'Salary plus employer payroll tax, benefits and equipment. With the defaults, $60,000 becomes $75,990 a year, a multiplier of 1.2665.' },
      { q: 'How is the loaded hourly cost found?', a: 'Divide the total by productive hours, which are paid hours minus paid time off. $75,990 ÷ 1,960 hours is $38.77 an hour.' },
      { q: 'Does this include everything?', a: 'No. Recruiting, training, management time, office space and unemployment taxes are not included, and the payroll rate ignores the Social Security wage base.' },
      { q: 'Why does the multiplier fall as salary rises?', a: 'Benefits and equipment are fixed dollar amounts, so they add a smaller share to a bigger salary. At $100,000 with the same $9,000 of benefits and $2,400 of equipment, payroll tax is $7,650 and the total is $119,050, a multiplier of 1.1905 instead of 1.2665.' },
    ],
    sources: [
      { label: 'Social Security Administration: contribution and benefit base', url: 'https://www.ssa.gov/oact/cola/cbb.html' },
    ],
  },
  related: ['freelance-rate', 'w2-to-contractor-rate', 'salary-to-hourly', 'raise-calculator', 'salary-needed', 'self-employment-tax', 'take-home-pay'],
  examples: [
    // tax 60000 x 0.0765 = 4590; total 60000 + 4590 + 9000 + 2400 = 75990; x = 1.26650; productive 2080 - 120 = 1960; 75990/1960 = 38.7704
    { values: { salary: 60000, taxPct: 7.65, benefits: 9000, equipment: 2400, hours: 2080, pto: 120 }, expect: { payrollTax: 4590, total: 75990, multiplier: 1.2665, productive: 1960, hourly: 38.7704 }, tolerance: 1e-4 },
  ],
});
