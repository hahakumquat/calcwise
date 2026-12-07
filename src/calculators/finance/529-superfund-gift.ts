import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

export default defineCalculator({
  slug: '529-superfund-gift',
  title: '529 Superfunding Calculator: 5-Year Gift Limit',
  category: 'finance',
  description: 'Check how much you can put in a 529 at once with the five-year gift tax election, for one giver or a married couple, and see room left or any excess.',
  keywords: ['529 superfunding', '529 superfund calculator', '5 year gift tax election 529', 'front load 529 gift tax', 'form 709 529 five year'],
  updated: '2026-12-01',
  inputs: [
    { id: 'exclusion', label: 'Annual exclusion per giver', type: 'number', prefix: '$', default: 19000, min: 0, step: 500, info: 'The IRS annual gift tax exclusion per recipient. The default is a placeholder, so check the current figure on the IRS gift tax page and edit it if needed.' },
    {
      id: 'givers',
      label: 'Giving as',
      type: 'select',
      segmented: true,
      default: '1',
      options: [
        { value: '1', label: 'One person' },
        { value: '2', label: 'Married couple' },
      ],
      info: 'A married couple can each use their own exclusion, which doubles the limit. Splitting gifts between spouses requires filing Form 709.',
    },
    { id: 'contribution', label: 'Planned 529 contribution', type: 'number', prefix: '$', default: 60000, min: 0, step: 1000, info: 'The lump sum you plan to put into this child\'s 529 plan.' },
    { id: 'prior', label: 'Other gifts to this child this year', type: 'number', prefix: '$', default: 0, min: 0, step: 500, info: 'Cash or other gifts already given to the same child this calendar year. They use up part of the same limit. Leave out tuition or medical bills paid directly to the provider.' },
    { id: 'years', label: 'Years to spread the gift', type: 'number', default: 5, min: 1, max: 5, step: 1, info: 'The election treats the gift as made evenly over up to 5 years. Use 5 for superfunding.' },
  ],
  outputs: [
    { id: 'room', label: 'Room left under the limit', format: 'currency', precision: 0, primary: true, info: 'Limit − other gifts − planned contribution, never below zero.' },
    { id: 'limit', label: 'Superfund limit', format: 'currency', precision: 0, info: 'Annual exclusion × years × givers.' },
    { id: 'excess', label: 'Over the limit', format: 'currency', precision: 0, info: 'The part of your gifts above the limit. It needs a Form 709 and counts against the lifetime exemption; it is usually not taxed right away.' },
    { id: 'form709', label: 'Form 709 needed?', format: 'text', info: 'Using the five-year election, splitting gifts as a couple, or going over the exclusion generally requires filing Form 709. Not tax advice.' },
  ],
  compute: (v) => {
    const ex = num(v.exclusion), g = Number(v.givers), c = num(v.contribution), p = num(v.prior), y = num(v.years);
    if ([ex, g, c, p, y].some((x) => x === null)) return { room: null };
    if (ex! < 0 || c! < 0 || p! < 0) return { room: null, error: 'Enter values of 0 or more.' };
    if (y! < 1 || y! > 5 || !Number.isInteger(y!)) return { room: null, error: 'Years must be a whole number from 1 to 5.' };
    const givers = g === 2 ? 2 : 1;
    const limit = ex! * y! * givers;
    const used = c! + p!;
    const room = Math.max(0, limit - used);
    const excess = Math.max(0, used - limit);
    const needs709 = y! > 1 || givers === 2 || excess > 0;
    return {
      room,
      limit,
      excess,
      form709: needs709 ? 'Yes, file Form 709' : 'Not for this gift alone',
      tone: excess > 0 ? 'warn' : 'good',
      badge: excess > 0 ? `${money(excess)} over the limit` : `${money(room)} of room left`,
      chart: {
        type: 'bar',
        title: 'Your gifts vs the superfund limit',
        categories: ['Limit', 'Your gifts'],
        series: [{ name: 'Amount', values: [limit, used] }],
        format: { format: 'currency', precision: 0 },
        highlight: excess > 0 ? 1 : 0,
      },
      steps: [
        `Limit = ${money(ex!)} × ${y} years × ${givers} giver${givers > 1 ? 's' : ''} = ${money(limit)}`,
        `Gifts counted = ${money(c!)} + ${money(p!)} = ${money(used)}`,
        excess > 0 ? `Over the limit = ${money(used)} − ${money(limit)} = ${money(excess)}` : `Room left = ${money(limit)} − ${money(used)} = ${money(room)}`,
      ],
      note: 'General information, not tax advice. If the giver dies within the election period, part of the gift can be pulled back into their estate. Talk to a tax professional.',
    };
  },
  content: {
    formula: [
      'Limit = annual exclusion × years (up to 5) × number of givers',
      'Gifts counted = planned 529 contribution + other gifts to the same child this year',
      'Room left = limit − gifts counted (never below zero); over the limit = gifts counted − limit',
    ],
    body: [
      'A 529 plan contribution counts as a gift. The five-year election lets you treat a lump sum as if you gave it evenly over five years, so you can put in up to five times the annual exclusion at once without it counting against your lifetime exemption. With a $19,000 exclusion that is $95,000 for one giver, or $190,000 for a married couple.',
      'The $19,000 default is a placeholder. The IRS adjusts the annual exclusion over time, so check the current figure on the IRS gift tax page and edit the first field. The election is made on Form 709, and a married couple splitting a gift also files it.',
      'If a giver dies during the five years, part of the gifted amount can be pulled back into their estate. This is general information, not tax advice, so confirm details with a tax professional. Everything runs in your browser and nothing is saved.',
    ],
    sections: [],
    faq: [
      { q: 'How much can I superfund a 529?', a: 'With the default $19,000 exclusion, one giver can contribute up to $95,000 (19,000 × 5) per child, and a married couple up to $190,000. Edit the exclusion if the current IRS figure differs.' },
      { q: 'How much room is left for a $60,000 contribution?', a: 'For one giver at the defaults, the limit is $95,000, so a $60,000 contribution leaves $35,000 of room.' },
      { q: 'Do I need to file Form 709?', a: 'Yes if you use the five-year election, split gifts as a married couple, or go over the exclusion. The calculator says so in the last result. This is not tax advice.' },
      { q: 'What if I go over the limit?', a: 'The excess is treated as a gift in the first year and reported on Form 709. It reduces your lifetime exemption and is usually not taxed right away. Ask a tax professional.' },
    ],
    sources: [
      { label: 'IRS: Frequently asked questions on gift taxes', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/frequently-asked-questions-on-gift-taxes' },
      { label: 'IRS: Form 709', url: 'https://www.irs.gov/forms-pubs/about-form-709' },
    ],
  },
  related: ['gift-tax-annual-exclusion', '529-state-deduction', 'gift-budget', 'gift-card-balance'],
  examples: [
    // limit 19000*5*1 = 95000; used 60000; room 35000; excess 0
    { values: { exclusion: 19000, givers: '1', contribution: 60000, prior: 0, years: 5 }, expect: { limit: 95000, room: 35000, excess: 0 } },
    // limit 19000*5*2 = 190000; used 200000+10000 = 210000; room 0; excess 20000
    { values: { exclusion: 19000, givers: '2', contribution: 200000, prior: 10000, years: 5 }, expect: { limit: 190000, room: 0, excess: 20000 } },
    // limit 19000*3*2 = 114000; used 100000+4000 = 104000; room 10000
    { values: { exclusion: 19000, givers: '2', contribution: 100000, prior: 4000, years: 3 }, expect: { limit: 114000, room: 10000, excess: 0 } },
  ],
});
