import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'red-envelope-budget',
  title: 'Red Envelope Budget Calculator',
  category: 'everyday',
  description: 'Plan Lunar New Year red envelopes: total cash, how many envelopes to buy with spares for surprise visitors, and the average amount per envelope.',
  keywords: ['red envelope budget', 'lunar new year red envelope calculator', 'hongbao budget', 'how many red envelopes to buy', 'lunar new year gift budget'],
  updated: '2026-12-01',
  inputs: [
    { id: 'n1', label: 'Group 1 people', type: 'number', default: 4, min: 0, step: 1, info: 'How many people in your first group, for example children.' },
    { id: 'a1', label: 'Group 1 amount per envelope', type: 'number', prefix: '$', default: 20, min: 0, step: 1, info: 'Amounts vary by family and place, so use what suits you.' },
    { id: 'n2', label: 'Group 2 people', type: 'number', default: 3, min: 0, step: 1, info: 'How many people in your second group, for example elders.' },
    { id: 'a2', label: 'Group 2 amount per envelope', type: 'number', prefix: '$', default: 50, min: 0, step: 1, info: 'The amount you plan to put in each envelope for this group.' },
    { id: 'n3', label: 'Group 3 people', type: 'number', default: 5, min: 0, step: 1, info: 'How many people in your third group, for example colleagues or friends.' },
    { id: 'a3', label: 'Group 3 amount per envelope', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'The amount you plan to put in each envelope for this group.' },
    { id: 'spare', label: 'Spare envelopes', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 1, info: 'Extra envelopes for surprise visitors, as a percent of the people above. Rounded up.' },
  ],
  outputs: [
    { id: 'cash', label: 'Cash to prepare', format: 'currency', primary: true, info: 'Sum of people × amount for the three groups, before spares.' },
    { id: 'people', label: 'People', format: 'integer', info: 'Total head count across the three groups.' },
    { id: 'spares', label: 'Spare envelopes', format: 'integer', info: 'People × spare percent, rounded up.' },
    { id: 'envelopes', label: 'Envelopes to buy', format: 'integer', info: 'People plus spare envelopes.' },
    { id: 'avg', label: 'Average envelope', format: 'currency', info: 'Cash ÷ people.' },
    { id: 'cashSpare', label: 'Cash with spares', format: 'currency', info: 'Cash plus the spare envelopes filled at the average amount.' },
  ],
  compute: (v) => {
    const n1 = num(v.n1), a1 = num(v.a1), n2 = num(v.n2), a2 = num(v.a2), n3 = num(v.n3), a3 = num(v.a3), sp = num(v.spare);
    if ([n1, a1, n2, a2, n3, a3, sp].some((x) => x === null)) return { cash: null };
    if ([n1, a1, n2, a2, n3, a3, sp].some((x) => x! < 0) || ![n1, n2, n3].every((x) => Number.isInteger(x))) {
      return { cash: null, error: 'Enter whole numbers of people and amounts of 0 or more.' };
    }
    const people = n1! + n2! + n3!;
    if (people === 0) return { cash: null, error: 'Add at least one person to plan envelopes.' };
    const cash = n1! * a1! + n2! * a2! + n3! * a3!;
    const spares = Math.ceil((people * sp!) / 100);
    const envelopes = people + spares;
    const avg = cash / people;
    const cashSpare = cash + spares * avg;
    return {
      cash,
      people,
      spares,
      envelopes,
      avg,
      cashSpare,
      tone: 'ok',
      badge: `${fmt(envelopes)} envelopes to buy`,
      chart: {
        type: 'bar',
        title: 'Cash by group',
        categories: ['Group 1', 'Group 2', 'Group 3'],
        series: [{ name: 'Dollars', values: [n1! * a1!, n2! * a2!, n3! * a3!] }],
        format: { format: 'currency' },
      },
      steps: [
        `Cash = ${fmt(n1!)} × $${fmt(a1!)} + ${fmt(n2!)} × $${fmt(a2!)} + ${fmt(n3!)} × $${fmt(a3!)} = $${fmt(+cash.toFixed(2))}`,
        `Spare envelopes = ${fmt(people)} × ${fmt(sp!)}% = ${fmt(spares)} (rounded up)`,
        `Envelopes to buy = ${fmt(people)} + ${fmt(spares)} = ${fmt(envelopes)}`,
        `Average = $${fmt(+cash.toFixed(2))} ÷ ${fmt(people)} = $${fmt(+avg.toFixed(2))}`,
        `Cash with spares = $${fmt(+cash.toFixed(2))} + ${fmt(spares)} × $${fmt(+avg.toFixed(2))} = $${fmt(+cashSpare.toFixed(2))}`,
      ],
      note: 'Customs differ by family and region, including amounts and whether to use even numbers. Use whatever fits yours.',
    };
  },
  content: {
    formula: [
      'Cash = sum of (people × amount per envelope) for each group',
      'Spare envelopes = people × spare percent ÷ 100, rounded up',
      'Envelopes to buy = people + spare envelopes',
      'Average envelope = cash ÷ people',
      'Cash with spares = cash + spare envelopes × average envelope',
    ],
    body: [
      'Red envelopes are easy to under-prepare. This tool adds up the cash for each group you plan to give to, then adds a few spare envelopes so a surprise visitor does not catch you empty-handed.',
      'Amounts, group sizes and customs vary a lot between families and places, so every number here is yours to set. The cash with spares figure fills the extra envelopes at your average amount, which is a simple planning assumption.',
      'Everything runs in your browser and nothing is stored. For gifts in general, see the gift budget calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much cash do the defaults add up to?', a: '4 × $20 + 3 × $50 + 5 × $10 is $280.' },
      { q: 'How many envelopes should I buy?', a: '12 people plus 10% spares is 12 + 2 = 14 envelopes, because 1.2 rounds up to 2.' },
      { q: 'What is the average envelope?', a: '$280 ÷ 12 people is $23.33.' },
      { q: 'How much cash do I need with spares?', a: '$280 + 2 × $23.33 is $326.67.' },
    ],
    sources: [],
  },
  related: ['gift-budget', 'holiday-tipping-budget', 'group-gift-split'],
  examples: [
    // 80+150+50=280; 12 people; ceil(1.2)=2; 14; 280/12=23.3333; 280+46.6667=326.6667
    { values: { n1: 4, a1: 20, n2: 3, a2: 50, n3: 5, a3: 10, spare: 10 }, expect: { cash: 280, people: 12, spares: 2, envelopes: 14, avg: 23.333333, cashSpare: 326.666667 }, tolerance: 1e-4 },
    // 200+40+0=240; 3 people; ceil(1.5)=2; 5; 80; 240+160=400
    { values: { n1: 2, a1: 100, n2: 1, a2: 40, n3: 0, a3: 10, spare: 50 }, expect: { cash: 240, people: 3, spares: 2, envelopes: 5, avg: 80, cashSpare: 400 }, tolerance: 1e-6 },
  ],
});
