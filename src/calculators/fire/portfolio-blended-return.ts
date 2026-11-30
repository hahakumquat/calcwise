import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'portfolio-blended-return',
  title: 'Portfolio Blended Return Calculator',
  category: 'fire',
  description: 'Blend your stock, bond and cash mix into one expected return, see what it grows to, and what the safer mix costs against all stocks. Editable assumptions.',
  keywords: ['portfolio blended return', 'blended return calculator', 'expected return of a portfolio', 'stock bond cash expected return', '60/30/10 portfolio return', 'weighted average portfolio return', 'cost of bonds in a portfolio'],
  updated: '2026-11-30',
  popular: false,
  inputs: [
    { id: 'stockPct', label: 'Stocks', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 1, info: 'Share of the portfolio in stocks. Stocks, bonds and cash must add up to 100.' },
    { id: 'bondPct', label: 'Bonds', type: 'number', suffix: '%', default: 30, min: 0, max: 100, step: 1, info: 'Share of the portfolio in bonds.' },
    { id: 'cashPct', label: 'Cash', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 1, info: 'Share of the portfolio in cash.' },
    { id: 'stockRet', label: 'Stock expected return', type: 'number', suffix: '%', default: 7, min: -50, max: 50, step: 0.1, info: 'An assumption you can change, not a forecast. Real returns vary and can be negative.' },
    { id: 'bondRet', label: 'Bond expected return', type: 'number', suffix: '%', default: 4, min: -50, max: 50, step: 0.1, info: 'An assumption you can change, not a forecast.' },
    { id: 'cashRet', label: 'Cash expected return', type: 'number', suffix: '%', default: 2, min: -50, max: 50, step: 0.1, info: 'An assumption you can change, not a forecast.' },
    { id: 'amount', label: 'Starting amount', type: 'number', prefix: '$', default: 10000, min: 0, step: 100, info: 'What the portfolio is worth today. No contributions are added.' },
    { id: 'years', label: 'Years', type: 'number', default: 20, min: 1, max: 60, step: 1, info: 'How long the money stays invested.' },
  ],
  outputs: [
    { id: 'blended', label: 'Blended annual return', format: 'percent', precision: 2, primary: true, info: 'Each weight times its expected return, added up.' },
    { id: 'ending', label: 'Ending balance', format: 'currency', precision: 2, info: 'Starting amount × (1 + blended return)^years.' },
    { id: 'allStock', label: 'All-stock ending balance', format: 'currency', precision: 2, info: 'Starting amount × (1 + stock return)^years.' },
    { id: 'cost', label: 'Cost of the safer mix', format: 'currency', precision: 2, info: 'All-stock ending balance minus your mix\'s ending balance, under these assumptions.' },
  ],
  compute: (v) => {
    const s = num(v.stockPct), b = num(v.bondPct), c = num(v.cashPct);
    const rs = num(v.stockRet), rb = num(v.bondRet), rc = num(v.cashRet);
    const amount = num(v.amount), years = num(v.years);
    if ([s, b, c, rs, rb, rc, amount, years].some((x) => x === null)) return { blended: null };
    const [S, B, C, RS, RB, RC, A, Y] = [s, b, c, rs, rb, rc, amount, years] as number[];
    if (S < 0 || B < 0 || C < 0) return { blended: null, error: 'Weights cannot be negative.' };
    if (A < 0) return { blended: null, error: 'Enter a starting amount of 0 or more.' };
    if (Y < 1 || !Number.isInteger(Y)) return { blended: null, error: 'Enter a whole number of years, 1 or more.' };
    if ([RS, RB, RC].some((x) => x <= -100)) return { blended: null, error: 'Each expected return must be above -100%.' };
    const total = S + B + C;
    const diff = total - 100;
    if (Math.abs(diff) > 0.01) {
      return { blended: null, error: `Stocks, bonds and cash add up to ${fmt(total)}%, which is ${fmt(Math.abs(diff))} points ${diff > 0 ? 'over' : 'under'} 100. Adjust the weights so they total 100%.` };
    }
    const blended = (S * RS + B * RB + C * RC) / 100 / 100;
    if (blended <= -1) return { blended: null, error: 'The blended return must be above -100%.' };
    const ending = A * Math.pow(1 + blended, Y);
    const allStock = A * Math.pow(1 + RS / 100, Y);
    const cost = allStock - ending;

    const xs = Array.from({ length: Y + 1 }, (_, i) => i);
    const mix = xs.map((i) => +(A * Math.pow(1 + blended, i)).toFixed(2));
    const stk = xs.map((i) => +(A * Math.pow(1 + RS / 100, i)).toFixed(2));

    const tone = blended >= 0.05 ? 'good' : blended >= 0.03 ? 'ok' : blended >= 0 ? 'warn' : 'bad';
    const badge = cost > 0 ? 'Smoother mix, lower growth' : cost < 0 ? 'Mix beats stocks under these inputs' : 'Same as all stocks';

    return {
      blended,
      ending,
      allStock,
      cost,
      tone,
      badge,
      chart: {
        type: 'line',
        title: 'Balance over time: your mix vs all stocks',
        x: xs,
        xLabel: 'Year',
        yFormat: { format: 'currency' },
        series: [
          { name: 'Your mix', values: mix },
          { name: 'All stocks', values: stk },
        ],
      },
      steps: [
        `Blended return = (${fmt(S)}% × ${fmt(RS)}%) + (${fmt(B)}% × ${fmt(RB)}%) + (${fmt(C)}% × ${fmt(RC)}%) = ${fmt(blended * 100, 2)}%`,
        `Ending balance = ${fmt(A)} × (1 + ${fmt(blended, 4)})^${Y} = ${fmt(ending)}`,
        `All-stock ending = ${fmt(A)} × (1 + ${fmt(RS / 100, 4)})^${Y} = ${fmt(allStock)}`,
        `Cost of the safer mix = ${fmt(allStock)} − ${fmt(ending)} = ${fmt(cost)}`,
      ],
      note: `Under these assumptions your mix earns ${fmt(blended * 100, 2)}% a year, so ${fmt(A)} becomes ${fmt(ending)} in ${Y} years, against ${fmt(allStock)} all in stocks. The returns are editable assumptions, not forecasts, and this is not investment advice. Real returns vary and can be negative.`,
    };
  },
  content: {
    formula: [
      'Blended return = (stock % × stock return) + (bond % × bond return) + (cash % × cash return)',
      'Ending balance = amount × (1 + blended return)^years',
      'Cost of the safer mix = amount × (1 + stock return)^years − ending balance',
    ],
    body: [
      'A portfolio\'s expected return is the weighted average of its parts. Multiply each asset\'s share by the return you assume for it, then add the results. A 60% stock, 30% bond and 10% cash mix with assumed returns of 7%, 4% and 2% blends to 5.60% a year.',
      'Compounding then turns that rate into a balance. $10,000 at 5.60% for 20 years grows to $29,735.71. The same $10,000 all in stocks at 7% would reach $38,696.84. The difference, $8,961.13, is what the safer mix gives up in this example, in exchange for smaller swings along the way.',
      'The returns here are editable assumptions, not forecasts. Real returns vary from year to year, can be negative, and the order they arrive in matters. This is a planning tool, not investment advice. Try lower stock returns or a different mix to see how sensitive the result is.',
    ],
    faq: [
      { q: 'How do I calculate the blended return of a portfolio?', a: 'Multiply each asset\'s weight by its expected return and add them up. For 60/30/10 at 7%, 4% and 2% that is 4.2 + 1.2 + 0.2 = 5.60% a year.' },
      { q: 'What does the safer mix cost?', a: 'It is the all-stock ending balance minus your mix\'s ending balance. With $10,000 over 20 years, all stocks at 7% gives $38,696.84 and the 60/30/10 mix gives $29,735.71, a gap of $8,961.13.' },
      { q: 'Why must the weights add up to 100?', a: 'Because they describe the whole portfolio. If they do not, the calculator shows how far over or under 100 you are, so you can fix it.' },
      { q: 'Are the default returns a forecast?', a: 'No. 7%, 4% and 2% are editable assumptions for illustration. Real returns vary and can be negative. This is not investment advice.' },
      { q: 'Does this include contributions or inflation?', a: 'No. It grows a single lump sum at a steady rate. Use a real (after-inflation) return if you want results in today\'s money.' },
    ],
    sources: [
      { label: 'Investor.gov (SEC): asset allocation', url: 'https://www.investor.gov/introduction-investing/getting-started/asset-allocation' },
    ],
  },
  related: ['allocation-by-age', 'portfolio-rebalance', 'years-to-fi'],
  examples: [
    // blended = 0.6*7 + 0.3*4 + 0.1*2 = 5.6% ; 10000*1.056^20 = 29735.71 ; 10000*1.07^20 = 38696.84 ; cost = 8961.13
    { values: { stockPct: 60, bondPct: 30, cashPct: 10, stockRet: 7, bondRet: 4, cashRet: 2, amount: 10000, years: 20 }, expect: { blended: 0.056, ending: 29735.71, allStock: 38696.84, cost: 8961.13 }, tolerance: 0.001 },
    // 100% stocks: blended = 7%, ending = all-stock = 10000*1.07^10 = 19671.51, cost 0
    { values: { stockPct: 100, bondPct: 0, cashPct: 0, stockRet: 7, bondRet: 4, cashRet: 2, amount: 10000, years: 10 }, expect: { blended: 0.07, ending: 19671.51, allStock: 19671.51, cost: 0 }, tolerance: 0.001 },
  ],
});
