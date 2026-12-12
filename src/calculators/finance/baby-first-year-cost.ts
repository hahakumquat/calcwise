import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'baby-first-year-cost',
  title: 'Baby First-Year Cost Calculator',
  category: 'finance',
  description: 'Add up the cost of a baby in the first year from delivery, diapers, food, childcare, gear and medical costs, with a monthly figure and childcare share.',
  keywords: ['baby first year cost', 'how much does a baby cost the first year', 'new baby budget calculator', 'cost of having a baby', 'baby budget'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'delivery', label: 'Delivery and hospital out-of-pocket', type: 'number', prefix: '$', default: 3000, min: 0, step: 100, info: 'What you pay after insurance for the birth.' },
    { id: 'diapers', label: 'Diapers and wipes per month', type: 'number', prefix: '$', default: 90, min: 0, step: 5, info: 'Average monthly spend on diapers and wipes.' },
    { id: 'food', label: 'Formula or food per month', type: 'number', prefix: '$', default: 150, min: 0, step: 5, info: 'Average monthly spend on formula or baby food.' },
    { id: 'childcare', label: 'Childcare per month', type: 'number', prefix: '$', default: 1200, min: 0, step: 50, info: 'What you pay each month for daycare or a nanny.' },
    { id: 'clothes', label: 'Clothes and other per month', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'Clothes, toiletries and other small monthly items.' },
    { id: 'gear', label: 'Gear bought once', type: 'number', prefix: '$', default: 1500, min: 0, step: 100, info: 'Crib, car seat, stroller and similar.' },
    { id: 'medical', label: 'Medical visits and copays for the year', type: 'number', prefix: '$', default: 400, min: 0, step: 50, info: 'Well-baby visits, vaccines and copays you expect to pay yourself.' },
    { id: 'cmonths', label: 'Months of childcare', type: 'number', default: 12, min: 0, max: 12, step: 1, info: 'Childcare is counted only for these months. Everything else runs for 12.' },
  ],
  outputs: [
    { id: 'total', label: 'First-year total', format: 'currency', precision: 2, primary: true, info: 'Recurring costs plus one-off costs.' },
    { id: 'perMonth', label: 'Average per month', format: 'currency', precision: 2, info: 'First-year total ÷ 12.' },
    { id: 'share', label: 'Childcare share of the total', format: 'percent', precision: 1, info: 'Childcare months × monthly childcare ÷ first-year total.' },
    { id: 'oneOff', label: 'One-off costs', format: 'currency', precision: 2, info: 'Delivery, gear and medical.' },
    { id: 'recurring', label: 'Recurring costs', format: 'currency', precision: 2, info: 'Monthly costs over the year.' },
  ],
  compute: (v) => {
    const delivery = num(v.delivery);
    const diapers = num(v.diapers);
    const food = num(v.food);
    const childcare = num(v.childcare);
    const clothes = num(v.clothes);
    const gear = num(v.gear);
    const medical = num(v.medical);
    const cmonths = num(v.cmonths);
    if ([delivery, diapers, food, childcare, clothes, gear, medical, cmonths].some((x) => x === null)) return { total: null };
    const [d, di, f, c, cl, g, m, cm] = [delivery!, diapers!, food!, childcare!, clothes!, gear!, medical!, cmonths!];
    if ([d, di, f, c, cl, g, m, cm].some((x) => x < 0) || cm > 12) return { total: null };
    const base = 12 * (di + f + cl);
    const care = cm * c;
    const recurring = base + care;
    const oneOff = d + g + m;
    const total = recurring + oneOff;
    const perMonth = total / 12;
    const share = total > 0 ? care / total : 0;
    return {
      total,
      perMonth,
      share: share * 100,
      oneOff,
      recurring,
      tone: 'ok',
      badge: `${fmt(perMonth)} a month on average`,
      note: `Recurring costs come to ${money(recurring)} and one-off costs to ${money(oneOff)}, a first-year total of ${money(total)}. Childcare is ${fmt(share * 100, 1)}% of it. These are your own inputs, not national averages, and lost income is not included.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the first year goes',
        categories: ['Childcare', 'Diapers, food, clothes', 'Delivery', 'Gear', 'Medical'],
        series: [{ name: 'Cost', values: [+care.toFixed(2), +base.toFixed(2), +d.toFixed(2), +g.toFixed(2), +m.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Recurring = 12 × (${money(di)} + ${money(f)} + ${money(cl)}) + ${fmt(cm)} × ${money(c)} = ${money(recurring)}`,
        `One-off = ${money(d)} + ${money(g)} + ${money(m)} = ${money(oneOff)}`,
        `Total = ${money(recurring)} + ${money(oneOff)} = ${money(total)}; per month = ${money(total)} ÷ 12 = ${money(perMonth)}`,
      ],
    };
  },
  content: {
    formula: [
      'Recurring = 12 × (diapers + food + clothes) + childcare months × monthly childcare',
      'One-off = delivery + gear + medical',
      'First-year total = recurring + one-off',
      'Average per month = first-year total ÷ 12',
    ],
    body: [
      'The first year with a baby mixes one-off costs, like delivery and gear, with monthly costs that never stop. This calculator adds them all up from your own numbers and shows the monthly average and how much of it is childcare.',
      'Example: diapers $90, food $150 and clothes $60 a month come to $300, or $3,600 a year. Childcare at $1,200 for 12 months is $14,400. Recurring costs are $18,000. Delivery $3,000, gear $1,500 and medical $400 add $4,900 once. The total is $22,900, or $1,908.33 a month, and childcare is 62.9% of it.',
      'Nothing here is a national average; every figure is yours. Lost or reduced income is not included, so pair it with the parental leave pay gap calculator. This is not financial advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a baby cost in the first year?', a: 'It depends on your inputs. With $300 a month of diapers, food and clothes, $1,200 a month of childcare and $4,900 of one-off costs, the first year is $22,900.' },
      { q: 'Are these national averages?', a: 'No. Every figure is your own input, so the result reflects your plan rather than a survey.' },
      { q: 'Does it include lost income from leave?', a: 'No. Use the parental leave pay gap calculator for the pay you give up and add the gap to your budget.' },
      { q: 'What if I only pay for childcare part of the year?', a: 'Set the months of childcare. Childcare is counted only for those months, and everything else runs for 12.' },
      { q: 'Why is childcare so large a share?', a: 'It is usually the biggest monthly cost. In the example, $14,400 of $22,900 is childcare, or 62.9%.' },
    ],
    sources: [],
  },
  related: ['parental-leave-pay-gap', 'diaper-cost', 'childcare-vs-work'],
  examples: [
    // recurring 12*(90+150+60) + 12*1200 = 3600 + 14400 = 18000; oneOff 3000+1500+400 = 4900; total 22900; /12 = 1908.3333; share 14400/22900 = 62.88%
    { values: { delivery: 3000, diapers: 90, food: 150, childcare: 1200, clothes: 60, gear: 1500, medical: 400, cmonths: 12 }, expect: { total: 22900, perMonth: 1908.3333, share: 62.8821, oneOff: 4900, recurring: 18000 }, tolerance: 0.001 },
  ],
});
