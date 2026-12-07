import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'led-bulb-savings',
  title: 'LED Bulb Savings Calculator',
  category: 'everyday',
  description: 'See how much switching old bulbs to LEDs saves on your electric bill. Get the yearly saving, kWh saved, payback time in months and the ten-year net saving.',
  keywords: ['led bulb savings', 'led vs incandescent cost', 'how much do led bulbs save', 'led light bulb payback', 'switch to led savings'],
  updated: '2026-12-01',
  inputs: [
    { id: 'bulbs', label: 'Bulbs you will replace', type: 'number', default: 10, min: 1, step: 1, info: 'How many bulbs you are switching.' },
    { id: 'oldW', label: 'Old bulb watts', type: 'number', suffix: 'W', default: 60, min: 1, step: 5, info: 'Printed on the old bulb. A classic incandescent is often 40, 60 or 75 W.' },
    { id: 'newW', label: 'LED bulb watts', type: 'number', suffix: 'W', default: 9, min: 0.5, step: 0.5, info: 'Printed on the LED box. A 9 W LED is often sold as a 60 W replacement.' },
    { id: 'hours', label: 'Hours on per day', type: 'number', default: 3, min: 0, max: 24, step: 0.5, info: 'Average across the bulbs you are replacing.' },
    { id: 'rate', label: 'Electricity rate', type: 'number', prefix: '$', suffix: 'per kWh', default: 0.16, min: 0, step: 0.01, info: 'Check your bill for the price per kilowatt-hour.' },
    { id: 'price', label: 'LED price each', type: 'number', prefix: '$', default: 2.5, min: 0, step: 0.25, info: 'What one LED bulb costs you.' },
  ],
  outputs: [
    { id: 'saveYear', label: 'Saving a year', format: 'currency', primary: true, info: 'kWh saved × electricity rate.' },
    { id: 'kwhSaved', label: 'Energy saved a year', format: 'number', precision: 1, suffix: 'kWh', info: 'Old kWh − LED kWh.' },
    { id: 'upfront', label: 'Cost of the LEDs', format: 'currency', info: 'Bulbs × LED price.' },
    { id: 'payback', label: 'Payback', format: 'number', precision: 1, suffix: 'months', info: 'LED cost ÷ saving a year × 12.' },
    { id: 'ten', label: 'Ten-year net saving', format: 'currency', info: 'Saving a year × 10 − LED cost.' },
  ],
  compute: (v) => {
    const b = num(v.bulbs), o = num(v.oldW), n = num(v.newW), h = num(v.hours), r = num(v.rate), p = num(v.price);
    if ([b, o, n, h, r, p].some((x) => x === null)) return { saveYear: null };
    if (b! < 1 || o! <= 0 || n! <= 0 || h! < 0 || h! > 24 || r! < 0 || p! < 0) {
      return { saveYear: null, error: 'Enter at least 1 bulb, watts above 0, 0 to 24 hours and prices of 0 or more.' };
    }
    if (n! >= o!) {
      return { saveYear: null, error: 'The LED needs to use fewer watts than the old bulb for there to be a saving.' };
    }
    const oldKwh = (b! * o! / 1000) * h! * 365;
    const newKwh = (b! * n! / 1000) * h! * 365;
    const kwhSaved = oldKwh - newKwh;
    const saveYear = kwhSaved * r!;
    const upfront = b! * p!;
    const ten = saveYear * 10 - upfront;
    if (saveYear <= 0) {
      return { saveYear: null, error: 'With 0 hours of use or a free electricity rate there is no saving. Raise the hours or the rate.' };
    }
    const payback = (upfront / saveYear) * 12;
    return {
      saveYear,
      kwhSaved,
      upfront,
      payback,
      ten,
      tone: 'good',
      badge: `Pays back in ${fmt(+payback.toFixed(1))} months`,
      chart: {
        type: 'bar',
        title: 'Electricity cost a year',
        categories: ['Old bulbs', 'LEDs'],
        series: [{ name: 'Dollars', values: [+(oldKwh * r!).toFixed(2), +(newKwh * r!).toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Old bulbs a year = ${fmt(b!)} × ${fmt(o!)} W ÷ 1,000 × ${fmt(h!)} h × 365 = ${fmt(+oldKwh.toFixed(2))} kWh`,
        `LEDs a year = ${fmt(b!)} × ${fmt(n!)} W ÷ 1,000 × ${fmt(h!)} h × 365 = ${fmt(+newKwh.toFixed(2))} kWh`,
        `Energy saved = ${fmt(+oldKwh.toFixed(2))} − ${fmt(+newKwh.toFixed(2))} = ${fmt(+kwhSaved.toFixed(2))} kWh`,
        `Saving a year = ${fmt(+kwhSaved.toFixed(2))} kWh × $${fmt(r!)} = $${fmt(+saveYear.toFixed(2))}`,
        `Payback = $${fmt(+upfront.toFixed(2))} ÷ $${fmt(+saveYear.toFixed(2))} × 12 = ${fmt(+payback.toFixed(1))} months`,
        `Ten-year net = $${fmt(+saveYear.toFixed(2))} × 10 − $${fmt(+upfront.toFixed(2))} = $${fmt(+ten.toFixed(2))}`,
      ],
      note: 'This counts electricity only. LEDs also last longer than old bulbs, so you would save on replacement bulbs too, but that is not included. In winter, less heat from old bulbs can slightly raise heating use.',
    };
  },
  content: {
    formula: [
      'kWh a year = bulbs × watts ÷ 1,000 × hours a day × 365',
      'Energy saved = old kWh − LED kWh',
      'Saving a year = energy saved × electricity rate',
      'Payback months = LED cost ÷ saving a year × 12',
      'Ten-year net saving = saving a year × 10 − LED cost',
    ],
    body: [
      'A bulb turns watts into light and heat. LEDs make the same light with a fraction of the watts, so the saving is the watts you no longer use, over the hours the bulb is on, at your electricity rate.',
      'Use the watts printed on each bulb and your own hours of use. A bulb in a busy kitchen can run six hours a day while a hallway bulb runs one, so for the best result run the calculator once per room type.',
      'Everything runs in your browser and nothing is stored. To price the whole bill, see the electricity cost calculator, and for bigger upgrades try the energy upgrade payback calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much electricity do the old bulbs use?', a: '10 bulbs × 60 W ÷ 1,000 × 3 hours × 365 days is 657 kWh a year.' },
      { q: 'How much do the LEDs use?', a: '10 × 9 W ÷ 1,000 × 3 × 365 is 98.55 kWh a year.' },
      { q: 'How much is saved a year?', a: '657 − 98.55 is 558.45 kWh, and at $0.16 per kWh that is about $89.35 a year.' },
      { q: 'How long until the LEDs pay for themselves?', a: '10 LEDs at $2.50 cost $25, and $25 ÷ $89.35 × 12 is about 3.4 months.' },
      { q: 'What is the ten-year saving?', a: '$89.35 × 10 − $25 is about $868.52.' },
    ],
    sources: [],
  },
  related: ['electricity-cost', 'energy-upgrade-payback', 'room-lumens-needed', 'streaming-ad-tier-savings'],
  examples: [
    // old 10*60/1000*3*365=657; led 10*9/1000*1095=98.55; saved 558.45; *0.16=89.352; payback 25/89.352*12=3.3575; ten=893.52-25=868.52
    { values: { bulbs: 10, oldW: 60, newW: 9, hours: 3, rate: 0.16, price: 2.5 }, expect: { kwhSaved: 558.45, saveYear: 89.352, upfront: 25, payback: 3.357507386516251, ten: 868.52 }, tolerance: 1e-6 },
    // old 4*75/1000*5*365=547.5; led 80.3; saved 467.2; *0.3=140.16; payback 16/140.16*12=1.36986; ten=1401.6-16=1385.6
    { values: { bulbs: 4, oldW: 75, newW: 11, hours: 5, rate: 0.3, price: 4 }, expect: { kwhSaved: 467.2, saveYear: 140.16, upfront: 16, payback: 1.3698630136986303, ten: 1385.6 }, tolerance: 1e-6 },
  ],
});
