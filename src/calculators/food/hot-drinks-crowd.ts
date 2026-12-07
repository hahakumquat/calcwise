import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const OZ_PER_GAL = 128; // US gallon = 128 fl oz
const OZ_PER_QT = 32; // US quart = 32 fl oz
const TBSP_PER_CUP = 16; // US cup = 16 tbsp
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;

export default defineCalculator({
  slug: 'hot-drinks-crowd',
  title: 'Hot Cocoa and Cider for a Crowd Calculator',
  category: 'food',
  description: 'How much hot cocoa or cider for a party? Enter guests, cups each and cup size to get gallons, cups of mix and how many slow cookers you need.',
  keywords: ['how much hot chocolate for a crowd', 'hot cocoa for 20 people', 'mulled cider for a party', 'hot drink calculator', 'slow cooker hot chocolate crowd', 'hot cider per person'],
  updated: '2026-11-28',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 20, min: 1, step: 1, info: 'People who will drink it.' },
    { id: 'cups', label: 'Cups each', type: 'number', default: 1.5, min: 0.5, step: 0.5, info: 'Planning figure. Cold evenings and long parties mean more refills.' },
    { id: 'cupSize', label: 'Cup size', type: 'number', default: 8, min: 1, step: 1, suffix: 'fl oz', info: 'A mug is often 8 to 12 fl oz.' },
    { id: 'buffer', label: 'Extra buffer', type: 'number', default: 10, min: 0, max: 100, step: 5, suffix: '%', info: 'Spills and seconds. An editable assumption.' },
    { id: 'mix', label: 'Mix per cup', type: 'number', default: 2, min: 0, step: 0.5, suffix: 'tbsp', info: 'Editable: check your cocoa mix package. Use 0 for cider with no powder.' },
    { id: 'cooker', label: 'Slow cooker size', type: 'number', default: 6, min: 1, step: 1, suffix: 'qt', info: 'Printed on the base or the box.' },
    { id: 'fill', label: 'Safe fill level', type: 'number', default: 80, min: 10, max: 100, step: 5, suffix: '%', info: 'Fill to about this share of the pot so it does not overflow when stirred. Check your manual.' },
  ],
  outputs: [
    { id: 'gallons', label: 'Gallons to make', primary: true, precision: 2, suffix: 'gal', info: 'Total fl oz including buffer divided by 128.' },
    { id: 'totalOz', label: 'Total fl oz', precision: 1, suffix: 'fl oz', info: 'Guests × cups × cup size × (1 + buffer).' },
    { id: 'cupsServed', label: 'Cups served', precision: 1, info: 'Total fl oz divided by cup size.' },
    { id: 'mixCups', label: 'Mix needed', precision: 2, suffix: 'cups', info: 'Cups served × tbsp per cup, divided by 16.' },
    { id: 'cookers', label: 'Slow cookers needed', precision: 0, info: 'Total fl oz divided by (quarts × 32 × fill), rounded up.' },
  ],
  compute: (v) => {
    const guests = num(v.guests);
    const cups = num(v.cups);
    const size = num(v.cupSize);
    const buffer = num(v.buffer);
    const mix = num(v.mix);
    const qt = num(v.cooker);
    const fill = num(v.fill);
    if ([guests, cups, size, buffer, mix, qt, fill].some((x) => x === null)) return { gallons: null };
    if (guests! < 1 || cups! <= 0 || size! <= 0 || qt! <= 0) return { gallons: null, error: 'Enter guests, cups, cup size and cooker size above zero.' };
    if (buffer! < 0 || mix! < 0) return { gallons: null, error: 'Buffer and mix per cup cannot be negative.' };
    if (fill! <= 0 || fill! > 100) return { gallons: null, error: 'Fill level must be between 1 and 100 percent.' };

    const totalOz = guests! * cups! * size! * (1 + buffer! / 100);
    const gallons = totalOz / OZ_PER_GAL;
    const cupsServed = totalOz / size!;
    const mixTbsp = cupsServed * mix!;
    const mixCups = mixTbsp / TBSP_PER_CUP;
    const perCooker = qt! * OZ_PER_QT * (fill! / 100);
    const cookers = Math.ceil(totalOz / perCooker - 1e-9);
    return {
      gallons,
      totalOz,
      cupsServed,
      mixCups,
      cookers,
      tone: 'good' as const,
      badge: `${r2(gallons)} gal, ${cookers} cooker${cookers === 1 ? '' : 's'}`,
      note: `Dairy, sugar and mix strength vary by recipe, so treat the mix amount as a starting point and read your package. Each ${qt} qt cooker holds about ${r1(perCooker)} fl oz at ${fill}% full.`,
      chart: {
        type: 'bar',
        title: 'Drink to make vs cooker space (fl oz)',
        categories: ['Needed', `${cookers} cooker${cookers === 1 ? '' : 's'}`],
        series: [{ name: 'fl oz', values: [totalOz, cookers * perCooker] }],
        format: { format: 'number' },
        highlight: 0,
      },
      steps: [
        `Total = ${guests} × ${cups} × ${size} × (1 + ${buffer}%) = ${r1(totalOz)} fl oz = ${r2(gallons)} gal`,
        `Cups served = ${r1(totalOz)} ÷ ${size} = ${r1(cupsServed)}`,
        `Mix = ${r1(cupsServed)} × ${mix} tbsp = ${r1(mixTbsp)} tbsp = ${r2(mixCups)} cups`,
        `One cooker = ${qt} × 32 × ${fill}% = ${r1(perCooker)} fl oz; ${r1(totalOz)} ÷ ${r1(perCooker)} = ${r2(totalOz / perCooker)}, so ${cookers}`,
      ],
    };
  },
  content: {
    formula: [
      'Total fl oz = guests × cups each × cup size × (1 + buffer)',
      'Gallons = total fl oz ÷ 128',
      'Mix (cups) = cups served × tbsp per cup ÷ 16',
      'Slow cookers = ⌈total fl oz ÷ (quarts × 32 × fill)⌉',
    ],
    body: [
      'Enter your guest count, how many cups each person is likely to drink and the size of your mugs. The calculator adds a buffer, then converts the total to gallons, estimates how much powder or mix you need and counts how many slow cookers hold it.',
      'Cups each, the 10% buffer, the 2 tbsp of mix per cup and the 80% fill level are planning assumptions you can edit, not published standards. Mix strength varies a lot between brands and homemade recipes, so check your package. Dairy, sugar and spices also vary by recipe.',
      'A US quart is 32 fl oz and a US gallon is 128 fl oz, so a 6 qt slow cooker holds 192 fl oz to the brim and about 153.6 fl oz at 80% full. Keep hot drinks out of reach of small children and use the warm setting rather than high once it is hot.',
    ],
    faq: [
      { q: 'How much hot chocolate for 20 people?', a: 'At 1.5 cups of 8 fl oz each plus 10% buffer, you need 264 fl oz, which is 2.0625 gallons or 33 cups served.' },
      { q: 'How much cocoa mix do I need?', a: 'At 2 tbsp per cup, 33 cups needs 66 tbsp, which is 4.125 cups of mix. Check your package, since strength varies by brand.' },
      { q: 'How many slow cookers do I need?', a: 'A 6 qt cooker at 80% full holds 153.6 fl oz. 264 ÷ 153.6 is 1.72, so you need 2 cookers.' },
      { q: 'Does it work for cider?', a: 'Yes for volume and cookers. Set mix per cup to 0 if you are using ready-made cider with no powder.' },
      { q: 'Why fill the slow cooker only 80%?', a: 'It leaves room for stirring and ladling without overflow. It is a common rule of thumb, so follow your own cooker manual.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'coffee-ratio', 'cooking-converter', 'mac-and-cheese-crowd'],
  examples: [
    // 20 x 1.5 x 8 = 240; x 1.1 = 264 fl oz; / 128 = 2.0625 gal; 264 / 8 = 33 cups; 33 x 2 = 66 tbsp / 16 = 4.125 cups; 6 x 32 x 0.8 = 153.6; 264 / 153.6 = 1.72 -> 2
    { values: { guests: 20, cups: 1.5, cupSize: 8, buffer: 10, mix: 2, cooker: 6, fill: 80 }, expect: { totalOz: 264, gallons: 2.0625, cupsServed: 33, mixCups: 4.125, cookers: 2 }, tolerance: 1e-9 },
    // 10 x 2 x 10 = 200; no buffer; 200 / 128 = 1.5625 gal; 20 cups; mix 0; 4 qt x 32 x 1.0 = 128; 200 / 128 = 1.56 -> 2
    { values: { guests: 10, cups: 2, cupSize: 10, buffer: 0, mix: 0, cooker: 4, fill: 100 }, expect: { totalOz: 200, gallons: 1.5625, cupsServed: 20, mixCups: 0, cookers: 2 }, tolerance: 1e-9 },
    // 8 x 1 x 8 = 64 fl oz; 0.5 gal; 8 cups; 8 x 3 = 24 tbsp = 1.5 cups; 6 x 32 x 0.8 = 153.6; 64 / 153.6 = 0.42 -> 1
    { values: { guests: 8, cups: 1, cupSize: 8, buffer: 0, mix: 3, cooker: 6, fill: 80 }, expect: { totalOz: 64, gallons: 0.5, cupsServed: 8, mixCups: 1.5, cookers: 1 }, tolerance: 1e-9 },
  ],
});
