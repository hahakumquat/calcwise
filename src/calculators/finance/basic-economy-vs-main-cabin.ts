import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'basic-economy-vs-main-cabin',
  title: 'Basic Economy vs Main Cabin Calculator',
  category: 'finance',
  description: 'Compare basic economy plus bag and seat fees against a main cabin fare for your whole group, and see which is cheaper and by how much.',
  keywords: ['basic economy vs main cabin', 'is basic economy worth it', 'basic economy bag fees', 'basic economy seat selection cost', 'main cabin vs basic economy'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'travelers', label: 'Travelers', type: 'number', default: 2, min: 1, step: 1, info: 'Number of people flying on the same fares.' },
    { id: 'basic', label: 'Basic economy fare each', type: 'number', prefix: '$', default: 198, min: 0, step: 5, info: 'Round-trip basic economy fare per person.' },
    { id: 'main', label: 'Main cabin fare each', type: 'number', prefix: '$', default: 268, min: 0, step: 5, info: 'Round-trip main cabin fare per person.' },
    { id: 'bags', label: 'Checked bags per traveler', type: 'number', default: 1, min: 0, step: 1, info: 'Bags each person checks on the trip.' },
    { id: 'bagfee', label: 'Bag fee per bag, round trip', type: 'number', prefix: '$', default: 70, min: 0, step: 5, info: 'What the airline charges to check one bag both ways.' },
    { id: 'seat', label: 'Seat selection each, round trip', type: 'number', prefix: '$', default: 30, min: 0, step: 5, info: 'What you pay per person to pick a seat. Use 0 if you will take any seat.' },
  ],
  outputs: [
    { id: 'diff', label: 'Main cabin saves (negative = basic is cheaper)', format: 'currency', precision: 2, primary: true, info: 'Basic economy total minus main cabin total, for the whole group.' },
    { id: 'basicTotal', label: 'Basic economy total with extras', format: 'currency', precision: 2, info: '(Basic fare + bags × bag fee + seat) × travelers.' },
    { id: 'mainTotal', label: 'Main cabin total', format: 'currency', precision: 2, info: 'Main fare × travelers. Assumes main cabin includes the bag and seat.' },
    { id: 'extras', label: 'Extras per traveler on basic', format: 'currency', precision: 2, info: 'Bags × bag fee + seat selection.' },
    { id: 'gap', label: 'Fare gap per traveler', format: 'currency', precision: 2, info: 'Main cabin fare minus basic fare.' },
  ],
  compute: (v) => {
    const travelers = num(v.travelers);
    const basic = num(v.basic);
    const main = num(v.main);
    const bags = num(v.bags);
    const bagfee = num(v.bagfee);
    const seat = num(v.seat);
    if ([travelers, basic, main, bags, bagfee, seat].some((x) => x === null)) return { diff: null };
    const [t, b, m, g, bf, s] = [travelers!, basic!, main!, bags!, bagfee!, seat!];
    if (t < 1 || [b, m, g, bf, s].some((x) => x < 0)) return { diff: null };
    const extras = g * bf + s;
    const basicTotal = (b + extras) * t;
    const mainTotal = m * t;
    const diff = basicTotal - mainTotal;
    const gap = m - b;
    const mainWins = diff > 0;
    const even = Math.abs(diff) < 0.005;
    return {
      diff,
      basicTotal,
      mainTotal,
      extras,
      gap,
      tone: mainWins ? 'good' : 'ok',
      badge: even ? 'About the same' : mainWins ? `Main cabin is ${money(diff)} cheaper` : `Basic is ${money(-diff)} cheaper`,
      note: `Basic economy comes to ${money(basicTotal)} with extras (${money(extras)} each on top of the fare) against ${money(mainTotal)} for main cabin. The fare gap is ${money(gap)} each. This assumes main cabin includes your bag and a seat of your choice, so check the fare rules, and basic economy usually allows no free changes.`,
      chart: {
        type: 'bar' as const,
        title: 'Total for the group',
        categories: ['Basic economy fares', 'Basic extras', 'Main cabin'],
        series: [{ name: 'Cost', values: [+(b * t).toFixed(2), +(extras * t).toFixed(2), +mainTotal.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: mainWins ? 2 : 0,
      },
      steps: [
        `Extras each = ${fmt(g)} × ${money(bf)} + ${money(s)} = ${money(extras)}`,
        `Basic total = (${money(b)} + ${money(extras)}) × ${fmt(t)} = ${money(basicTotal)}`,
        `Main total = ${money(m)} × ${fmt(t)} = ${money(mainTotal)}; difference = ${money(basicTotal)} - ${money(mainTotal)} = ${money(diff)}`,
      ],
    };
  },
  content: {
    formula: [
      'Extras per traveler = checked bags × bag fee + seat selection',
      'Basic total = (basic fare + extras) × travelers',
      'Main total = main cabin fare × travelers (assumed to include the bag and seat)',
      'Difference = basic total - main total',
    ],
    body: [
      'Basic economy looks cheaper until you add the bag and seat fees. This calculator adds those extras to the basic fare and compares the total with the main cabin fare for your whole group, so you can see which one really costs less.',
      'Example: two travelers, basic at $198 and main cabin at $268 each. On basic, one checked bag at $70 and a $30 seat add $100 each, so the total is (198 + 100) × 2 = $596. Main cabin is 268 × 2 = $536. Main cabin is $60 cheaper, $30 each, because the extras of $100 are larger than the $70 fare gap.',
      'The comparison assumes the main cabin fare includes your bag and a seat you can pick. Some airlines or routes charge for these on main cabin too, so compare the fare rules first. Rules and prices change by airline. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is basic economy worth it?', a: 'Only if the extras you need cost less than the fare gap. In the example the gap is $70 but the bag and seat add $100, so main cabin wins by $30 each, or $60 for two.' },
      { q: 'Does main cabin always include a bag and seat?', a: 'Not on every airline or route. This calculator assumes it does. Check the fare rules before you rely on that.' },
      { q: 'What if I only bring a carry-on?', a: 'Set checked bags to 0. Most basic economy fares still allow a personal item, but many airlines charge for a full-size carry-on, so check yours. Enter any carry-on fee as the bag fee.' },
      { q: 'What about change and cancellation fees?', a: 'They are not in the total. Basic economy usually cannot be changed for free, while main cabin often can, which is extra value if your plans might move.' },
      { q: 'How do I find the break-even?', a: 'Compare the fare gap per traveler with the extras per traveler. If the extras are above the gap, main cabin is cheaper. In the example, $100 of extras beats the $70 gap.' },
    ],
    sources: [],
  },
  related: ['excess-baggage-fee', 'trip-budget', 'rental-car-total-cost'],
  examples: [
    // extras = 1*70 + 30 = 100; basic = (198+100)*2 = 596; main = 268*2 = 536; diff = 60; gap = 70
    { values: { travelers: 2, basic: 198, main: 268, bags: 1, bagfee: 70, seat: 30 }, expect: { diff: 60, basicTotal: 596, mainTotal: 536, extras: 100, gap: 70 }, tolerance: 0.001 },
  ],
});
