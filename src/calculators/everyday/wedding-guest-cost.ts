import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY, money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'wedding-guest-cost',
  title: 'Wedding Guest Cost Calculator',
  seoTitle: 'Wedding Guest Cost Calculator',
  metaDescription: 'How much does being a wedding guest cost? Add gift, outfit, travel, hotel and childcare for each invitation and see the total per wedding, year and month.',
  updated: '2026-11-30',
  category: 'everyday',
  description: 'Add up gift, outfit, travel, hotel and childcare or pet care for one wedding, then see what all the weddings you attend cost per year and per month.',
  keywords: ['wedding guest cost', 'how much does it cost to attend a wedding', 'wedding guest budget', 'wedding season cost', 'cost of being a wedding guest'],
  inputs: [
    { id: 'gift', label: 'Gift', type: 'number', prefix: '$', default: 150, min: 0, step: 10, info: 'What you plan to spend on a gift or cash for one wedding.' },
    { id: 'outfit', label: 'Outfit', type: 'number', prefix: '$', default: 120, min: 0, step: 10, info: 'Clothes, shoes, alterations and hair for one wedding. Use zero if you will rewear something.' },
    { id: 'travel', label: 'Travel', type: 'number', prefix: '$', default: 180, min: 0, step: 10, info: 'Flights, gas, parking or rideshares for one wedding.' },
    { id: 'nights', label: 'Hotel nights', type: 'number', default: 2, min: 0, step: 1, info: 'Nights you will stay for one wedding.' },
    { id: 'rate', label: 'Hotel price per night', type: 'number', prefix: '$', default: 140, min: 0, step: 10, info: 'Nightly rate after tax, split if you share a room.' },
    { id: 'care', label: 'Childcare or pet care', type: 'number', prefix: '$', default: 60, min: 0, step: 10, info: 'Sitter, kennel or similar for one wedding.' },
    { id: 'weddings', label: 'Weddings this year', type: 'number', default: 4, min: 0, step: 1, info: 'How many weddings you will attend in the year.' },
  ],
  outputs: [
    { id: 'perWedding', label: 'Cost per wedding', format: 'currency', primary: true, info: 'Gift + outfit + travel + hotel nights × rate + care.' },
    { id: 'perYear', label: 'Cost per year', format: 'currency', info: 'Cost per wedding × weddings you attend.' },
    { id: 'perMonth', label: 'Cost per month', format: 'currency', info: 'Cost per year ÷ 12.' },
    { id: 'hotel', label: 'Hotel per wedding', format: 'currency', info: 'Nights × price per night.' },
  ],
  compute: (v) => {
    const gift = num(v.gift), outfit = num(v.outfit), travel = num(v.travel), nights = num(v.nights), rate = num(v.rate), care = num(v.care), weddings = num(v.weddings);
    const all = [gift, outfit, travel, nights, rate, care, weddings];
    if (all.some((x) => x === null)) return { perWedding: null };
    if (all.some((x) => (x as number) < 0)) return { perWedding: null, error: 'Enter zero or more for every value.' };
    const hotel = (nights as number) * (rate as number);
    const perWedding = (gift as number) + (outfit as number) + (travel as number) + hotel + (care as number);
    const perYear = perWedding * (weddings as number);
    const perMonth = perYear / 12;
    return {
      perWedding, perYear, perMonth, hotel,
      tone: 'warn',
      badge: `${money(perYear, 0)} a year`,
      note: 'i am a wedding guest, i am also broke. Only the costs you enter are counted, and every wedding differs.',
      chart: {
        type: 'donut' as const,
        title: 'Where one wedding goes',
        slices: [
          { label: 'Gift', value: gift as number },
          { label: 'Outfit', value: outfit as number },
          { label: 'Travel', value: travel as number },
          { label: 'Hotel', value: hotel },
          { label: 'Childcare or pets', value: care as number },
        ].filter((s) => s.value > 0),
        format: CURRENCY,
        centerLabel: 'per wedding',
        centerValue: money(perWedding, 0),
      },
      steps: [
        `Hotel = ${fmt(nights as number)} nights × ${money(rate as number, 0)} = ${money(hotel, 0)}`,
        `Per wedding = ${money(gift as number, 0)} + ${money(outfit as number, 0)} + ${money(travel as number, 0)} + ${money(hotel, 0)} + ${money(care as number, 0)} = ${money(perWedding, 0)}`,
        `Per year = ${money(perWedding, 0)} × ${fmt(weddings as number)} = ${money(perYear, 0)}`,
        `Per month = ${money(perYear, 0)} ÷ 12 = ${money(perMonth, 2)}`,
      ],
    };
  },
  content: {
    formula: ['Per wedding = gift + outfit + travel + (hotel nights × price per night) + childcare or pet care', 'Per year = per wedding × weddings attended', 'Per month = per year ÷ 12'],
    body: [
      'The couple pays for the wedding, but guests pay too. The gift is only one line: an outfit, the trip, a hotel and a sitter often cost more than the present.',
      'Enter what you expect to spend on one invitation to see the cost per wedding, then how many you will attend to see the year and the monthly equivalent to set aside. No norms are baked in, so use your own numbers, and set a line to zero if it does not apply.',
      'It can help to decide in advance which invitations you will accept. For the couple\'s side, see the wedding budget calculator.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A $150 gift, $120 outfit, $180 travel, two hotel nights at $140 ($280) and $60 of care come to $790 for one wedding. Four weddings cost $3,160 a year, which is $263.33 a month.'] },
    ],
    faq: [
      { q: 'How much does it cost to attend a wedding?', a: 'It depends on distance and what you buy. With the defaults, $150 gift, $120 outfit, $180 travel, $280 hotel and $60 care add up to $790 per wedding.' },
      { q: 'How much is a wedding season?', a: 'Multiply by the weddings you attend. Four weddings at $790 is $3,160 a year, or $263.33 a month.' },
      { q: 'Can I lower the cost?', a: 'Set a line to zero to see its effect, for example rewearing an outfit or sharing a hotel room, and compare the totals.' },
    ],
    sources: [],
  },
  related: ['wedding-budget', 'engagement-ring-budget', 'kettle-boil-cost'],
  examples: [
    // hotel 2 x 140 = 280; per wedding 150 + 120 + 180 + 280 + 60 = 790; year 790 x 4 = 3160; month 3160 / 12 = 263.3333
    { values: { gift: 150, outfit: 120, travel: 180, nights: 2, rate: 140, care: 60, weddings: 4 }, expect: { hotel: 280, perWedding: 790, perYear: 3160, perMonth: 263.33 }, tolerance: 0.01 },
  ],
});
