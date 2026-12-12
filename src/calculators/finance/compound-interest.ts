import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { growthCharts, monthIdx, yr } from '../../lib/helpers/finance';
import { money, pct, toMonths, YEAR_S } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'compound-interest',
  title: 'Compound Interest Calculator',
  category: 'finance',
  description: 'See how savings grow with compound interest and regular monthly contributions, at any compounding frequency.',
  keywords: ['compound interest', 'interest on interest', 'savings growth', 'future value', 'APY', 'compounding'],
  popular: true,
  inputs: [
    { id: 'principal', label: 'Initial deposit', type: 'number', prefix: '$', default: 10000, min: 0, info: 'The money you start with today. Use 0 if you are starting from scratch.' },
    { id: 'contribution', label: 'Monthly contribution', type: 'number', prefix: '$', default: 200, min: 0, optional: true, info: 'How much you add each month (at the start or end, see Deposit timing). Leave blank for a one-time deposit.' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', suffix: '%', default: 7, step: 0.1, info: 'The yearly interest rate or expected return before compounding. High-yield savings pay roughly 3–5%; stock markets have averaged more but vary.' },
    {
      id: 'frequency',
      info: 'How often interest is added to the balance. Savings accounts usually compound daily or monthly.',
      label: 'Compounding',
      type: 'select',
      default: '12',
      options: [
        { value: '1', label: 'Annually' },
        { value: '2', label: 'Semiannually' },
        { value: '4', label: 'Quarterly' },
        { value: '12', label: 'Monthly' },
        { value: '365', label: 'Daily' },
        { value: 'continuous', label: 'Continuously' },
      ],
    },
    {
      id: 'timing',
      label: 'Deposit timing',
      type: 'select',
      default: 'end',
      info: 'End of month: each deposit is made after that month\'s interest. Start of month: each deposit earns one extra month of interest.',
      options: [
        { value: 'end', label: 'End of each month' },
        { value: 'start', label: 'Start of each month' },
      ],
    },
    { id: 'inflation', label: 'Inflation %/yr', type: 'number', suffix: '%', default: 0, step: 0.1, optional: true, info: 'Expected yearly price inflation. Leave at 0 to ignore it; 2–3% is a common long-run assumption. Used to show the result in today\'s dollars.' },
    { id: 'time', label: 'Time', type: 'number', unit: 'time', units: ['yr', 'mo'], defaultUnit: 'yr', default: 10, min: 0, info: 'How long the money grows.' },
  ],
  outputs: [
    { id: 'futureValue', label: 'Future value', format: 'currency', primary: true, info: 'What the balance will be at the end, including all deposits and interest.' },
    { id: 'totalContributions', label: 'Total deposits', format: 'currency', info: 'Your starting deposit plus every monthly contribution — the money you actually put in.' },
    { id: 'totalInterest', label: 'Interest earned', format: 'currency', info: 'Growth from interest alone: the future value minus everything you deposited.' },
    { id: 'realValue', label: 'Value in today\'s dollars', format: 'currency', info: 'The future value divided by (1 + inflation)^years: what the final balance could buy in today\'s money. Equals the future value when inflation is 0.' },
    { id: 'interestShare', label: 'Share of balance that is interest', format: 'percent', precision: 1, info: 'Interest earned divided by the future value.' },
    { id: 'effectiveRate', label: 'Effective annual rate (APY)', format: 'percent', precision: 3, info: 'The true yearly growth rate once compounding is included, also called APY.' },
  ],
  compute: (v) => {
    const P = num(v.principal) ?? 0;
    const C = num(v.contribution) ?? 0;
    const rate = num(v.rate);
    const timeS = num(v.time);
    if (rate === null || timeS === null || P < 0 || C < 0 || rate <= -100) return { futureValue: null };
    const n = toMonths(timeS);
    if (n <= 0) return { futureValue: null, error: 'Enter a time of at least one month.' };
    const infl = num(v.inflation) ?? 0;
    if (infl <= -100) return { futureValue: null };
    const r = rate / 100;
    const k = v.frequency === 'continuous' ? Infinity : Number(v.frequency) || 12;
    // Growth factor per month, consistent with the chosen compounding frequency.
    const g = k === Infinity ? Math.exp(r / 12) : (1 + r / k) ** (k / 12);
    const effectiveRate = g ** 12 - 1;
    const growth = g ** n;
    const fvPrincipal = P * growth;
    const start = v.timing === 'start';
    // Annuity due: every deposit earns one extra month, so FV(due) = FV(ordinary) x g.
    const fvContrib = (g === 1 ? C * n : (C * (growth - 1)) / (g - 1)) * (start ? g : 1);
    const futureValue = fvPrincipal + fvContrib;
    const totalContributions = P + C * n;
    const idx = monthIdx(n);
    const bal = idx.map((m) => P * g ** m + (g === 1 ? C * m : (C * (g ** m - 1)) / (g - 1)) * (start ? g : 1));
    return {
      futureValue,
      totalContributions,
      totalInterest: futureValue - totalContributions,
      effectiveRate,
      realValue: futureValue / (1 + infl / 100) ** (n / 12),
      interestShare: futureValue > 0 ? (futureValue - totalContributions) / futureValue : 0,
      chart: growthCharts(idx.map(yr), idx.map((m) => P + C * m), bal, 'Deposits', 'Interest'),
      steps: [
        `Effective annual rate = ${pct(effectiveRate, 4)} (${rate}% compounded ${k === Infinity ? 'continuously' : `${k}× a year`})`,
        `Initial deposit grows to ${money(P)} × ${growth.toFixed(6)} = ${money(fvPrincipal)}`,
        C ? `${n} monthly deposits of ${money(C)} made at the ${start ? 'start' : 'end'} of each month grow to ${money(fvContrib)}` : 'No monthly contributions',
        `Future value = ${money(futureValue)}`,
      ],
      note: `Interest makes up ${pct(futureValue > 0 ? (futureValue - totalContributions) / futureValue : 0, 1)} of the final balance.`,
    };
  },
  content: {
    formula: [
      'A = P(1 + r/k)^(k·t)  (lump sum)',
      'With monthly deposits C: A = P·g^n + C·(g^n − 1) ÷ (g − 1)',
      'g = (1 + r/k)^(k/12) is the monthly growth factor, n = months',
      'Continuous compounding: A = P·e^(r·t)',
    ],
    body: [
      'Compound interest means you earn interest on your earlier interest, not just on the money you put in. In the early years the effect is small, but it accelerates: at 7% a year, money roughly doubles every ten years, so the second decade adds twice as much as the first.',
      'Compounding frequency is how often interest is credited. More frequent compounding gives a slightly higher effective annual rate (APY) — 5% compounded monthly is 5.116% a year — but the difference between monthly and daily is tiny. Time and the rate itself matter far more.',
      'Worked example with the default inputs: $10,000 up front, $200 a month, 7% compounded monthly for 10 years. The monthly growth factor is 1 + 0.07/12, and over 120 months it compounds to 2.009661. The starting $10,000 grows to $20,096.61, the 120 deposits grow to $34,616.96, and the future value is $54,713.58. You deposited $34,000, so $20,713.58 (37.9% of the balance) is interest. The effective annual rate is 7.229%. With 3% inflation, $54,713.58 is worth $40,712.04 in today\'s dollars.',
      'Regular contributions are often the biggest driver for savers. By default each monthly deposit is made at the end of the month (switch Deposit timing to the start of the month if you deposit on the first day) and grows at the same rate as the balance. Real investment returns vary year to year; use a conservative rate for planning.',
      'Next step: to compare accounts, use the APY calculator. To work out the deposit needed for a fixed target, use the savings goal calculator, and to see what a delay costs, use the cost of waiting calculator.',
    ],
    faq: [
      { q: 'Why does the real return matter more than the nominal one?', a: 'Because prices rise too. $10,000 at 7% for 20 years grows to $38,696.84, but with 3% inflation that is only about $21,425 in today\'s dollars (38,696.84 ÷ 1.03^20). Enter an inflation rate above to see the value in today\'s dollars. For the growth rate after inflation, see the real rate of return calculator.' },
      { q: 'How much of my balance is interest?', a: 'It depends mostly on time. With $10,000 at 7% compounded annually for 20 years and no deposits, interest is $28,696.84 of the $38,696.84 balance, or about 74.2%. The longer you stay invested, the bigger the interest share becomes. The rule of 72 gives a quick feel for the doubling time.' },
      { q: 'What is the rule of 72?', a: 'Divide 72 by the annual interest rate to estimate how many years it takes to double your money. At 6%, that is about 12 years. It is a quick approximation that works well for rates between about 4% and 12%.' },
      { q: 'What is the difference between APR and APY?', a: 'APR is the nominal yearly rate before compounding. APY includes the effect of compounding within the year, so it is the rate you actually earn. Banks advertise savings with APY because it is the larger number.' },
      { q: 'Does this account for taxes or inflation?', a: 'Taxes, no: interest in a regular account is usually taxable each year. Inflation, yes, if you enter an inflation rate: the calculator then also shows the value in today\'s dollars. With the default of 0% it shows nominal values only.' },
      { q: 'Does daily compounding beat monthly compounding by much?', a: 'Not by much. $10,000 at 5% for 10 years grows to $16,470.09 compounded monthly and $16,486.65 compounded daily, a difference of about $16.55 over a decade. The rate and the number of years matter far more than the compounding frequency.' },
      { q: 'How much does starting 10 years earlier help?', a: 'A lot, because the last years of growth are the biggest. Saving $200 a month at 7% compounded monthly reaches about $104,185 after 20 years but about $243,994 after 30 years. The extra 10 years add roughly $139,809 while you only deposit another $24,000.' },
      { q: 'What do the default inputs produce?', a: '$10,000 plus $200 a month at 7% compounded monthly for 10 years gives $54,713.58. Of that, $34,000 is money you deposited and $20,713.58 is interest, or 37.9% of the balance.' },
      { q: 'How much do monthly deposits add to a savings pot that starts at zero?', a: 'Starting from nothing and depositing $300 a month at 6% compounded monthly, you reach $207,898.19 after 25 years. You deposit $90,000 of it, so $117,898.19 comes from interest.' },
      { q: 'What if I deposit at the start of each month instead?', a: 'Set Deposit timing to the start of each month. Every deposit then earns one extra month of growth, so the contribution part is multiplied by the monthly growth factor (the standard annuity-due formula: FV due = FV ordinary x growth factor). For $10,000 plus $200 a month at 7% compounded monthly for 10 years, the result rises from $54,713.58 to $54,915.51, which is $201.93 more on $34,000 deposited. Over 30 years the contribution part gains about $1,423, so the difference is small.' },
    ],
  },
  related: ['investment', 'savings-goal', 'simple-interest', 'cd', 'inflation', 'real-rate-of-return', 'retirement', 'rule-of-72', 'apy-calculator', 'cost-of-waiting'],
  examples: [
    { values: { principal: 1000, contribution: null, rate: 5, frequency: '1', time: 10 * YEAR_S }, expect: { futureValue: 1628.894627, totalInterest: 628.894627 } },
    { values: { principal: 0, contribution: 100, rate: 0, frequency: '12', time: 2 * YEAR_S }, expect: { futureValue: 2400, totalInterest: 0 } },
    { values: { principal: 10000, contribution: 100, rate: 7, frequency: '12', time: 10 * YEAR_S }, expect: { futureValue: 37405.0945, effectiveRate: 0.07229008 }, tolerance: 0.00001 },
    // 10,000 at 7% annual for 20y: 1.07^20 = 3.8696844 -> FV 38,696.84; real = /1.03^20 (1.8061112) = 21,425.4; interest share = 28,696.84/38,696.84 = 0.74158
    { values: { principal: 10000, contribution: null, rate: 7, frequency: '1', inflation: 3, time: 20 * YEAR_S }, expect: { futureValue: 38696.84, realValue: 21425.4, interestShare: 0.74158 }, tolerance: 0.0001 },
    { values: { principal: 10000, contribution: null, rate: 7, frequency: '1', time: 20 * YEAR_S }, expect: { futureValue: 38696.84, realValue: 38696.84 }, tolerance: 0.0001 },
    // Defaults: g = 1 + 0.07/12; g^120 = 2.009661; 10,000 x 2.009661 = 20,096.61; 200 x (2.009661 - 1) / (g - 1) = 34,616.96; FV 54,713.58
    // deposits 10,000 + 200 x 120 = 34,000; interest 20,713.58; share 20,713.58 / 54,713.58 = 0.378582; APY = g^12 - 1 = 0.072290; real = 54,713.58 / 1.03^10 = 40,712.04
    { values: { principal: 10000, contribution: 200, rate: 7, frequency: '12', inflation: 3, time: 10 * YEAR_S }, expect: { futureValue: 54713.5753, totalContributions: 34000, totalInterest: 20713.5753, interestShare: 0.378582, effectiveRate: 0.0722901, realValue: 40712.0384 }, tolerance: 0.00001 },
    // 300 a month at 6% monthly: g = 1.005, g^300 = 4.464970; 300 x (4.464970 - 1) / 0.005 = 207,898.19; deposits 300 x 300 = 90,000
    { values: { principal: 0, contribution: 300, rate: 6, frequency: '12', time: 25 * YEAR_S }, expect: { futureValue: 207898.1887, totalContributions: 90000, totalInterest: 117898.1887 }, tolerance: 0.00001 },
    // Start of month: contribution part 34,616.96 x g (1.0058333) = 34,818.89; plus principal 20,096.61 = 54,915.51
    { values: { principal: 10000, contribution: 200, rate: 7, frequency: '12', timing: 'start', time: 10 * YEAR_S }, expect: { futureValue: 54915.5075, totalContributions: 34000, totalInterest: 20915.5075 }, tolerance: 0.00001 },
  ],
});
