import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'term-vs-whole-life',
  title: 'Term vs Whole Life Calculator',
  category: 'finance',
  description: 'Buy term and invest the difference? Compare what the premium gap grows to against whole life cash value over your chosen years. An estimate, not advice.',
  keywords: ['term vs whole life', 'buy term invest the difference', 'whole life vs term calculator', 'whole life insurance cash value', 'term life vs whole life cost'],
  updated: '2026-12-12',
  inputs: [
    { id: 'years', label: 'Years to compare', type: 'number', default: 20, min: 1, max: 60, step: 1, info: 'How long you hold the policies and invest the difference.' },
    { id: 'term', label: 'Term premium per month', type: 'number', prefix: '$', default: 40, min: 0, step: 5, info: 'Monthly premium for the term policy.' },
    { id: 'whole', label: 'Whole life premium per month', type: 'number', prefix: '$', default: 400, min: 0, step: 10, info: 'Monthly premium for the whole life policy.' },
    { id: 'rate', label: 'Assumed investment return per year', type: 'number', suffix: '%', default: 6, min: 0, max: 30, step: 0.25, info: 'An assumption, not a promise. Compounded monthly on the invested difference.' },
    { id: 'cashValue', label: 'Whole life cash value at that year', type: 'number', prefix: '$', default: 90000, min: 0, step: 1000, info: 'Take it from the insurer\'s illustration for the same year.' },
  ],
  outputs: [
    { id: 'fv', label: 'Invested difference after the years', format: 'currency', precision: 2, primary: true, info: 'Monthly premium gap invested at the assumed return, end-of-month deposits.' },
    { id: 'cash', label: 'Whole life cash value', format: 'currency', precision: 2, info: 'The figure you entered from the illustration.' },
    { id: 'lead', label: 'Lead of investing over cash value', format: 'currency', precision: 2, info: 'Invested difference minus cash value. Negative means cash value is ahead.' },
    { id: 'paidWhole', label: 'Total whole life premiums', format: 'currency', precision: 2, info: 'Whole life premium × months.' },
    { id: 'paidTerm', label: 'Total term premiums', format: 'currency', precision: 2, info: 'Term premium × months.' },
  ],
  compute: (v) => {
    const years = num(v.years);
    const term = num(v.term);
    const whole = num(v.whole);
    const rate = num(v.rate);
    const cash = num(v.cashValue);
    if ([years, term, whole, rate, cash].some((x) => x === null)) return { fv: null };
    const [y, t, w, rt, c] = [years!, term!, whole!, rate!, cash!];
    if (t < 0 || w < 0 || rt < 0 || c < 0) return { fv: null, error: 'Values cannot be negative.' };
    if (y < 1) return { fv: null, error: 'Enter at least 1 year.' };
    const n = Math.round(y * 12);
    const diff = w - t;
    const paidWhole = w * n;
    const paidTerm = t * n;
    if (diff <= 0) {
      return {
        fv: 0,
        cash: c,
        lead: -c,
        paidWhole,
        paidTerm,
        tone: 'warn',
        badge: 'No premium gap to invest',
        note: 'The whole life premium is not higher than the term premium, so there is no difference to invest. Check the two premiums. This is an estimate, not financial advice.',
      };
    }
    const r = rt / 1200;
    const fv = r === 0 ? diff * n : diff * (((1 + r) ** n - 1) / r);
    const lead = fv - c;
    // Yearly balances for the chart.
    const labels: string[] = [];
    const invested: number[] = [];
    for (let k = 1; k <= y; k++) {
      const m = k * 12;
      labels.push(String(k));
      invested.push(+(r === 0 ? diff * m : diff * (((1 + r) ** m - 1) / r)).toFixed(2));
    }
    return {
      fv,
      cash: c,
      lead,
      paidWhole,
      paidTerm,
      tone: lead >= 0 ? 'good' : 'warn',
      badge: lead >= 0 ? `Investing leads by ${money(lead)}` : `Cash value leads by ${money(-lead)}`,
      note: `Investing the ${money(diff)} monthly gap at ${rt}% grows to ${money(fv)}, against ${money(c)} of cash value. It ignores that term cover ends, that the whole life death benefit stays, taxes, dividends and loans. This is an estimate, not financial advice.`,
      chart: {
        type: 'bar',
        title: 'Invested difference vs cash value',
        categories: ['Invested difference', 'Whole life cash value'],
        series: [{ name: 'Value', values: [+fv.toFixed(2), +c.toFixed(2)] }],
        format: { format: 'currency', precision: 0 },
        highlight: lead >= 0 ? 0 : 1,
      },
      steps: [
        `Premium gap = ${money(w)} − ${money(t)} = ${money(diff)} a month`,
        `Months = ${n}; monthly rate = ${rt}% ÷ 12`,
        `Invested = ${money(diff)} × ((1 + r)^${n} − 1) ÷ r = ${money(fv)}`,
        `Lead = ${money(fv)} − ${money(c)} = ${money(lead)}`,
      ],
    };
  },
  content: {
    formula: [
      'Premium gap = whole life premium − term premium (per month)',
      'r = annual return ÷ 12; n = years × 12',
      'Invested difference = gap × ((1 + r)^n − 1) ÷ r (gap × n if r = 0)',
      'Lead = invested difference − whole life cash value',
    ],
    body: [
      '"Buy term and invest the difference" is a common idea: term cover costs far less, so you put the saved premium into investments instead of paying for whole life. This calculator shows what that gap grows to, next to the cash value from your insurer\'s illustration.',
      'Example: term at $40 and whole life at $400 a month leave a $360 gap. Invested for 20 years at 6% it grows to $166,334.72, against $90,000 of cash value, a lead of $76,334.72. Premiums paid are $96,000 for whole life and $9,600 for term.',
      'It is a simple comparison. It does not model the term ending, the whole life death benefit that stays, taxes on gains, dividends, policy loans or health changes. This is an estimate, not financial advice; ask a licensed fee-only adviser. Everything runs in your browser.',
    ],
    faq: [
      { q: 'What does this calculator not model?', a: 'Term cover ends after the term while whole life keeps its death benefit. It also ignores taxes on investment gains, dividends, policy loans and the chance that health changes make later cover costly.' },
      { q: 'Is the investment return guaranteed?', a: 'No. It is an input you choose. At 6% the $360 monthly gap grows to $166,334.72 over 20 years, but real returns vary and can be lower.' },
      { q: 'Where does the cash value come from?', a: 'From your own insurer illustration for the same year. The calculator uses the number you enter and does not estimate it.' },
      { q: 'What if whole life costs no more than term?', a: 'Then there is no gap to invest, and the calculator says so. Check that both premiums are monthly.' },
      { q: 'Is this insurance or financial advice?', a: 'No. It is an estimate from your own inputs. Ask a licensed fee-only adviser before you buy or drop a policy.' },
    ],
    sources: [],
  },
  related: ['life-insurance-dime', 'annuity-calculator', 'compound-interest'],
  examples: [
    // gap 360; r = 0.005, n = 240; (1.005^240 - 1)/0.005 = 462.0409; FV = 360 x 462.0409 = 166,334.72; lead 76,334.72; 400x240 = 96,000; 40x240 = 9,600
    { values: { years: 20, term: 40, whole: 400, rate: 6, cashValue: 90000 }, expect: { fv: 166334.72, cash: 90000, lead: 76334.72, paidWhole: 96000, paidTerm: 9600 }, tolerance: 0.01 },
    // zero rate: gap 100 x 120 months = 12,000; cash 15,000; lead -3,000; premiums 150x120 = 18,000 and 50x120 = 6,000
    { values: { years: 10, term: 50, whole: 150, rate: 0, cashValue: 15000 }, expect: { fv: 12000, lead: -3000, paidWhole: 18000, paidTerm: 6000 }, tolerance: 0.01 },
  ],
});
