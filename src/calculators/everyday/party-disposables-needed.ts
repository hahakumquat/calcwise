import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const up = (x: number) => Math.ceil(Math.round(x * 1e9) / 1e9 - 1e-9);

export default defineCalculator({
  slug: 'party-disposables-needed',
  title: 'Party Plates, Napkins and Cups Calculator',
  category: 'everyday',
  description: 'How many paper plates, napkins and cups for a party? Enter guests, how many each person uses and a spare cushion to get the totals to buy.',
  keywords: ['how many paper plates for a party', 'party napkins per guest', 'how many cups for a party', 'party supplies calculator', 'disposable tableware amount'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 25, min: 1, step: 1, info: 'Everyone who will use plates, napkins and cups, including you.' },
    { id: 'platesEach', label: 'Plates per guest', type: 'number', default: 2, min: 0, step: 0.5, info: 'Many guests go back for a second plate or dessert plate.' },
    { id: 'napkinsEach', label: 'Napkins per guest', type: 'number', default: 4, min: 0, step: 1, info: 'Total across the whole party.' },
    { id: 'cupsEach', label: 'Cups per guest', type: 'number', default: 3, min: 0, step: 0.5, info: 'Guests often set down a cup and grab a new one.' },
    { id: 'extra', label: 'Spare cushion', type: 'number', suffix: '%', default: 10, min: 0, step: 5, info: 'Extra in case more people show up or things spill.' },
  ],
  outputs: [
    { id: 'plates', label: 'Plates', format: 'integer', primary: true, info: 'Guests × plates each × (1 + spare), rounded up.' },
    { id: 'napkins', label: 'Napkins', format: 'integer', info: 'Guests × napkins each × (1 + spare), rounded up.' },
    { id: 'cups', label: 'Cups', format: 'integer', info: 'Guests × cups each × (1 + spare), rounded up.' },
  ],
  compute: (v) => {
    const g = num(v.guests), p = num(v.platesEach), n = num(v.napkinsEach), c = num(v.cupsEach), x = num(v.extra);
    if ([g, p, n, c, x].some((q) => q === null)) return { plates: null };
    if (g! < 1 || p! < 0 || n! < 0 || c! < 0 || x! < 0) return { plates: null, error: 'Enter at least 1 guest, and plates, napkins, cups and spare of 0 or more.' };
    const f = 1 + x! / 100;
    const plates = up(g! * p! * f);
    const napkins = up(g! * n! * f);
    const cups = up(g! * c! * f);
    return {
      plates,
      napkins,
      cups,
      chart: {
        type: 'bar',
        title: 'Totals to buy',
        categories: ['Plates', 'Napkins', 'Cups'],
        series: [{ name: 'Count', values: [plates, napkins, cups] }],
        format: { format: 'integer' },
      },
      tone: 'good',
      badge: `${fmt(plates)} plates, ${fmt(napkins)} napkins, ${fmt(cups)} cups`,
      steps: [
        `Plates = ${fmt(g!)} × ${fmt(p!)} × ${fmt(+f.toFixed(4))} = ${fmt(+(g! * p! * f).toFixed(2))}, rounded up = ${fmt(plates)}`,
        `Napkins = ${fmt(g!)} × ${fmt(n!)} × ${fmt(+f.toFixed(4))} = ${fmt(+(g! * n! * f).toFixed(2))}, rounded up = ${fmt(napkins)}`,
        `Cups = ${fmt(g!)} × ${fmt(c!)} × ${fmt(+f.toFixed(4))} = ${fmt(+(g! * c! * f).toFixed(2))}, rounded up = ${fmt(cups)}`,
      ],
      note: 'Packs come in set sizes, so round up to the next full pack when you shop.',
    };
  },
  content: {
    formula: [
      'Plates = guests × plates each × (1 + spare ÷ 100), rounded up',
      'Napkins = guests × napkins each × (1 + spare ÷ 100), rounded up',
      'Cups = guests × cups each × (1 + spare ÷ 100), rounded up',
    ],
    body: [
      'Running out of plates halfway through a party is a hassle, and so is a closet full of leftovers. Set how many of each one guest is likely to use and this tool scales it to your guest list.',
      'The defaults are a starting point only. Longer parties, buffets with dessert and kids all change how much people use, so adjust the per-guest numbers to suit.',
      'Everything runs in your browser and nothing is stored. See also the party drinks and party food quantity calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many plates for 25 guests at 2 each?', a: '25 × 2 = 50, and with 10% spare that is 55 plates.' },
      { q: 'How many napkins is that at 4 each?', a: '25 × 4 = 100, and with 10% spare that is 110 napkins.' },
      { q: 'How many cups at 3 each?', a: '25 × 3 = 75, and with 10% spare that is 82.5, rounded up to 83 cups.' },
      { q: 'Can I change the numbers per guest?', a: 'Yes. Edit plates, napkins and cups per guest to match your menu and how long the party runs.' },
    ],
    sources: [],
  },
  related: ['party-drinks', 'party-food-quantity', 'party-seating', 'party-playlist-length'],
  examples: [
    // 25*2*1.1 = 55; 25*4*1.1 = 110; 25*3*1.1 = 82.5 -> 83
    { values: { guests: 25, platesEach: 2, napkinsEach: 4, cupsEach: 3, extra: 10 }, expect: { plates: 55, napkins: 110, cups: 83 }, tolerance: 1e-6 },
    // 10 guests, no spare: 10*1 = 10; 10*2 = 20; 10*1 = 10
    { values: { guests: 10, platesEach: 1, napkinsEach: 2, cupsEach: 1, extra: 0 }, expect: { plates: 10, napkins: 20, cups: 10 }, tolerance: 1e-6 },
  ],
});
