import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const OZ_PER_GAL = 128; // US gallon = 128 US fl oz (definition)
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
const usd = (x: number) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'keg-servings',
  title: 'Keg Servings and Cost per Pour Calculator',
  category: 'food',
  description: 'How many pours are in a half barrel, quarter barrel or sixth barrel keg? Enter pour size, foam loss and price to get pours, cost per pour and pours per guest.',
  keywords: ['how many beers in a keg', 'keg calculator', 'half barrel keg servings', 'how many pours in a keg', 'keg cost per beer', 'how much keg for a party'],
  updated: '2026-11-28',
  inputs: [
    { id: 'gallons', label: 'Keg size', type: 'select', default: '15.5', options: [
      { value: '15.5', label: 'Half barrel (15.5 US gal)' },
      { value: '7.75', label: 'Quarter barrel (7.75 US gal)' },
      { value: '5.167', label: 'Sixth barrel (5.167 US gal)' },
    ], info: 'Common US keg sizes. Check the size your shop quotes.' },
    { id: 'pour', label: 'Pour size', type: 'number', default: 16, min: 0.5, step: 0.5, suffix: 'fl oz', info: 'A standard pint glass is 16 US fl oz. A plastic party cup is often 12 to 16 fl oz.' },
    { id: 'waste', label: 'Foam and waste', type: 'number', default: 15, min: 0, max: 50, step: 1, suffix: '%', info: 'An editable assumption, not a standard. Foam, warm first pours and the last dregs lose beer. Between 0 and 50 percent.' },
    { id: 'price', label: 'Keg price', type: 'number', default: 180, min: 0, step: 5, prefix: '$', info: 'Price of the beer itself. Deposit, tap rental and ice are not included.' },
    { id: 'guests', label: 'Guests', type: 'number', default: 30, min: 1, step: 1, info: 'Guests who will drink beer.' },
  ],
  outputs: [
    { id: 'pours', label: 'Pours from the keg', primary: true, precision: 0, info: 'Usable ounces divided by pour size, rounded down to whole pours.' },
    { id: 'costPerPour', label: 'Cost per pour', format: 'currency', info: 'Keg price divided by whole pours.' },
    { id: 'perGuest', label: 'Pours per guest', precision: 1, info: 'Whole pours divided by guests.' },
    { id: 'totalOz', label: 'Total ounces in keg', precision: 0, suffix: 'fl oz', info: 'Gallons times 128.' },
    { id: 'usableOz', label: 'Usable ounces', precision: 1, suffix: 'fl oz', info: 'Total ounces after foam and waste.' },
  ],
  compute: (v) => {
    const gal = Number.isFinite(Number(v.gallons)) && v.gallons !== '' && v.gallons != null ? Number(v.gallons) : null;
    const pour = num(v.pour);
    const waste = num(v.waste);
    const price = num(v.price);
    const guests = num(v.guests);
    if (gal === null || pour === null || waste === null || price === null || guests === null) return { pours: null };
    if (pour <= 0) return { pours: null, error: 'Enter a pour size above zero.' };
    if (waste < 0 || waste > 50) return { pours: null, error: 'Foam and waste must be between 0 and 50 percent.' };
    if (price < 0 || guests < 1 || gal <= 0) return { pours: null, error: 'Enter a price of zero or more and at least one guest.' };

    const totalOz = gal * OZ_PER_GAL;
    const usableOz = totalOz * (1 - waste / 100);
    const pours = Math.floor(usableOz / pour + 1e-9);
    if (pours < 1) return { pours: 0, totalOz, usableOz, error: 'The pour is bigger than the usable beer in the keg. Try a smaller pour or a bigger keg.' };
    const costPerPour = price / pours;
    const perGuest = pours / guests;
    return {
      pours,
      costPerPour,
      perGuest,
      totalOz,
      usableOz,
      tone: perGuest >= 3 ? ('good' as const) : perGuest >= 2 ? ('ok' as const) : ('warn' as const),
      badge: `${pours} pours, ${usd(costPerPour)} each`,
      note: `About ${r1(perGuest)} pours per guest. The ${waste}% foam and waste figure is an assumption you can change. Deposit, tap rental and ice are not included, and the cost is beer only. Drink responsibly and check local rules for serving and keg purchase.`,
      chart: {
        type: 'bar',
        title: 'Keg ounces (fl oz)',
        categories: ['In the keg', 'Usable', 'Poured'],
        series: [{ name: 'fl oz', values: [totalOz, usableOz, pours * pour] }],
        format: { format: 'number' },
        highlight: 1,
      },
      steps: [
        `Total = ${gal} gal × 128 = ${r1(totalOz)} fl oz`,
        `Usable = ${r1(totalOz)} × (1 − ${waste}%) = ${r1(usableOz)} fl oz`,
        `Pours = ⌊${r1(usableOz)} ÷ ${pour}⌋ = ${pours}`,
        `Cost per pour = ${usd(price)} ÷ ${pours} = ${usd(costPerPour)}`,
        `Pours per guest = ${pours} ÷ ${guests} = ${r2(perGuest)}`,
      ],
    };
  },
  content: {
    formula: [
      'Total fl oz = gallons × 128',
      'Usable fl oz = total × (1 − foam and waste share)',
      'Pours = ⌊usable ÷ pour size⌋',
      'Cost per pour = keg price ÷ pours',
    ],
    body: [
      'Pick a keg size, a pour size and what you paid, and this calculator tells you how many pours the keg gives and what each one costs. It also divides the pours by your guest count so you can see whether one keg is enough.',
      'A US gallon is 128 fl oz, so a half barrel (15.5 gal) holds 1,984 fl oz, a quarter barrel (7.75 gal) holds 992 fl oz and a sixth barrel (about 5.167 gal) holds about 661 fl oz. Real kegs never pour all of it. The 15% foam and waste default is our own editable assumption, not a published standard, so change it to match your tap, your temperature and how careful the pourer is.',
      'The cost is the beer only. Keg deposit, tap or jockey box rental, ice and cups are not included. Drink responsibly, arrange rides home and check local rules on buying and serving beer.',
    ],
    faq: [
      { q: 'How many pints are in a half barrel keg?', a: 'A half barrel is 15.5 US gal, or 1,984 fl oz. With 15% foam and waste that leaves 1,686.4 fl oz, which is 105 whole 16 fl oz pours (105.4 rounded down).' },
      { q: 'What does a pour cost?', a: 'Keg price divided by whole pours. At $180 and 105 pours that is $1.71 a pour. A deposit, tap rental and ice are not in this figure.' },
      { q: 'How many pours per guest is that?', a: 'With 30 guests and 105 pours, 3.5 pours each. The calculator divides whole pours by the guests you enter.' },
      { q: 'Is 15% foam and waste right?', a: 'It is an assumption, not a standard. Cold, well-tapped kegs lose less; warm kegs and fast pours lose more. Change the field to suit.' },
      { q: 'Are the keg sizes exact?', a: 'They are the usual nominal US sizes. Sixth barrel is 5.167 gal (one sixth of 31 gal). Check the size on your keg.' },
    ],
    sources: [
      { label: 'Wikipedia: Keg (standard US keg sizes; page not opened by us when writing)', url: 'https://en.wikipedia.org/wiki/Keg' },
    ],
  },
  related: ['party-drinks', 'batch-drink-abv', 'party-food-quantity'],
  examples: [
    // 15.5 x 128 = 1984; x 0.85 = 1686.4; / 16 = 105.4 -> 105 pours; 180 / 105 = 1.7142857; 105 / 30 = 3.5
    { values: { gallons: '15.5', pour: 16, waste: 15, price: 180, guests: 30 }, expect: { pours: 105, costPerPour: 180 / 105, perGuest: 3.5, totalOz: 1984, usableOz: 1686.4 }, tolerance: 1e-6 },
    // 7.75 x 128 = 992; x 0.9 = 892.8; / 12 = 74.4 -> 74; 100 / 74 = 1.351351; 74 / 20 = 3.7
    { values: { gallons: '7.75', pour: 12, waste: 10, price: 100, guests: 20 }, expect: { pours: 74, costPerPour: 100 / 74, perGuest: 3.7, totalOz: 992, usableOz: 892.8 }, tolerance: 1e-6 },
    // 5.167 x 128 = 661.376; no waste; / 16 = 41.336 -> 41; 90 / 41 = 2.195122; 41 / 10 = 4.1
    { values: { gallons: '5.167', pour: 16, waste: 0, price: 90, guests: 10 }, expect: { pours: 41, costPerPour: 90 / 41, perGuest: 4.1, totalOz: 661.376 }, tolerance: 1e-6 },
  ],
});
