import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, moneyDonut } from '../../lib/helpers/finance';
import { CATCHUP_401K, LIMIT_401K, money, TAX_YEAR } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'retirement',
  title: 'Retirement Calculator',
  category: 'finance',
  description: 'Project your 401(k) balance at retirement from your contributions, employer match, salary growth and investment return.',
  keywords: ['401k calculator', 'retirement savings', 'employer match', 'nest egg', '403b', 'retirement planning', '4% rule'],
  popular: true,
  inputs: [
    { id: 'age', label: 'Current age', type: 'number', suffix: 'years', default: 30, min: 0, max: 100, step: 1, info: 'Your age today, in whole years.' },
    { id: 'retireAge', label: 'Retirement age', type: 'number', suffix: 'years', default: 65, min: 0, max: 100, step: 1, info: 'The age you plan to stop working and start drawing on savings.' },
    { id: 'balance', label: 'Current balance', type: 'number', prefix: '$', default: 25000, min: 0, info: 'What is already in your 401(k) or similar account. Check your plan website or latest statement.' },
    { id: 'salary', label: 'Annual salary', type: 'number', prefix: '$', default: 75000, min: 0, step: 1000, info: 'Your current yearly salary before taxes, used to work out contributions.' },
    { id: 'contribution', label: 'Your contribution', type: 'number', suffix: '% of salary', default: 10, min: 0, max: 100, step: 0.5, info: 'The share of each paycheck you put into the plan. Shown on your payroll or plan enrollment page.' },
    { id: 'match', label: 'Employer match', type: 'number', suffix: '% of your contribution', default: 50, min: 0, step: 5, optional: true, info: 'How much your employer adds per dollar you contribute, e.g. 50 for a 50% match. Your benefits summary lists it.' },
    { id: 'matchLimit', label: 'Match applies up to', type: 'number', suffix: '% of salary', default: 6, min: 0, step: 0.5, optional: true, info: 'The maximum share of salary the employer will match, e.g. 6 for \'up to 6% of pay\'.' },
    { id: 'salaryGrowth', label: 'Annual raise', type: 'number', suffix: '%', default: 2, min: 0, step: 0.5, optional: true, info: 'Average yearly raise you expect. 2–3% roughly tracks inflation.' },
    { id: 'returnRate', label: 'Annual return', type: 'number', suffix: '%', default: 7, step: 0.1, info: 'Average yearly investment return you expect before retirement. 5–7% is a common planning range.' },
    { id: 'withdrawal', label: 'Withdrawal rate in retirement', type: 'number', suffix: '%', default: 4, min: 0, step: 0.1, optional: true, info: 'The share of the balance you plan to withdraw in your first retirement year. 4% is the well-known rule of thumb.' },
    { id: 'inflation', label: 'Inflation', type: 'number', suffix: '% per year', default: 0, min: 0, step: 0.1, optional: true, info: 'Expected yearly inflation. Leave at 0 to see future dollars only; enter about 2.5 to also see today\'s-dollar values.' },
    { id: 'ssMonthly', label: 'Expected Social Security', type: 'number', prefix: '$', suffix: '/ month', default: 0, min: 0, step: 50, optional: true, info: 'Your estimated monthly benefit in today\'s dollars at your claiming age. Read it from your own my Social Security statement at ssa.gov; this calculator does not estimate it. Leave at 0 to ignore Social Security. It is grown with the inflation rate above.' },
  ],
  outputs: [
    { id: 'total', label: 'Balance at retirement', format: 'currency', precision: 0, primary: true, info: 'Projected account balance on your retirement date, in future dollars.' },
    { id: 'yourContributions', label: 'Your contributions', format: 'currency', precision: 0, info: 'The total you put in from your paychecks, after any IRS limit caps.' },
    { id: 'employerContributions', label: 'Employer match', format: 'currency', precision: 0, info: 'The total your employer adds through matching — effectively free money.' },
    { id: 'growth', label: 'Investment growth', format: 'currency', precision: 0, info: 'Investment earnings on top of everything contributed.' },
    { id: 'income', label: 'Estimated annual retirement income', format: 'currency', precision: 0, info: 'A rough first-year income from the balance using your withdrawal rate, before taxes.' },
    { id: 'ssIncome', label: 'Social Security per year at retirement', format: 'currency', precision: 0, info: 'Monthly benefit × 12, grown by your inflation rate until retirement. Shown only when you enter a benefit.' },
    { id: 'totalIncome', label: 'Portfolio plus Social Security per year', format: 'currency', precision: 0, info: 'Portfolio income + Social Security, before taxes. Shown only when you enter a benefit.' },
    { id: 'replacement', label: 'Share of final salary replaced', format: 'percent', precision: 1, info: 'Total yearly income ÷ your projected final-year salary (current salary grown by your raise). Shown only when you enter a benefit.' },
    { id: 'portfolioReplacement', label: 'Share replaced by the portfolio alone', format: 'percent', precision: 1, info: 'Portfolio income ÷ your projected final-year salary.' },
    { id: 'totalReal', label: 'Balance in today\'s dollars', format: 'currency', precision: 0, info: 'The balance at retirement divided by (1 + inflation) for each year until you retire. Equals the nominal balance when inflation is 0.' },
    { id: 'incomePerMonthReal', label: 'Monthly income in today\'s dollars', format: 'currency', precision: 0, info: 'The annual retirement income (balance × your withdrawal rate) divided by 12, then adjusted for inflation to today\'s dollars.' },
  ],
  compute: (v) => {
    const age = num(v.age);
    const retireAge = num(v.retireAge);
    const balance0 = num(v.balance) ?? 0;
    const salary0 = num(v.salary);
    const c = num(v.contribution);
    const R = num(v.returnRate);
    if (age === null || retireAge === null || salary0 === null || c === null || R === null) return { total: null };
    if (salary0 < 0 || c < 0 || balance0 < 0 || R <= -100) return { total: null };
    const years = Math.round(retireAge - age);
    if (years <= 0) return { total: null, error: 'Retirement age must be greater than your current age.' };
    const matchRate = (num(v.match) ?? 0) / 100;
    const matchCap = (num(v.matchLimit) ?? 0) / 100;
    const g = (num(v.salaryGrowth) ?? 0) / 100;
    const r = R / 100;
    let balance = balance0;
    let salary = salary0;
    let mine = 0;
    let employer = 0;
    let capped = false;
    let firstYou = 0;
    let firstMatch = 0;
    const ages = [age];
    const sYou = [balance0];
    const sEmp = [0];
    const sGrowth = [0];
    for (let i = 0; i < years; i++) {
      const limit = LIMIT_401K + (age + i >= 50 ? CATCHUP_401K : 0);
      let employee = (salary * c) / 100;
      if (employee > limit) {
        employee = limit;
        capped = true;
      }
      const match = matchRate * Math.min(employee, salary * matchCap);
      balance = balance * (1 + r) + employee + match; // contributions credited at year end
      if (i === 0) {
        firstYou = employee;
        firstMatch = match;
      }
      mine += employee;
      employer += match;
      salary *= 1 + g;
      ages.push(age + i + 1);
      sYou.push(balance0 + mine);
      sEmp.push(employer);
      sGrowth.push(Math.max(0, balance - balance0 - mine - employer));
    }
    const income = (balance * (num(v.withdrawal) ?? 0)) / 100;
    const infl = num(v.inflation) ?? 0;
    if (infl <= -100) return { total: null };
    const deflator = (1 + infl / 100) ** years;
    const totalReal = balance / deflator;
    const ssMonthly = num(v.ssMonthly) ?? 0;
    if (ssMonthly < 0) return { total: null, error: 'Social Security cannot be negative.' };
    const finalSalary = salary0 * (1 + g) ** years;
    const ssYear = ssMonthly * 12 * (1 + infl / 100) ** years;
    const totalIncome = income + ssYear;
    const portfolioReplacement = finalSalary > 0 ? income / finalSalary : null;
    const replacement = ssMonthly > 0 && finalSalary > 0 ? totalIncome / finalSalary : null;
    const incomePerMonthReal = income / 12 / deflator;
    return {
      total: balance,
      yourContributions: mine,
      employerContributions: employer,
      growth: balance - balance0 - mine - employer,
      income,
      ssIncome: ssMonthly > 0 ? ssYear : null,
      totalIncome: ssMonthly > 0 ? totalIncome : null,
      replacement,
      portfolioReplacement,
      totalReal,
      incomePerMonthReal,
      chart: [{ type: 'area', title: 'Balance by age', x: ages, xLabel: 'Age', yFormat: CURRENCY, stacked: true, series: [{ name: 'Your money', values: sYou }, { name: 'Employer match', values: sEmp }, { name: 'Growth', values: sGrowth }] }, moneyDonut('At retirement', [{ label: 'Your money', value: balance0 + mine }, { label: 'Employer match', value: employer }, { label: 'Growth', value: Math.max(0, balance - balance0 - mine - employer) }])],
      steps: [
        `${years} years of contributions, growing ${R}% a year`,
        `Year 1: you put in ${money(firstYou)}, your employer adds ${money(firstMatch)}`,
        `Each year: balance = balance × (1 + ${R}%) + contributions; salary rises ${g * 100}%`,
        `Retirement income ≈ ${money(balance, 0)} × ${num(v.withdrawal) ?? 0}% = ${money(income, 0)} a year`,
        ...(ssMonthly > 0 ? [`Social Security = ${money(ssMonthly, 0)} × 12 × ${(1 + infl / 100) ** years === 1 ? '1' : ((1 + infl / 100) ** years).toFixed(4)} = ${money(ssYear, 0)} a year; with the portfolio ${money(totalIncome, 0)}, which is ${(totalIncome / finalSalary * 100).toFixed(1)}% of a ${money(finalSalary, 0)} final salary`] : []),
        `In today's dollars (${infl}% inflation for ${years} years): ${money(balance, 0)} ÷ ${deflator.toFixed(4)} = ${money(totalReal, 0)}, and ${money(income, 0)} ÷ 12 ÷ ${deflator.toFixed(4)} = ${money(incomePerMonthReal, 0)} a month`,
      ],
      note: capped
        ? `Your contribution was capped at the ${TAX_YEAR} IRS limit (${money(LIMIT_401K, 0)}, or ${money(LIMIT_401K + CATCHUP_401K, 0)} from age 50) in some years. Limits usually rise with inflation, so this is conservative.`
        : `Your balance is projected in future dollars. At 2.5% inflation, ${money(balance, 0)} in ${years} years buys about what ${money(balance / 1.025 ** years, 0)} buys today.`,
    };
  },
  content: {
    formula: [
      'Each year: B = B × (1 + r) + your contribution + match',
      'Match = match % × min(your contribution, match limit % × salary)',
      'Income ≈ final balance × withdrawal rate (a yearly figure; the monthly line divides it by 12)',
      'Final salary = salary × (1 + raise) ^ years; Social Security per year = monthly benefit × 12 × (1 + inflation) ^ years',
      'Share of salary replaced = (portfolio income + Social Security) ÷ final salary',
      "Today's dollars = future amount ÷ (1 + inflation) ^ years to retirement",
    ],
    sections: [
      {
        heading: 'Worked example with the default numbers',
        paragraphs: [
          'A 30-year-old earning $75,000 with $25,000 already saved contributes 10% of pay ($7,500 in year 1), and the employer adds a 50% match on the first 6% ($2,250). With a 2% yearly raise and a 7% return, 35 years of this grows to about $1,958,869 at 65. Of that, roughly $374,959 is your own money, $112,488 is employer match and $1,446,423 is investment growth.',
          'At a 4% withdrawal rate that balance supports about $78,355 a year before tax. Enter 2.5% inflation and the same figures read about $825,411 and $2,751 a month in today\'s dollars, which is the fairer way to judge whether it is enough.',
        ],
      },
    ],
    body: [
      'This calculator projects a 401(k), 403(b) or similar workplace plan year by year. Each year you contribute a percentage of your salary, your employer adds its match, the whole balance earns the assumed return, and your salary rises by the raise you enter. Contributions are credited at the end of each year, which keeps the estimate slightly conservative.',
      `Employee contributions are capped at the ${TAX_YEAR} IRS elective-deferral limit of ${money(LIMIT_401K, 0)}, plus a ${money(CATCHUP_401K, 0)} catch-up from age 50. Workers aged 60–63 may be allowed a larger catch-up, and the limits rise with inflation in most years, so high savers may be able to put in more than shown.`,
      'A typical match is "50% of what you contribute, up to 6% of salary", which is worth 3% of pay. Contributing at least enough to get the full match is one of the highest-return moves available, because the match is an instant return on your money.',
      'The retirement income line uses a withdrawal rate. The well-known "4% rule" comes from research suggesting that withdrawing 4% of a balanced portfolio in the first year, then adjusting for inflation, has historically lasted about 30 years. It is a rule of thumb, not a guarantee.',
    ],
    faq: [
      { q: 'How does Social Security change the result?', a: 'Enter your estimated monthly benefit in today\'s dollars, from your my Social Security statement at ssa.gov. The calculator grows it by the inflation rate, adds it to portfolio income and divides by your projected final salary. With the defaults and $2,000 a month, income is $78,355 + $24,000 = $102,355 a year, about 68.2% of a $149,992 final salary, against 52.2% for the portfolio alone. Inflation is 0 in that example; with inflation entered, the benefit grows with it.' },
      { q: 'Does the calculator estimate my Social Security benefit?', a: 'No. Benefits depend on your earnings record and the age you claim, so enter the figure from your own statement. Leave it at 0 to see the portfolio alone. Benefits may also be taxed and could change in future law, so treat the result as a rough guide.' },
      { q: 'How much do I need to retire?', a: 'A common estimate is 25 times the yearly spending your portfolio must cover (the inverse of the 4% rule). Subtract expected Social Security and pensions from your spending first.' },
      { q: 'Is the result in today\'s dollars?', a: 'The main balance is in future dollars. Enter an inflation rate and the calculator also shows the balance and monthly income in today\'s dollars. With inflation left at 0, the two are the same.' },
      { q: 'Is a big future number misleading?', a: 'It can be. A balance of $1,000,000 in 30 years sounds large, but at 3% inflation prices roughly 2.43 times higher by then, so it buys what about $411,987 buys today. Today\'s dollars show what the money can actually buy, which is the fairer way to judge whether it is enough.' },
      { q: 'What withdrawal rate does the income figure use?', a: 'The annual income is your final balance times the withdrawal rate you enter, 4% by default, before taxes. The monthly figure divides that by 12 and adjusts for inflation. To test other rates, try the safe withdrawal rate calculator.' },
      { q: 'What if I start saving late?', a: 'You have fewer years of growth, so the final balance is lower and each extra year of saving matters more. Try a higher contribution or a later retirement age to see the effect. The coast FIRE calculator shows how much you would need saved now to stop adding and still reach your goal.' },
      { q: 'How much does the employer match add over a career?', a: 'With the default inputs the match adds $2,250 in the first year and about $112,488 over 35 years, before growth. Because it also compounds, the match is a large part of the final balance, which is why getting the full match comes first.' },
      { q: 'What return should I use?', a: 'Many planners use 5–7% for a stock-heavy portfolio and lower for one with more bonds. Small changes compound over decades, so try a few values to see the range.' },
    ],
  },
  related: ['investment', 'compound-interest', 'take-home-pay', 'net-worth', 'inflation', 'safe-withdrawal-rate', 'coast-fire'],
  examples: [
    {
      // Defaults with 0% inflation, $2,000/month Social Security.
      // final salary = 75000 x 1.02^35 = 149,991.72; SS = 24,000; total = 78,354.78 + 24,000 = 102,354.78;
      // replacement = 0.6824; portfolio alone = 78,354.78 / 149,991.72 = 0.5224. (python-checked)
      values: { age: 30, retireAge: 65, balance: 25000, salary: 75000, contribution: 10, match: 50, matchLimit: 6, salaryGrowth: 2, returnRate: 7, withdrawal: 4, inflation: 0, ssMonthly: 2000 },
      expect: { total: 1958869.46, income: 78354.78, ssIncome: 24000, totalIncome: 102354.78, replacement: 0.6824, portfolioReplacement: 0.5224 },
      tolerance: 0.01,
    },
    {
      // Defaults: 35 years, 7% return, 2% raises, 10% + 50% match up to 6%. Python-checked year by year.
      values: { age: 30, retireAge: 65, balance: 25000, salary: 75000, contribution: 10, match: 50, matchLimit: 6, salaryGrowth: 2, returnRate: 7, withdrawal: 4, inflation: 2.5 },
      expect: { total: 1958869.46, yourContributions: 374958.58, employerContributions: 112487.57, income: 78354.78, totalReal: 825410.91 },
      tolerance: 0.01,
    },
    {
      values: { age: 64, retireAge: 65, balance: 100000, salary: 100000, contribution: 10, match: 50, matchLimit: 6, salaryGrowth: 0, returnRate: 5, withdrawal: 4 },
      expect: { total: 118000, employerContributions: 3000, income: 4720, growth: 5000 },
    },
    {
      // 1 year, 3% inflation: 118000 / 1.03 = 114563.11; 4720 / 12 / 1.03 = 381.88
      values: { age: 64, retireAge: 65, balance: 100000, salary: 100000, contribution: 10, match: 50, matchLimit: 6, salaryGrowth: 0, returnRate: 5, withdrawal: 4, inflation: 3 },
      expect: { total: 118000, totalReal: 114563.1067961165, incomePerMonthReal: 381.87702265372167 },
    },
    {
      values: { age: 40, retireAge: 42, balance: 0, salary: 50000, contribution: 10, match: 100, matchLimit: 4, salaryGrowth: 10, returnRate: 10, withdrawal: 4 },
      expect: { total: 15400, yourContributions: 10500, employerContributions: 4200 },
    },
    {
      values: { age: 40, retireAge: 41, balance: 0, salary: 300000, contribution: 20, match: 0, matchLimit: 0, salaryGrowth: 0, returnRate: 7, withdrawal: 4 },
      expect: { total: 24500 },
    },
  ],
});
