import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (x: number, d = 1) => Number(x.toFixed(d)).toLocaleString('en-US');

export default defineCalculator({
  slug: 'sunscreen-amount',
  title: 'Sunscreen Amount Calculator',
  category: 'health',
  description: 'Work out how many ounces of sunscreen and how many bottles to pack for a trip, plus the share of UVB each SPF blocks. For planning, not medical advice.',
  keywords: ['how much sunscreen do i need', 'sunscreen amount calculator', 'sunscreen bottles for vacation', 'spf percent blocked', 'how much sunscreen per application', 'sunscreen ounces'],
  updated: '2026-11-29',
  inputs: [
    { id: 'people', label: 'People', type: 'number', default: 4, min: 1, step: 1, info: 'How many people will use the sunscreen.' },
    { id: 'apps', label: 'Applications per person per day', type: 'number', default: 2, min: 1, step: 1, info: 'Sunscreen is usually reapplied about every two hours outdoors and after swimming or sweating, so a day outside is often more than one application. Use your own plan.' },
    { id: 'days', label: 'Days', type: 'number', default: 5, min: 1, step: 1, info: 'Number of days you will be outdoors.' },
    { id: 'oz', label: 'Ounces per full-body application', type: 'number', suffix: 'oz', default: 1, min: 0.1, step: 0.1, info: 'An editable assumption. Skin-care guidance often says about 1 oz (a shot glass) covers an adult’s body; use less for children or if you only cover part of the body.' },
    { id: 'bottle', label: 'Bottle size', type: 'number', suffix: 'oz', default: 6, min: 0.1, step: 0.5, info: 'The size printed on the bottle, in fluid ounces.' },
    { id: 'spf', label: 'SPF', type: 'number', default: 30, min: 1, max: 200, step: 1, info: 'The SPF on the label. SPF 30 is a common choice.' },
  ],
  outputs: [
    { id: 'total', label: 'Total sunscreen needed', format: 'number', precision: 1, suffix: 'oz', primary: true, info: 'People x applications per day x days x ounces per application.' },
    { id: 'bottles', label: 'Bottles to buy', format: 'integer', info: 'Total ounces divided by bottle size, rounded up to a whole bottle.' },
    { id: 'blocked', label: 'UVB blocked by this SPF', format: 'percent', precision: 1, info: '1 - 1 / SPF. SPF 15 blocks about 93.3%, SPF 30 about 96.7% and SPF 50 about 98%. Higher SPF does not mean you can skip reapplying.' },
    { id: 'perPerson', label: 'Per person for the trip', format: 'number', precision: 1, suffix: 'oz', info: 'Total ounces divided by the number of people.' },
  ],
  compute: (v) => {
    const people = num(v.people), apps = num(v.apps), days = num(v.days), oz = num(v.oz), bottle = num(v.bottle), spf = num(v.spf);
    if (people === null || apps === null || days === null || oz === null || bottle === null || spf === null) return { total: null };
    if (people < 1 || apps < 1 || days < 1) return { total: null, error: 'People, applications and days must each be at least 1.' };
    if (oz <= 0 || bottle <= 0) return { total: null, error: 'Ounces per application and bottle size must be above 0.' };
    if (spf < 1) return { total: null, error: 'SPF must be at least 1.' };
    const total = people * apps * days * oz;
    // Guard against floating-point noise such as 7.000000001 before rounding up.
    const bottles = Math.ceil(Math.round((total / bottle) * 1e9) / 1e9);
    const blocked = 1 - 1 / spf;
    const spfs = Array.from(new Set([15, 30, 50, 100, spf])).sort((a, b) => a - b);
    return {
      total,
      bottles,
      blocked,
      perPerson: total / people,
      tone: 'ok',
      badge: `${bottles} bottle${bottles === 1 ? '' : 's'}`,
      chart: {
        type: 'bar',
        title: 'Share of UVB blocked by SPF',
        categories: spfs.map((s) => `SPF ${s}`),
        series: [{ name: 'UVB blocked', values: spfs.map((s) => 1 - 1 / s) }],
        format: { format: 'percent' },
        highlight: spfs.indexOf(spf),
      },
      steps: [
        `Total = ${people} people x ${apps} applications x ${days} days x ${fmt(oz)} oz = ${fmt(total)} oz.`,
        `Bottles = ${fmt(total)} / ${fmt(bottle)} = ${fmt(total / bottle, 2)}, rounded up to ${bottles}.`,
        `UVB blocked = 1 - 1 / ${spf} = ${(blocked * 100).toFixed(1)}%.`,
      ],
      note: 'A planning estimate, not medical advice. Real use varies, so buy a little extra, check expiry dates, and also use shade and clothing.',
    };
  },
  content: {
    formula: [
      'Total oz = people x applications per day x days x oz per application',
      'Bottles = round up (total oz / bottle size)',
      'UVB blocked = 1 - 1 / SPF',
    ],
    body: [
      'Most people use far less sunscreen than the amount SPF testing assumes, and they run out mid-trip. This calculator turns your plan into ounces and bottles so you can pack enough.',
      'The amount per application is an editable assumption. A commonly quoted guide is about 1 ounce, the size of a shot glass, for a full adult body. Change it to match your own plan: less for children, or if you only cover face and arms.',
      'The SPF figure shows the share of UVB rays blocked, 1 - 1 / SPF. The step from SPF 30 to SPF 50 is small (96.7% to 98.0%), so how much you apply and how often you reapply matters more than the number on the bottle.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Four people applying twice a day for five days at 1 oz each need 4 x 2 x 5 x 1 = 40 oz. With 6 oz bottles that is 40 / 6 = 6.67, so buy 7 bottles.',
          'SPF 15 blocks 1 - 1/15 = 93.3% of UVB, SPF 30 blocks 96.7% and SPF 50 blocks 98.0%.',
        ],
      },
    ],
    faq: [
      { q: 'How much sunscreen do 4 people need for 5 days?', a: 'With 2 applications a day at 1 oz each, 4 x 2 x 5 x 1 = 40 oz, which is 7 bottles of 6 oz (40 / 6 = 6.67, rounded up).' },
      { q: 'How much does SPF 30 block?', a: '1 - 1/30 = 96.7% of UVB. SPF 15 blocks 93.3% and SPF 50 blocks 98.0%.' },
      { q: 'Is 1 oz per application right for everyone?', a: 'It is a common guide for covering a whole adult body, not a rule for everyone. The field is editable so you can use less for children or partial coverage.' },
      { q: 'Is this medical advice?', a: 'No. It is a packing estimate. Ask a doctor or dermatologist about sun protection for your skin and age, and follow the directions on the label.' },
    ],
    sources: [
      { label: 'About 1 oz (a shot glass) per full-body application is a widely quoted dermatology guideline, including from the American Academy of Dermatology. It was not opened while building this page, so the amount is an editable input rather than a fixed rule.' },
      { label: 'SPF to UVB share is the standard transmittance relationship, 1 - 1 / SPF.' },
    ],
  },
  related: ['water-intake', 'travel-cash-needed', 'unit-price'],
  examples: [
    // 4*2*5*1 = 40 oz; 40/6 = 6.67 -> 7; 1 - 1/30 = 0.966667; per person 10.
    { values: { people: 4, apps: 2, days: 5, oz: 1, bottle: 6, spf: 30 }, expect: { total: 40, bottles: 7, blocked: 0.966667, perPerson: 10 }, tolerance: 0.001 },
    // 1*1*1*1 = 1 oz in an 8 oz bottle: 1 bottle; SPF 15 = 0.933333.
    { values: { people: 1, apps: 1, days: 1, oz: 1, bottle: 8, spf: 15 }, expect: { total: 1, bottles: 1, blocked: 0.933333 }, tolerance: 0.001 },
    // 2*3*4*1.5 = 36 oz; /6 = 6 exactly -> 6 bottles; SPF 50 = 0.98.
    { values: { people: 2, apps: 3, days: 4, oz: 1.5, bottle: 6, spf: 50 }, expect: { total: 36, bottles: 6, blocked: 0.98 }, tolerance: 0.001 },
    { values: { people: 0, apps: 2, days: 5, oz: 1, bottle: 6, spf: 30 }, expect: { error: 'People, applications and days must each be at least 1.' } },
  ],
});
