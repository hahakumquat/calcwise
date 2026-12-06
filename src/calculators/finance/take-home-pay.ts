import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, moneyDonut, pct } from '../../lib/helpers/finance';
import {
  asStatus,
  federalIncomeTax,
  ficaTax,
  FILING_STATUS_OPTIONS,
  LIMIT_401K,
  money,
  SS_WAGE_BASE,
  STANDARD_DEDUCTION,
  TAX_YEAR,
} from '../../lib/helpers/finance';

const PERIODS: Record<string, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12, annual: 1 };

export default defineCalculator({
  slug: 'take-home-pay',
  title: 'Take-Home Pay Calculator',
  category: 'finance',
  description: `Estimate your ${TAX_YEAR} US paycheck after federal income tax, Social Security, Medicare, state tax and 401(k) contributions.`,
  keywords: ['paycheck calculator', 'net pay', 'after-tax salary', 'take home', 'salary after tax', 'FICA', 'withholding'],
  popular: true,
  inputs: [
    { id: 'salary', label: 'Annual gross salary', type: 'number', prefix: '$', default: 85000, min: 0, step: 1000, info: 'Your yearly pay before any taxes or deductions, from your offer letter or the \'gross\' line on a pay stub.' },
    {
      id: 'frequency',
      info: 'How often you are paid. It only changes the per-paycheck figure, not the yearly total.',
      label: 'Pay frequency',
      type: 'select',
      default: 'biweekly',
      options: [
        { value: 'weekly', label: 'Weekly (52)' },
        { value: 'biweekly', label: 'Every two weeks (26)' },
        { value: 'semimonthly', label: 'Twice a month (24)' },
        { value: 'monthly', label: 'Monthly (12)' },
        { value: 'annual', label: 'Annually' },
      ],
    },
    { id: 'status', label: 'Filing status', type: 'select', default: 'single', options: FILING_STATUS_OPTIONS, info: 'The filing status you will use on your federal return. It sets your brackets and standard deduction.' },
    { id: 'k401', label: '401(k) contribution (pre-tax)', type: 'number', suffix: '% of salary', default: 5, min: 0, max: 100, step: 0.5, optional: true, info: 'The percentage of pay you put into a traditional (pre-tax) 401(k) or 403(b). Roth contributions do not lower taxes.' },
    { id: 'otherPretax', label: 'Other pre-tax deductions (per year)', type: 'number', prefix: '$', min: 0, optional: true, placeholder: '0', help: 'Health insurance premiums, HSA, FSA — these also skip Social Security and Medicare.', info: 'Yearly health, dental and vision premiums, HSA and FSA contributions taken out before tax. Your pay stub lists them.' },
    { id: 'stateRate', label: 'State income tax rate', type: 'number', suffix: '%', default: 5, min: 0, max: 20, step: 0.1, optional: true, help: 'A flat estimate. Use 0 for states without income tax.', info: 'Your approximate state income tax rate. States like Texas and Florida have none; others range up to about 13%.' },
    { id: 'localRate', label: 'Local / city income tax rate', type: 'number', suffix: '%', min: 0, max: 10, step: 0.1, optional: true, placeholder: '0', info: 'City or county income tax, if your area has one (e.g. New York City, many Ohio and Pennsylvania towns).' },
  ],
  outputs: [
    { id: 'net', label: 'Take-home pay per paycheck', format: 'currency', primary: true, info: 'Estimated money that lands in your bank account each payday after taxes and pre-tax deductions.' },
    { id: 'netAnnual', label: 'Take-home pay per year', format: 'currency', info: 'Estimated take-home pay for the whole year.' },
    { id: 'netMonthly', label: 'Take-home pay per month', format: 'currency', help: 'Yearly take-home ÷ 12.', info: 'Estimated take-home pay for an average month, the yearly figure divided by 12.' },
    { id: 'netWeekly', label: 'Take-home pay per week', format: 'currency', help: 'Yearly take-home ÷ 52.', info: 'Estimated take-home pay for an average week, the yearly figure divided by 52.' },
    { id: 'netHourly', label: 'Take-home pay per hour', format: 'currency', help: 'Yearly take-home ÷ 2,080 hours (40-hour weeks).', info: 'Yearly take-home divided by 2,080 hours, which assumes 40 hours a week for 52 weeks.' },
    { id: 'federal', label: 'Federal income tax (year)', format: 'currency', info: 'Estimated federal income tax for the year after the standard deduction and pre-tax contributions.' },
    { id: 'socialSecurity', label: 'Social Security (year)', format: 'currency', info: '6.2% of wages up to the yearly wage base. Pre-tax 401(k) money is still taxed.' },
    { id: 'medicare', label: 'Medicare (year)', format: 'currency', info: '1.45% of all wages, plus 0.9% on wages above the Additional Medicare Tax threshold.' },
    { id: 'state', label: 'State & local tax (year)', format: 'currency', info: 'Estimated state and local income tax at the flat rates you entered.' },
    { id: 'retirement', label: '401(k) contribution (year)', format: 'currency', info: 'Your yearly pre-tax 401(k) contribution, capped at the IRS limit.' },
    { id: 'effectiveRate', label: 'Total tax rate', format: 'percent', precision: 2, help: 'All taxes ÷ gross salary.', info: 'All income and payroll taxes divided by gross salary — your overall tax share.' },
    { id: 'marginal', label: 'Federal marginal rate', format: 'percent', precision: 0, info: 'The federal rate on your next dollar of taxable income, i.e. your top bracket.' },
  ],
  compute: (v) => {
    const gross = num(v.salary);
    if (gross === null || gross < 0) return { net: null };
    const status = asStatus(v.status);
    const periods = PERIODS[String(v.frequency)] ?? 26;
    const k401Pct = num(v.k401) ?? 0;
    const other = num(v.otherPretax) ?? 0;
    if (k401Pct < 0 || other < 0) return { net: null };
    let retirement = (gross * k401Pct) / 100;
    const capped = retirement > LIMIT_401K;
    if (capped) retirement = LIMIT_401K;
    if (retirement + other > gross) return { net: null, error: 'Pre-tax deductions are larger than the salary.' };
    const stdDed = STANDARD_DEDUCTION[status];
    const taxable = Math.max(0, gross - retirement - other - stdDed);
    const fed = federalIncomeTax(taxable, status);
    const ficaWages = gross - other; // 401(k) deferrals are still subject to FICA; cafeteria-plan deductions are not
    const fica = ficaTax(ficaWages, status);
    const stateWages = gross - retirement - other;
    const state = (stateWages * ((num(v.stateRate) ?? 0) + (num(v.localRate) ?? 0))) / 100;
    const taxes = fed.tax + fica.socialSecurity + fica.medicare + state;
    const netAnnual = gross - retirement - other - taxes;
    return {
      net: netAnnual / periods,
      netAnnual,
      netMonthly: netAnnual / 12,
      netWeekly: netAnnual / 52,
      netHourly: netAnnual / 2080,
      federal: fed.tax,
      socialSecurity: fica.socialSecurity,
      medicare: fica.medicare,
      state,
      retirement,
      effectiveRate: gross > 0 ? taxes / gross : 0,
      marginal: fed.marginal,
      chart: [moneyDonut('Where your gross pay goes', [{ label: 'Take-home pay', value: netAnnual }, { label: 'Federal income tax', value: fed.tax }, { label: 'Social Security', value: fica.socialSecurity }, { label: 'Medicare', value: fica.medicare }, { label: 'State & local tax', value: state }, { label: '401(k)', value: retirement }, { label: 'Other pre-tax', value: other }], pct(gross > 0 ? netAnnual / gross : 0, 0), 'take-home'), ...(fed.slices.length ? [{ type: 'bar', title: 'Federal tax by bracket', categories: fed.slices.map((s) => pct(s.rate, 0)), series: [{ name: 'Tax', values: fed.slices.map((s) => s.tax) }], format: CURRENCY } as ChartSpec] : [])],
      steps: [
        `Federal taxable income = ${money(gross, 0)} − ${money(retirement, 0)} 401(k) − ${money(other, 0)} other − ${money(stdDed, 0)} standard deduction = ${money(taxable, 0)}`,
        `Federal tax (${TAX_YEAR} brackets) = ${money(fed.tax)}`,
        `Social Security = 6.2% × ${money(Math.min(ficaWages, SS_WAGE_BASE), 0)} = ${money(fica.socialSecurity)}; Medicare = ${money(fica.medicare)}`,
        `State & local = ${money(stateWages, 0)} × ${(num(v.stateRate) ?? 0) + (num(v.localRate) ?? 0)}% = ${money(state)}`,
        `Take-home = ${money(netAnnual)} a year ÷ ${periods} = ${money(netAnnual / periods)} per paycheck`,
      ],
      note: capped
        ? `Your 401(k) contribution was capped at the ${TAX_YEAR} limit of ${money(LIMIT_401K, 0)}. Estimate only — not tax advice.`
        : `Estimate for tax year ${TAX_YEAR} using the standard deduction — not tax advice. Your actual withholding depends on your W-4.`,
    };
  },
  content: {
    formula: [
      'Take-home = gross − pre-tax deductions − federal tax − Social Security − Medicare − state tax',
      'Federal taxable income = gross − 401(k) − other pre-tax − standard deduction',
      `Social Security = 6.2% of wages up to ${money(SS_WAGE_BASE, 0)}; Medicare = 1.45% (+0.9% above $200k single / $250k joint)`,
    ],
    body: [
      `This calculator estimates your take-home pay for tax year ${TAX_YEAR} using the IRS's ${TAX_YEAR} federal brackets and standard deductions (${money(STANDARD_DEDUCTION.single, 0)} single, ${money(STANDARD_DEDUCTION.mfj, 0)} married filing jointly, ${money(STANDARD_DEDUCTION.hoh, 0)} head of household). It is an estimate, not tax advice, and it works out your annual tax liability rather than copying your employer's withholding tables.`,
      `Payroll taxes are separate from income tax. Social Security takes 6.2% of wages up to the ${TAX_YEAR} wage base of ${money(SS_WAGE_BASE, 0)}, and Medicare takes 1.45% of all wages, plus an extra 0.9% on wages above $200,000 (single) or $250,000 (married filing jointly, combined).`,
      'Traditional 401(k) contributions lower your federal and most state income tax, but not Social Security or Medicare. Health insurance premiums, HSA and FSA contributions taken through a cafeteria plan lower all of them, which is why they are entered separately.',
      'State tax is modeled as one flat rate on wages after pre-tax deductions. Most states have their own brackets and deductions, so use your state\'s effective rate for a closer estimate. Credits (such as the child tax credit), itemized deductions and the newer deductions for tips, overtime or seniors are not included.',
      'Worked example with the default inputs: $85,000 salary, single, paid every two weeks, 5% to a traditional 401(k) and 5% state tax. The 401(k) takes $4,250. Federal tax is $8,935, Social Security $5,270, Medicare $1,232.50 and state tax $4,037.50, so take-home is 85,000 − 4,250 − 8,935 − 5,270 − 1,232.50 − 4,037.50 = $61,275 a year. Divided by 26 paychecks, that is $2,356.73 each, or $5,106.25 a month.',
      'Next step: to see what a pre-tax contribution really costs your paycheck, use the pre-tax contribution cost calculator. For a pay raise or bonus, try the bonus tax calculator, and to turn a salary into an hourly rate, use the salary to hourly calculator.',
    ],
    faq: [
      { q: 'What do the default inputs give?', a: 'An $85,000 salary, single, biweekly, with a 5% 401(k) and 5% state tax comes to $61,275 a year, or $2,356.73 per paycheck. The total tax rate is 22.91% of gross pay once you count federal, Social Security, Medicare and state tax together.' },
      { q: 'How much does state tax change my take-home pay?', a: 'On an $85,000 salary with a 5% 401(k), moving from a 5% state rate to 0% raises take-home from $61,275 to $65,312.50 a year, or from $2,356.73 to $2,512.02 per biweekly paycheck. The difference is the $4,037.50 of state tax. Federal tax and payroll tax stay the same.' },
      { q: 'How does filing jointly change the estimate?', a: 'The standard deduction is larger and the brackets are wider, so federal tax falls. At $85,000 with a 5% 401(k) and 5% state tax, married filing jointly gives federal tax of $5,330 instead of $8,935 and take-home of $64,880 a year ($2,495.38 biweekly). This treats $85,000 as the only household income; a second earner would change it.' },
      { q: 'Why is my real paycheck different?', a: 'Employers withhold using IRS tables and your W-4 choices, which spread tax evenly across paychecks and may not match your final liability exactly. Benefits deductions, local taxes, and state-specific rules also change the number.' },
      { q: 'What is my marginal tax rate?', a: 'It is the federal rate on your next dollar of taxable income. Only income inside each bracket is taxed at that bracket\'s rate, so a raise never lowers your take-home pay.' },
      { q: 'Does contributing to a 401(k) reduce my paycheck by the full amount?', a: 'No. Traditional contributions are made before income tax, so the drop in take-home pay is smaller than the amount contributed. With the default inputs ($85,000, single, biweekly, 5% state tax), raising the 401(k) from 0% to 5% moves $163.46 into the plan each paycheck, but take-home pay falls only from $2,476.06 to $2,356.73, a drop of $119.33 (about 73%). The difference is federal and state tax you do not pay on that money.' },
      { q: 'How much of an $85,000 salary do I actually keep?', a: 'With a 5% 401(k), single filing, 5% flat state tax and no other deductions, the estimate is $61,275 a year, or $2,356.73 every two weeks. Federal tax is $8,935, Social Security $5,270, Medicare $1,232.50 and state tax $4,037.50. Change the state rate and filing status to see your own numbers.' },
      { q: 'Why do Social Security and Medicare ignore my 401(k)?', a: 'Traditional 401(k) deferrals are still wages for FICA, so the calculator charges Social Security and Medicare on your salary minus only the other pre-tax deductions you enter (premiums, HSA, FSA). Those cafeteria-plan items do reduce FICA wages. Social Security stops once wages reach the annual wage base, so higher earners see a bigger share of each paycheck come back late in the year.' },
      { q: 'Does a higher salary always mean a higher total tax rate?', a: 'Generally yes, because brackets are progressive. At a $50,000 salary with no 401(k) and 5% state tax, the calculator gives a total tax rate of 20.29% and take-home of $39,855 a year; at $120,000 it gives 27.29% and $87,250. A raise never lowers take-home pay, because only the extra income is taxed at the higher rate.' },
      { q: 'Why does my first paycheck in January look different?', a: 'Payroll taxes and 401(k) percentages start fresh each year, and a new job, raise or W-4 change can shift withholding at the same time. Social Security tax also stops once your wages pass the annual wage base, so people near or above it see paychecks grow later in the year. See the Social Security wage base paycheck bump calculator for when that happens.' },
      { q: 'Is a Roth 401(k) different from a traditional one for take-home pay?', a: 'Yes. Roth contributions are made after income tax, so they do not reduce your federal or state tax and your paycheck drops by the full amount. A traditional contribution lowers tax now, so take-home falls by less. The pre-tax contribution cost calculator shows the difference for your numbers.' },
      { q: 'Why is tax withheld from a bonus so high?', a: 'Employers often withhold bonuses at a flat 22% federal rate plus payroll taxes, which can be higher than your usual rate. It is withholding, not extra tax, and any excess comes back when you file. The bonus tax calculator estimates the check you will see.' },
      { q: 'What is my hourly take-home pay?', a: 'The calculator divides yearly take-home by 2,080 hours (40 hours a week for 52 weeks). With the default inputs that is $61,275 ÷ 2,080 = $29.46 an hour, against $40.87 an hour gross. Your own hours will change this, so divide by the hours you actually work.' },
    ],
  },
  related: ['ss-wage-base-paycheck-bump', 'pretax-contribution-cost', 'income-tax', 'bonus-tax', 'hsa-fsa-savings', 'salary-to-hourly', 'retirement', 'rsu-tax', 'home-affordability', 'rent-affordability', 'fire-number', 'tax-refund-estimator'],
  examples: [
    {
      values: { salary: 85000, frequency: 'biweekly', status: 'single', k401: 5, otherPretax: null, stateRate: 5, localRate: null },
      expect: { netMonthly: 5106.25, netWeekly: 1178.365385, netHourly: 29.459135, federal: 8935, socialSecurity: 5270, medicare: 1232.5, state: 4037.5, netAnnual: 61275, net: 2356.730769, marginal: 0.22 },
    },
    {
      values: { salary: 250000, frequency: 'monthly', status: 'single', k401: 0, otherPretax: 0, stateRate: 0, localRate: 0 },
      expect: { socialSecurity: 11439, medicare: 4075, federal: 51304 },
      tolerance: 1e-9,
    },
    // No 401(k): federal 9,870, state 85,000 x 5% = 4,250; 85,000 - 9,870 - 5,270 - 1,232.50 - 4,250 = 64,377.50; / 26 = 2,476.06
    {
      values: { salary: 85000, frequency: 'biweekly', status: 'single', k401: 0, otherPretax: null, stateRate: 5, localRate: null },
      expect: { federal: 9870, state: 4250, netAnnual: 64377.5, net: 2476.057692 },
      tolerance: 1e-6,
    },
    // Married filing jointly, 5% 401(k), 5% state (4,037.50): federal 5,330; 85,000 - 4,250 - 5,330 - 5,270 - 1,232.50 - 4,037.50 = 64,880; / 26 = 2,495.38
    {
      values: { salary: 85000, frequency: 'biweekly', status: 'mfj', k401: 5, otherPretax: null, stateRate: 5, localRate: null },
      expect: { federal: 5330, netAnnual: 64880, net: 2495.384615, marginal: 0.12 },
      tolerance: 1e-6,
    },
  ],
});
