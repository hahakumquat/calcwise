import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, CURRENCY } from '../../lib/helpers/finance';
import { FIRE_UPDATED, SOURCES, yearsMonths } from '../../lib/helpers/fire';

/** Months to reach `target` from `start` saving `save` a month at monthly rate `r` (fraction). null = never. */
function monthsTo(target: number, start: number, save: number, r: number): number | null {
  if (start >= target) return 0;
  if (r === 0) return save > 0 ? (target - start) / save : null;
  const k = save / r;
  if (start + k <= 0 || save < 0) return null;
  return Math.log((target + k) / (start + k)) / Math.log(1 + r);
}

/** Year-end balances (index 0 = today) for `years` years of monthly saving. */
function path(start: number, save: number, r: number, years: number): number[] {
  const out = [start];
  let b = start;
  for (let y = 0; y < years; y++) {
    for (let m = 0; m < 12; m++) b = b * (1 + r) + save;
    out.push(Math.round(b));
  }
  return out;
}

export default defineCalculator({
  slug: 'spending-cut-fi-impact',
  title: 'Spending Cut Effect on Your FI Date',
  seoTitle: 'Spending Cut Effect on Your FI Date',
  metaDescription: 'See how cutting your monthly spending lowers your FIRE number, adds to your savings and moves your financial independence date, before and after.',
  updated: '2026-11-29',
  category: 'fire',
  description: 'Cut your monthly spending by a set amount and see the new FIRE number, the new years to financial independence and how many years you save.',
  keywords: ['spending cut', 'cut expenses retire sooner', 'how much sooner can I retire', 'reduce spending FIRE', 'FIRE date', 'cancel subscriptions retire early'],
  inputs: [
    { id: 'spending', label: 'Current monthly spending', type: 'number', prefix: '$', default: 4000, min: 0, step: 100, info: 'What you spend in a typical month in total. The calculator assumes you spend the same amount each month in retirement.' },
    { id: 'cut', label: 'Monthly spending cut', type: 'number', prefix: '$', default: 300, min: 0, step: 25, info: 'How much less you will spend each month, such as cancelled subscriptions or a cheaper phone plan. It must be smaller than your spending.' },
    { id: 'swr', label: 'Withdrawal rate', type: 'number', suffix: '%', default: 4, min: 0.5, max: 15, step: 0.05, info: 'The share of your portfolio you withdraw in year one. 4% is the classic rule of thumb; early retirees often use 3.25 to 3.75%. This is your own assumption, not a guarantee.' },
    { id: 'portfolio', label: 'Invested today', type: 'number', prefix: '$', default: 200000, min: 0, step: 1000, info: 'Long-term investments you already have: 401(k), IRA and brokerage accounts. Leave out your home and emergency fund.' },
    { id: 'savings', label: 'Monthly savings today', type: 'number', prefix: '$', default: 2000, min: 0, step: 100, info: 'What you invest each month before the cut. The calculator adds the whole cut to this amount after the change.' },
    { id: 'returnRate', label: 'Real annual return', type: 'number', suffix: '%', default: 5, min: 0, max: 20, step: 0.1, info: 'Yearly investment return after inflation. Using a real return keeps everything in today\'s dollars. Divided by 12 for the monthly rate.' },
  ],
  outputs: [
    { id: 'yearsSaved', label: 'Years sooner you reach FI', primary: true, precision: 1, suffix: 'years', info: 'Years to financial independence before the cut minus years after the cut.' },
    { id: 'yearsBefore', label: 'Years to FI now', precision: 1, suffix: 'years', info: 'Time for your savings to reach the FIRE number at today\'s spending.' },
    { id: 'yearsAfter', label: 'Years to FI after the cut', precision: 1, suffix: 'years', info: 'Time to reach the lower FIRE number while also saving the amount you cut.' },
    { id: 'fireBefore', label: 'FIRE number now', format: 'currency', precision: 0, info: 'Monthly spending x 12 divided by the withdrawal rate.' },
    { id: 'fireAfter', label: 'FIRE number after the cut', format: 'currency', precision: 0, info: '(Monthly spending minus the cut) x 12 divided by the withdrawal rate.' },
    { id: 'fireDrop', label: 'FIRE number drops by', format: 'currency', precision: 0, info: 'The cut x 12 divided by the withdrawal rate: the portfolio you no longer need.' },
  ],
  compute: (v) => {
    const spending = num(v.spending);
    const cut = num(v.cut);
    const swr = num(v.swr);
    const P = num(v.portfolio);
    const S = num(v.savings);
    const ret = num(v.returnRate);
    if (spending === null || cut === null || swr === null || P === null || S === null || ret === null) return { yearsSaved: null };
    if (spending <= 0 || cut < 0 || swr <= 0 || P < 0 || S < 0 || ret < 0) return { yearsSaved: null, error: 'Enter a spending above 0, a withdrawal rate above 0 and no negative amounts.' };
    if (cut >= spending) return { yearsSaved: null, error: 'The cut must be smaller than your current spending.' };
    const r = ret / 100 / 12;
    const t0 = (spending * 12) / (swr / 100);
    const t1 = ((spending - cut) * 12) / (swr / 100);
    const m0 = monthsTo(t0, P, S, r);
    const m1 = monthsTo(t1, P, S + cut, r);
    const fireDrop = t0 - t1;
    if (m1 === null) return { fireBefore: t0, fireAfter: t1, fireDrop, yearsBefore: null, yearsAfter: null, yearsSaved: null, error: 'Even with the cut, no savings are going in and the portfolio is too small, so the FIRE number is never reached. Add some monthly savings.' };
    const y0 = m0 === null ? null : m0 / 12;
    const y1 = m1 / 12;
    const saved = y0 === null ? null : y0 - y1;
    const horizon = Math.min(60, Math.ceil(y0 ?? y1) + 1);
    const years = Array.from({ length: horizon + 1 }, (_, i) => i);
    const steps = [
      `FIRE number now = ${money(spending, 0)} x 12 / ${swr}% = ${money(t0, 0)}`,
      `After the cut = ${money(spending - cut, 0)} x 12 / ${swr}% = ${money(t1, 0)} (down ${money(fireDrop, 0)})`,
      `Savings rise from ${money(S, 0)} to ${money(S + cut, 0)} a month at ${ret}% real return (${(ret / 12).toFixed(3)}% a month)`,
      y0 === null ? 'Without the cut the target is never reached.' : `Months to FI: ${m0!.toFixed(1)} before, ${m1.toFixed(1)} after = ${y0.toFixed(2)} and ${y1.toFixed(2)} years`,
    ];
    return {
      yearsSaved: saved,
      yearsBefore: y0,
      yearsAfter: y1,
      fireBefore: t0,
      fireAfter: t1,
      fireDrop,
      tone: saved === null || saved >= 1 ? 'good' : saved > 0 ? 'ok' : undefined,
      badge: saved === null ? 'Cut makes it reachable' : saved >= 1 ? `${yearsMonths(saved * 12)} sooner` : saved > 0 ? 'A little sooner' : 'No change',
      note: saved === null ? undefined : `Cutting ${money(cut, 0)} a month moves financial independence from ${yearsMonths(m0!)} to ${yearsMonths(m1)} away. Assumes steady real returns and retirement spending equal to your spending now.`,
      chart: {
        type: 'line',
        title: 'Portfolio with and without the cut (today\'s dollars)',
        x: years,
        xLabel: 'Years from now',
        yFormat: CURRENCY,
        series: [
          { name: 'Now', values: path(P, S, r, horizon) },
          { name: 'After the cut', values: path(P, S + cut, r, horizon) },
          { name: 'FIRE number now', values: years.map(() => Math.round(t0)) },
          { name: 'FIRE number after cut', values: years.map(() => Math.round(t1)) },
        ],
        markers: [{ x: Math.round(y1 * 10) / 10, label: `FI in ${y1.toFixed(1)} yrs` }].filter((m) => m.x <= horizon),
      },
      steps,
    };
  },
  content: {
    formula: [
      'FIRE number = monthly spending x 12 / withdrawal rate',
      'New savings = monthly savings + cut',
      'Months to FI = ln((target + S/r) / (portfolio + S/r)) / ln(1 + r), with r = real return / 12 and S = monthly savings',
    ],
    body: [
      'A spending cut helps twice. It lowers the portfolio you need, because your FIRE number is your yearly spending divided by your withdrawal rate. And the money you stop spending can be invested instead, which speeds up the climb. This calculator shows both effects side by side.',
      'With the default numbers, spending $4,000 a month at a 4% withdrawal rate needs $1,200,000. Cutting $300 a month lowers the target to $1,110,000 and raises savings from $2,000 to $2,300 a month. That moves the date from about 18.1 years to about 15.9 years, roughly 2.2 years sooner.',
      'It uses a real return, meaning after inflation, so every figure stays in today\'s dollars. It assumes steady returns and that you spend the same amount in retirement as you do now. Real markets are bumpy, so treat the date as a guide rather than a promise.',
    ],
    sections: [
      {
        heading: 'Which cuts are worth it',
        paragraphs: [
          'A recurring cut is worth more than a one-off saving, because it lowers the target for every year of retirement as well as adding to savings now. Cancelling a $15 subscription lowers your FIRE number by $15 x 12 / 4% = $4,500 and adds $180 a year to your investments.',
          'Try a few cuts in turn. Small recurring costs add up, and a larger one such as housing or a car usually moves the date more than many small ones.',
        ],
      },
    ],
    faq: [
      { q: 'How much sooner can I retire if I cut $300 a month?', a: 'With $4,000 monthly spending, $200,000 invested, $2,000 saved a month, a 4% withdrawal rate and a 5% real return, a $300 cut moves the date from about 18.1 years to about 15.9 years, around 2.2 years sooner. Your own numbers will differ.' },
      { q: 'Why does the FIRE number fall when I cut spending?', a: 'The FIRE number is yearly spending divided by the withdrawal rate. A $300 monthly cut is $3,600 a year, and $3,600 / 4% = $90,000 less to save.' },
      { q: 'Does the calculator add the cut to my savings?', a: 'Yes. The whole monthly cut is added to your monthly savings after the change. If you would spend it elsewhere, set the cut lower or add the same amount to your spending and compare.' },
      { q: 'What return should I use?', a: 'A real return, which is the return after inflation. The default is 5%. Lower it for a cautious plan; at 0% the portfolio does not grow and the time is simply the gap divided by monthly savings.' },
      { q: 'Is this financial advice?', a: 'No. It is arithmetic on the numbers you enter. Withdrawal rates and returns are assumptions, and real results vary.' },
    ],
    sources: [SOURCES.trinity, SOURCES.mmm],
  },
  related: ['fire-number', 'years-to-fi', 'lean-fire', 'fire-calculator', 'safe-withdrawal-rate'],
  examples: [
    // FIRE 4000*12/0.04 = 1,200,000 -> 3,700*12/0.04 = 1,110,000. r = 0.05/12.
    // months before = ln((1.2M + 480k)/(200k + 480k)) / ln(1.0041667) = 217.52; after (S/r = 552k) = 190.73.
    { values: { spending: 4000, cut: 300, swr: 4, portfolio: 200000, savings: 2000, returnRate: 5 }, expect: { fireBefore: 1200000, fireAfter: 1110000, fireDrop: 90000, yearsBefore: 18.1268, yearsAfter: 15.8938, yearsSaved: 2.23295 }, tolerance: 0.001 },
    // 0% return: (1,200,000 - 200,000) / 2,000 = 500 months = 41.667 years; after (1,110,000 - 200,000) / 2,300 = 395.65 months = 32.971 years.
    { values: { spending: 4000, cut: 300, swr: 4, portfolio: 200000, savings: 2000, returnRate: 0 }, expect: { yearsBefore: 41.6667, yearsAfter: 32.9710, yearsSaved: 8.6957 }, tolerance: 0.001 },
  ],
});
