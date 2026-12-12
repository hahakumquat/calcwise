import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'home-renovation-budget',
  title: 'Home Renovation Budget Calculator',
  category: 'finance',
  description: 'Add a contingency, permits, design and the cost of living elsewhere to your contractor quote to see the real total, and the net cost after what you may recoup.',
  keywords: ['renovation budget calculator', 'how much contingency for a remodel', 'home remodel budget', 'renovation contingency', 'real cost of a renovation'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'quote', label: 'Contractor quote', type: 'number', prefix: '$', default: 45000, min: 0, step: 500, info: 'The price in the signed or expected contract.' },
    { id: 'contingency', label: 'Contingency', type: 'number', suffix: '%', default: 20, min: 0, max: 100, step: 1, info: 'A cushion for surprises, as a percent of the quote. Your own choice.' },
    { id: 'permits', label: 'Permits and design', type: 'number', prefix: '$', default: 1500, min: 0, step: 100, info: 'Permit fees, plans and design work not in the quote.' },
    { id: 'weeks', label: 'Weeks living elsewhere or eating out', type: 'number', default: 6, min: 0, step: 1, info: 'Weeks the work disrupts your home, such as no kitchen.' },
    { id: 'weekly', label: 'Extra cost per such week', type: 'number', prefix: '$', default: 300, min: 0, step: 10, info: 'Rent, takeout or storage on top of your normal spending.' },
    { id: 'recoup', label: 'Share of quote recouped at sale', type: 'number', suffix: '%', default: 60, min: 0, max: 100, step: 5, info: 'Your own guess of how much of the quote shows up in the sale price.' },
  ],
  outputs: [
    { id: 'total', label: 'Total budget', format: 'currency', precision: 2, primary: true, info: 'Quote + contingency + permits and design + disruption.' },
    { id: 'contingencyAmt', label: 'Contingency', format: 'currency', precision: 2, info: 'Quote × contingency percent.' },
    { id: 'disruption', label: 'Disruption cost', format: 'currency', precision: 2, info: 'Weeks × extra cost per week.' },
    { id: 'recouped', label: 'Recouped at sale', format: 'currency', precision: 2, info: 'Quote × recouped share.' },
    { id: 'net', label: 'Net cost after recoup', format: 'currency', precision: 2, info: 'Total budget - recouped at sale.' },
    { id: 'over', label: 'Total over the quote', format: 'percent', precision: 2, info: 'Total budget ÷ quote - 1.' },
  ],
  compute: (v) => {
    const quote = num(v.quote);
    const cont = num(v.contingency);
    const permits = num(v.permits);
    const weeks = num(v.weeks);
    const weekly = num(v.weekly);
    const recoup = num(v.recoup);
    if ([quote, cont, permits, weeks, weekly, recoup].some((x) => x === null)) return { total: null };
    const [q, c, p, w, wk, r] = [quote!, cont!, permits!, weeks!, weekly!, recoup!];
    if ([q, c, p, w, wk, r].some((x) => x < 0) || q <= 0 || c > 100 || r > 100) return { total: null };
    const contAmt = q * (c / 100);
    const disruption = w * wk;
    const total = q + contAmt + p + disruption;
    const recouped = q * (r / 100);
    const net = total - recouped;
    const over = total / q - 1;
    return {
      total,
      contingencyAmt: contAmt,
      disruption,
      recouped,
      net,
      over,
      tone: over > 0.35 ? 'warn' : 'ok',
      badge: `${fmt(over * 100, 1)}% over the quote`,
      note: `The quote is ${money(q)}, but plan for ${money(total)}. After the ${money(recouped)} you guess you will recoup at sale, the net cost is ${money(net)}. The recoup share is your own estimate, not a resale promise.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the budget goes',
        categories: ['Quote', 'Contingency', 'Permits and design', 'Disruption'],
        series: [{ name: 'Cost', values: [+q.toFixed(2), +contAmt.toFixed(2), +p.toFixed(2), +disruption.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Contingency = ${money(q)} × ${fmt(c)}% = ${money(contAmt)}`,
        `Disruption = ${fmt(w)} weeks × ${money(wk)} = ${money(disruption)}`,
        `Total = ${money(q)} + ${money(contAmt)} + ${money(p)} + ${money(disruption)} = ${money(total)}`,
        `Net after recoup = ${money(total)} - ${money(recouped)} = ${money(net)}`,
      ],
    };
  },
  content: {
    formula: [
      'Contingency = quote × contingency %',
      'Disruption = weeks × extra cost per week',
      'Total = quote + contingency + permits and design + disruption',
      'Recouped = quote × recouped share; net cost = total - recouped',
      'Total over the quote = total ÷ quote - 1',
    ],
    body: [
      'A contractor quote is rarely the whole cost of a renovation. Hidden problems, permits, design fees and weeks of eating out all add up. This calculator puts them on top of the quote so you can plan for the real number.',
      'Example: a $45,000 quote with a 20% contingency adds $9,000. Permits and design add $1,500, and 6 weeks at an extra $300 adds $1,800. The total is $57,300, which is 27.33% over the quote. If you guess 60% of the quote is recouped at sale, that is $27,000, leaving a net cost of $30,300.',
      'The contingency and the recoup share are your own choices, not market data, and nothing here is a resale claim. This is not financial advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much contingency should I add?', a: 'It is your call; this calculator defaults to 20%. On a $45,000 quote that is $9,000 set aside for surprises.' },
      { q: 'What is the real cost of a $45,000 renovation?', a: 'With 20% contingency, $1,500 of permits and design and $1,800 of disruption, the total is $57,300, or 27.33% over the quote.' },
      { q: 'What is the disruption cost?', a: 'Weeks living elsewhere or eating out times the extra cost per week. 6 weeks at $300 is $1,800.' },
      { q: 'Will I get the money back when I sell?', a: 'Unknown. The recoup share is only your guess. At 60% of a $45,000 quote, $27,000 is recouped and the net cost is $30,300.' },
      { q: 'Is the contingency spent for sure?', a: 'No. It is a cushion. If you do not use it, your real total is lower.' },
    ],
    sources: [],
  },
  related: ['home-maintenance-budget', 'home-replacement-reserve', 'flip-70-rule'],
  examples: [
    // contingency 45000*0.20 = 9000; disruption 6*300 = 1800; total 45000+9000+1500+1800 = 57300; recouped 45000*0.6 = 27000; net 30300; over 57300/45000-1 = 0.27333
    { values: { quote: 45000, contingency: 20, permits: 1500, weeks: 6, weekly: 300, recoup: 60 }, expect: { total: 57300, contingencyAmt: 9000, disruption: 1800, recouped: 27000, net: 30300, over: 0.273333 }, tolerance: 0.001 },
  ],
});
