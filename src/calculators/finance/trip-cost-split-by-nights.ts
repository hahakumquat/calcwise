import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const usd = (x: number) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const LETTERS = 'ABCDEFGH';

export default defineCalculator({
  slug: 'trip-cost-split-by-nights',
  title: 'Trip Cost Split by Nights Stayed Calculator',
  category: 'finance',
  description: 'Split a group trip fairly when people stay different numbers of nights. Lodging is shared by person-nights and other costs are split equally. Up to 8 people.',
  keywords: ['split trip cost by nights', 'group trip cost split', 'airbnb split different nights', 'ski trip cost split', 'fair split by person nights', 'vacation rental split'],
  updated: '2026-11-28',
  inputs: [
    { id: 'lodging', label: 'Lodging total', type: 'number', default: 1200, min: 0, step: 50, prefix: '$', info: 'The whole lodging bill, split by person-nights.' },
    { id: 'shared', label: 'Shared costs split equally', type: 'number', default: 600, min: 0, step: 25, prefix: '$', info: 'Groceries, a car, lift tickets or anything everyone pays the same share of.' },
    { id: 'nights', label: 'Nights each person stayed', type: 'list', default: '5, 5, 3', placeholder: 'e.g. 5, 5, 3', help: 'One number per person, 2 to 8 people, in order (A, B, C ...)', info: 'Nights stayed by each person, separated by commas, spaces or new lines. Use 0 for someone who stayed no nights but still shares the equal costs.' },
  ],
  outputs: [
    { id: 'rate', label: 'Lodging per person-night', format: 'currency', primary: true, info: 'Lodging total divided by all person-nights.' },
    { id: 'personNights', label: 'Total person-nights', precision: 0, info: 'The nights of all people added together.' },
    { id: 'sharedEach', label: 'Shared costs each', format: 'currency', info: 'Shared costs divided equally. Any spare cent goes to person A.' },
    { id: 'highest', label: 'Highest total share', format: 'currency', info: 'The largest total any one person pays.' },
    { id: 'lowest', label: 'Lowest total share', format: 'currency', info: 'The smallest total any one person pays.' },
    { id: 'total', label: 'Total of all shares', format: 'currency', info: 'Should equal lodging plus shared costs.' },
  ],
  compute: (v) => {
    const lodging = num(v.lodging), shared = num(v.shared);
    const raw = Array.isArray(v.nights) ? (v.nights as unknown[]).map((x) => Number(x)) : [];
    if (lodging === null || shared === null || raw.length === 0) return { rate: null };
    if (raw.some((x) => !Number.isFinite(x))) return { rate: null };
    if (lodging < 0 || shared < 0) return { rate: null, error: 'Costs cannot be negative.' };
    if (raw.some((x) => x < 0)) return { rate: null, error: 'Nights cannot be negative.' };
    if (raw.length < 2 || raw.length > 8) return { rate: null, error: 'Enter nights for between 2 and 8 people.' };
    const pn = raw.reduce((a, b) => a + b, 0);
    if (pn <= 0) return { rate: null, error: 'At least one person needs to have stayed a night.' };

    const people = raw.length;
    const lodgeCents = Math.round(lodging * 100);
    const sharedCents = Math.round(shared * 100);
    const lodgeShares = raw.map((n) => Math.round((lodgeCents * n) / pn));
    lodgeShares[0] += lodgeCents - lodgeShares.reduce((a, b) => a + b, 0);
    const baseShared = Math.floor(sharedCents / people);
    const sharedShares = raw.map(() => baseShared);
    sharedShares[0] += sharedCents - baseShared * people;
    const totals = lodgeShares.map((c, i) => (c + sharedShares[i]) / 100);
    const rate = lodging / pn;
    const grand = totals.reduce((a, b) => a + b, 0);
    return {
      rate,
      personNights: pn,
      sharedEach: baseShared / 100,
      highest: Math.max(...totals),
      lowest: Math.min(...totals),
      total: Math.round(grand * 100) / 100,
      tone: 'good' as const,
      badge: `${usd(rate)} per person-night`,
      note: 'Arithmetic only. Rooms of different quality are not weighted, and nothing is stored. Any rounding cent is added to person A.',
      chart: {
        type: 'bar',
        title: 'Total each person pays',
        categories: raw.map((_, i) => 'Person ' + LETTERS[i]),
        series: [{ name: 'Lodging', values: lodgeShares.map((c) => c / 100) }, { name: 'Shared', values: sharedShares.map((c) => c / 100) }],
        stacked: true,
        format: { format: 'currency' },
      },
      steps: [
        `Person-nights = ${raw.join(' + ')} = ${pn}`,
        `Rate = ${usd(lodging)} ÷ ${pn} = ${usd(rate)} per person-night`,
        `Shared each = ${usd(shared)} ÷ ${people} = ${usd(baseShared / 100)}`,
        ...raw.map((n, i) => `Person ${LETTERS[i]}: ${usd(lodgeShares[i] / 100)} lodging (${n} nights) + ${usd(sharedShares[i] / 100)} shared = ${usd(totals[i])}`),
      ],
    };
  },
  content: {
    formula: [
      'Person-nights = sum of everyone\'s nights',
      'Rate = lodging ÷ person-nights',
      'Share = rate × own nights + shared costs ÷ number of people',
    ],
    body: [
      'When some friends come for the whole trip and others only for a long weekend, an equal split is not fair. This calculator splits the lodging by person-nights, so each person pays for the nights they stayed, and splits other shared costs equally.',
      'Enter the lodging total, the shared costs and one nights figure per person, in order. People are labelled A, B, C and so on. Use 0 nights for someone who joins the shared costs but did not stay.',
      'It is arithmetic only. Rooms of different quality are not weighted, and nothing you type is stored or sent anywhere. Any cent left over from rounding is added to person A so the shares add up exactly.',
    ],
    faq: [
      { q: 'How is the lodging split?', a: 'By person-nights. With $1,200 and nights of 5, 5 and 3 there are 13 person-nights, so $92.31 per person-night: A and B pay $461.54 each, C pays $276.92.' },
      { q: 'How are shared costs split?', a: 'Equally. $600 across 3 people is $200.00 each.' },
      { q: 'What does each person pay in total?', a: 'A $661.54, B $661.54 and C $476.92, which add to $1,800.00.' },
      { q: 'What happens to the rounding cents?', a: 'They are added to person A, so the shares always add up to the lodging plus shared total.' },
      { q: 'Can someone stay zero nights?', a: 'Yes. They pay no lodging but still pay an equal share of the shared costs. At least one person must have stayed a night.' },
    ],
    sources: [],
  },
  related: ['bill-splitter', 'rent-split', 'trip-budget'],
  examples: [
    // 1200/13 = 92.3077; A,B 461.54 (461.538), C 276.92; shared 200 each; totals 661.54, 661.54, 476.92 = 1800
    { values: { lodging: 1200, shared: 600, nights: [5, 5, 3] }, expect: { rate: 1200 / 13, personNights: 13, sharedEach: 200, highest: 661.54, lowest: 476.92, total: 1800 }, tolerance: 1e-6 },
    // 100/3 = 33.33 each -> 99.99, spare cent to A = 33.34; shared 10/3 = 3.33 each, spare cent to A = 3.34; A 36.68, B 36.66, C 36.66 = 110.00
    { values: { lodging: 100, shared: 10, nights: [1, 1, 1] }, expect: { personNights: 3, sharedEach: 3.33, highest: 36.68, lowest: 36.66, total: 110 }, tolerance: 1e-6 },
  ],
});
