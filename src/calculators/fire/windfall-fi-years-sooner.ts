import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';
import { FIRE_UPDATED, SOURCES } from '../../lib/helpers/fire';

const MAX_YEARS = 100;

/**
 * Years (fractional) until a balance starting at `p` reaches `target` with year-end contributions `c` at real return `r` (a fraction).
 * Returns 0 if already there and null if it never gets there within MAX_YEARS.
 */
function yearsTo(p: number, c: number, r: number, target: number): number | null {
  if (p >= target) return 0;
  let n: number;
  if (r === 0) {
    if (c <= 0) return null;
    n = (target - p) / c;
  } else {
    const k = c / r;
    if (p + k <= 0) return null;
    n = Math.log((target + k) / (p + k)) / Math.log(1 + r);
  }
  return Number.isFinite(n) && n <= MAX_YEARS ? n : null;
}

const balance = (p: number, c: number, r: number, n: number) => (r === 0 ? p + c * n : p * (1 + r) ** n + (c * ((1 + r) ** n - 1)) / r);
const yrs = (n: number) => `${n.toFixed(2)} years`;

export default defineCalculator({
  slug: 'windfall-fi-years-sooner',
  title: 'Windfall FI Calculator: Years Sooner',
  seoTitle: 'Windfall FI Calculator: How Many Years Sooner?',
  metaDescription: 'See how many years sooner you reach financial independence if you invest a bonus, inheritance or other windfall, with your path charted both ways.',
  category: 'fire',
  description: 'Find out how many years a lump sum, such as a bonus or inheritance, takes off your path to financial independence if you invest all of it.',
  keywords: ['windfall FIRE', 'invest inheritance early retirement', 'bonus FI years sooner', 'lump sum financial independence', 'how much sooner can I retire', 'windfall retire early'],
  updated: FIRE_UPDATED,
  inputs: [
    { id: 'portfolio', label: 'Invested today', type: 'number', prefix: '$', default: 100000, min: 0, step: 1000, info: 'Everything invested for the long term. Leave out your home equity and emergency fund.' },
    { id: 'contribution', label: 'Added each year', type: 'number', prefix: '$', default: 20000, min: 0, step: 1000, info: 'What you invest per year, assumed to arrive at the end of each year, in today\'s dollars.' },
    { id: 'expenses', label: 'Annual expenses', type: 'number', prefix: '$', default: 40000, min: 0, step: 1000, info: 'What you expect to spend per year once you stop working, in today\'s dollars.' },
    { id: 'windfall', label: 'Windfall to invest', type: 'number', prefix: '$', default: 50000, min: 0, step: 1000, info: 'A bonus, inheritance or other lump sum, after tax, that you would invest today in full.' },
    { id: 'rate', label: 'Real return', type: 'number', suffix: '% / yr', default: 5, min: 0, step: 0.1, info: 'Yearly return after inflation. Because it is a real return, every figure stays in today\'s dollars.' },
    { id: 'swr', label: 'Withdrawal rate', type: 'number', suffix: '%', default: 4, min: 0.5, max: 15, step: 0.05, info: 'Your FI number is expenses divided by this rate. 4% is the classic figure.' },
  ],
  outputs: [
    { id: 'sooner', label: 'Years sooner with the windfall', precision: 2, suffix: 'years', primary: true, info: 'Years to FI without the windfall minus years to FI with it.' },
    { id: 'without', label: 'Years to FI without it', precision: 2, suffix: 'years', info: 'Time to reach your FI number from today\'s portfolio and contributions alone.' },
    { id: 'withW', label: 'Years to FI with it', precision: 2, suffix: 'years', info: 'Time to reach your FI number with the windfall added to today\'s portfolio.' },
    { id: 'target', label: 'FI number', format: 'currency', precision: 0, info: 'Annual expenses divided by the withdrawal rate.' },
  ],
  compute: (v) => {
    const p = num(v.portfolio) ?? 0;
    const c = num(v.contribution) ?? 0;
    const w = num(v.windfall) ?? 0;
    const e = num(v.expenses);
    const rPct = num(v.rate);
    const wr = num(v.swr);
    if (e === null || rPct === null || wr === null) return { sooner: null };
    if (e <= 0) return { sooner: null, error: 'Enter annual expenses above 0.' };
    if (wr <= 0) return { sooner: null, error: 'Enter a withdrawal rate above 0%.' };
    if (rPct < 0) return { sooner: null, error: 'Enter a real return of 0% or more.' };
    if (p < 0 || c < 0 || w < 0) return { sooner: null };
    const r = rPct / 100;
    const target = e / (wr / 100);
    const without = yearsTo(p, c, r, target);
    const withW = yearsTo(p + w, c, r, target);
    const sooner = without !== null && withW !== null ? without - withW : null;

    const span = Math.min(60, Math.ceil(Math.max(without ?? 0, withW ?? 0, 5)) + 2);
    const x = Array.from({ length: span + 1 }, (_, i) => i);
    const steps = [
      `FI number = ${money(e, 0)} ÷ ${wr}% = ${money(target, 0)}`,
      r === 0
        ? `Years = (FI number − portfolio) ÷ yearly contribution, since the return is 0%`
        : `Years = ln((FI number + C ÷ r) ÷ (portfolio + C ÷ r)) ÷ ln(1 + r), with C ÷ r = ${money(c / r, 0)}`,
    ];
    if (without !== null) steps.push(`Without the windfall: ${yrs(without)}`);
    if (withW !== null) steps.push(`With ${money(w, 0)} added: ${yrs(withW)}`);

    let tone: 'good' | 'ok' | 'warn' | 'bad';
    let badge: string;
    if (without === 0) {
      tone = 'good';
      badge = 'Already at your FI number';
    } else if (withW === null) {
      tone = 'bad';
      badge = 'Not reached in 100 years';
    } else if (without === null) {
      tone = 'ok';
      badge = `The windfall makes FI reachable, in ${yrs(withW)}`;
    } else if (sooner !== null && sooner < 0.005) {
      tone = 'warn';
      badge = 'No change to your FI date';
    } else {
      tone = sooner! >= 2 ? 'good' : 'ok';
      badge = `${sooner!.toFixed(2)} years sooner`;
    }

    return {
      sooner,
      without,
      withW,
      target,
      tone,
      badge,
      chart: {
        type: 'line' as const,
        title: 'Portfolio with and without the windfall',
        x,
        xLabel: 'Years from now',
        yFormat: CURRENCY,
        series: [
          { name: 'Without windfall', values: x.map((n) => balance(p, c, r, n)) },
          { name: 'With windfall', values: x.map((n) => balance(p + w, c, r, n)) },
          { name: 'FI number', values: x.map(() => target) },
        ],
        markers: withW !== null && withW > 0 && withW <= span ? [{ x: Math.round(withW * 10) / 10, label: `FI in ${withW.toFixed(1)} yrs` }] : [],
      },
      steps,
      note:
        'Years are fractional, so 19.15 means about 19 years and 2 months. Contributions land at the end of each year and the return is a steady real rate, which real markets are not. A windfall invested all at once also depends on when you invest it, so treat the result as a guide.' +
        (r > 0 && c > 0 ? ' The earlier the windfall is invested, the longer it compounds, which is why a given sum shortens the path more when your contributions are small.' : ''),
    };
  },
  content: {
    formula: [
      'FI number T = annual expenses ÷ withdrawal rate',
      'Years n = ln((T + C ÷ r) ÷ (P + C ÷ r)) ÷ ln(1 + r), with P the portfolio, C the yearly contribution and r the real return',
      'With a windfall W, use P + W. Years sooner = n without − n with',
      'If r = 0: n = (T − P) ÷ C',
    ],
    body: [
      'A bonus, an inheritance or a tax refund can feel like a small thing against a million-dollar goal. This calculator shows what it does to your timeline if you invest the whole amount today.',
      'It solves for the number of years directly rather than stepping through them, so the answer is a fractional number of years. It runs the same formula twice, once from your current portfolio and once from your portfolio plus the windfall, and reports the difference.',
      'Spending the windfall instead, or splitting it across goals, is a fair choice too. The windfall split calculator helps with that side. Here the question is only: if all of it goes into investments, how much sooner can you stop?',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Start with $100,000, add $20,000 a year, spend $40,000 and assume a 5% real return and a 4% withdrawal rate. Your FI number is $1,000,000. Without a windfall it takes ln(1,400,000 ÷ 500,000) ÷ ln(1.05) = 21.10 years. Adding $50,000 makes it ln(1,400,000 ÷ 550,000) ÷ ln(1.05) = 19.15 years, which is 1.95 years sooner.'],
      },
      {
        heading: 'Edge cases',
        paragraphs: ['If your return is 0%, the years are simply the gap divided by your yearly contribution. If you add nothing each year, the whole journey rests on growth, so a windfall matters more. If you are already at your FI number, the answer is 0 years either way.'],
      },
    ],
    faq: [
      { q: 'How many years sooner does a windfall make FI?', a: 'In the default example, $50,000 invested today moves FI from 21.10 years to 19.15 years, which is 1.95 years sooner.' },
      { q: 'How is the FI number calculated?', a: 'Annual expenses divided by the withdrawal rate. $40,000 at 4% gives $1,000,000.' },
      { q: 'Why are the years not whole numbers?', a: 'The formula solves for the exact moment the balance reaches your FI number. 19.15 years is about 19 years and 2 months.' },
      { q: 'What if my return is 0%?', a: 'Then nothing compounds, and the years are the gap to your FI number divided by your yearly contribution. With $100,000, $20,000 a year and a $1,000,000 target, that is 45 years, or 42.5 with a $50,000 windfall.' },
      { q: 'What if I add nothing each year?', a: 'The calculator still works if your return is above 0%: years are ln(FI number ÷ portfolio) ÷ ln(1 + r). With nothing added and nothing invested, FI is never reached.' },
      { q: 'Why use a real return?', a: 'It removes inflation, so your expenses and targets stay in today\'s dollars. Enter your expected return minus inflation.' },
    ],
    sources: [SOURCES.bengen, SOURCES.trinity, SOURCES.mmm],
  },
  related: ['fi-crossover-point', 'years-to-fi', 'one-more-year', 'spending-cut-fi-impact', 'windfall-split'],
  examples: [
    // T = 40000/0.04 = 1,000,000; C/r = 400,000. Without: ln(1.4e6/5e5)/ln1.05 = 21.1030; with 150k: ln(1.4e6/5.5e5)/ln1.05 = 19.1495; sooner 1.9535.
    { values: { portfolio: 100000, contribution: 20000, expenses: 40000, windfall: 50000, rate: 5, swr: 4 }, expect: { target: 1000000, without: 21.1030, withW: 19.1495, sooner: 1.9535 }, tolerance: 0.0005 },
    // r = 0: (1,000,000 - 100,000)/20,000 = 45; with windfall (1,000,000 - 150,000)/20,000 = 42.5; sooner 2.5.
    { values: { portfolio: 100000, contribution: 20000, expenses: 40000, windfall: 50000, rate: 0, swr: 4 }, expect: { without: 45, withW: 42.5, sooner: 2.5 }, tolerance: 0.0001 },
    // C = 0, r = 5%: ln(1,000,000/100,000)/ln1.05 = 47.1936; with 200k: ln(5)/ln1.05 = 32.9869; sooner 14.2067.
    { values: { portfolio: 100000, contribution: 0, expenses: 40000, windfall: 100000, rate: 5, swr: 4 }, expect: { without: 47.1936, withW: 32.9869, sooner: 14.2067 }, tolerance: 0.0005 },
    // Already FI: 1,000,000 >= 1,000,000 target, 0 years both ways.
    { values: { portfolio: 1000000, contribution: 20000, expenses: 40000, windfall: 50000, rate: 5, swr: 4 }, expect: { without: 0, withW: 0, sooner: 0 }, tolerance: 0.0001 },
  ],
});
