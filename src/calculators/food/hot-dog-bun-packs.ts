import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'hot-dog-bun-packs',
  title: 'Hot Dog and Bun Packs Calculator',
  category: 'food',
  description: 'Why do hot dogs come in 10s and buns in 8s? Enter guests and dogs each to see packs of dogs and buns to buy, plus how many of each you will have left over.',
  keywords: ['hot dog buns calculator', 'how many hot dogs per person', 'hot dog packs of 10 buns packs of 8', 'cookout hot dogs', 'hot dog bun leftovers'],
  updated: '2026-12-01',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 20, min: 1, step: 1, info: 'How many people will eat hot dogs.' },
    { id: 'each', label: 'Hot dogs per guest', type: 'number', default: 2, min: 0, step: 0.5, info: 'Average hot dogs each guest eats.' },
    { id: 'extra', label: 'Extra for seconds', type: 'number', suffix: '%', default: 10, min: 0, step: 5, info: 'A cushion for guests who go back for more.' },
    { id: 'dogPack', label: 'Hot dogs per pack', type: 'number', default: 10, min: 1, step: 1, info: 'Many US packs hold 8 or 10; check the label.' },
    { id: 'bunPack', label: 'Buns per pack', type: 'number', default: 8, min: 1, step: 1, info: 'Many US packs hold 8; check the label.' },
  ],
  outputs: [
    { id: 'dogPacks', label: 'Packs of hot dogs', format: 'integer', primary: true, info: 'Hot dogs needed ÷ dogs per pack, rounded up.' },
    { id: 'bunPacks', label: 'Packs of buns', format: 'integer', info: 'Hot dogs needed ÷ buns per pack, rounded up.' },
    { id: 'needed', label: 'Hot dogs needed', format: 'number', precision: 1, info: 'Guests × each × (1 + extra).' },
    { id: 'spareDogs', label: 'Hot dogs left over', format: 'integer', info: 'Dogs bought minus dogs needed, rounded down.' },
    { id: 'spareBuns', label: 'Buns left over', format: 'integer', info: 'Buns bought minus buns needed, rounded down.' },
  ],
  compute: (v) => {
    const g = num(v.guests), e = num(v.each), x = num(v.extra), dp = num(v.dogPack), bp = num(v.bunPack);
    if ([g, e, x, dp, bp].some((q) => q === null)) return { dogPacks: null };
    if (g! < 1 || e! < 0 || x! < 0 || dp! < 1 || bp! < 1) return { dogPacks: null, error: 'Enter at least 1 guest and 1 per pack, and dogs each and extra of 0 or more.' };
    const need = Math.round(g! * e! * (1 + x! / 100) * 1e9) / 1e9;
    const dogPacks = Math.ceil(need / dp! - 1e-9);
    const bunPacks = Math.ceil(need / bp! - 1e-9);
    const needWhole = Math.ceil(need - 1e-9);
    const spareDogs = Math.max(0, dogPacks * dp! - needWhole);
    const spareBuns = Math.max(0, bunPacks * bp! - needWhole);
    return {
      dogPacks,
      bunPacks,
      needed: need,
      spareDogs,
      spareBuns,
      chart: {
        type: 'bar',
        title: 'Bought vs needed',
        categories: ['Needed', 'Hot dogs bought', 'Buns bought'],
        series: [{ name: 'Count', values: [+need.toFixed(2), dogPacks * dp!, bunPacks * bp!] }],
        format: { format: 'number' },
      },
      tone: 'good',
      badge: `${dogPacks} packs of dogs, ${bunPacks} of buns`,
      steps: [
        `Needed = ${fmt(g!)} × ${fmt(e!)} × (1 + ${fmt(x!)}%) = ${fmt(+need.toFixed(2))}`,
        `Dog packs = ${fmt(+need.toFixed(2))} ÷ ${fmt(dp!)}, rounded up = ${dogPacks}`,
        `Bun packs = ${fmt(+need.toFixed(2))} ÷ ${fmt(bp!)}, rounded up = ${bunPacks}`,
      ],
      note: 'Left-over counts assume you use whole hot dogs and buns; a fractional need is rounded up to a whole one.',
    };
  },
  content: {
    formula: [
      'Needed = guests × hot dogs each × (1 + extra ÷ 100)',
      'Dog packs = needed ÷ dogs per pack, rounded up',
      'Bun packs = needed ÷ buns per pack, rounded up',
    ],
    body: [
      'Hot dogs and buns often come in different pack sizes, so buying the same number of packs leaves you short on one or the other. This tool rounds each up separately.',
      'Set the pack sizes to match the labels in your shop. The left-over counts show how many extra dogs and buns you will have.',
      'Everything runs in your browser and nothing is stored. See also the party food quantity calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many hot dogs for 20 guests at 2 each?', a: '20 × 2 = 40, and with 10% extra that is 44.' },
      { q: 'How many packs is that?', a: '44 ÷ 10 = 4.4, so 5 packs of dogs. 44 ÷ 8 = 5.5, so 6 packs of buns.' },
      { q: 'How many will be left over?', a: '5 × 10 = 50 dogs, so 6 left. 6 × 8 = 48 buns, so 4 left.' },
      { q: 'Are hot dog packs always 10?', a: 'No. Sizes vary by brand and shop, so change the pack sizes to match your labels.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'taco-bar-quantity', 'brix-to-specific-gravity'],
  examples: [
    // 20*2*1.1 = 44; dogs ceil(4.4)=5; buns ceil(5.5)=6; spare dogs 50-44=6; buns 48-44=4
    { values: { guests: 20, each: 2, extra: 10, dogPack: 10, bunPack: 8 }, expect: { dogPacks: 5, bunPacks: 6, needed: 44, spareDogs: 6, spareBuns: 4 }, tolerance: 1e-6 },
    // 10*1.5 = 15; dogs ceil(1.5)=2; buns ceil(1.875)=2; spare dogs 20-15=5; buns 16-15=1
    { values: { guests: 10, each: 1.5, extra: 0, dogPack: 10, bunPack: 8 }, expect: { dogPacks: 2, bunPacks: 2, needed: 15, spareDogs: 5, spareBuns: 1 }, tolerance: 1e-6 },
  ],
});
