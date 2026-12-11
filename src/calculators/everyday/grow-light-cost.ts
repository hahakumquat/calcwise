import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'grow-light-cost',
  title: 'Grow Light Electricity Cost Calculator',
  category: 'everyday',
  description: 'Work out what grow lights cost to run from their watts, hours per day and your electricity rate, with cost per day, per week and per seed tray.',
  keywords: ['grow light electricity cost', 'grow light running cost', 'how much does a grow light cost to run', 'seed starting lights cost', 'led grow light kwh'],
  updated: '2026-12-11',
  inputs: [
    { id: 'watts', label: 'Watts per light', type: 'number', suffix: 'W', default: 40, min: 0, step: 5, info: 'The wall wattage on the label, not the "equivalent" claim.' },
    { id: 'lights', label: 'Number of lights', type: 'number', default: 2, min: 1, max: 1000, step: 1, info: 'Add heat mats as extra lights using their watts if they run on the same schedule.' },
    { id: 'hours', label: 'Hours on per day', type: 'number', suffix: 'h', default: 14, min: 1, max: 24, step: 0.5, info: 'Seedlings often get 14 to 16 hours. Set this to your timer.' },
    { id: 'days', label: 'Days running', type: 'number', default: 60, min: 1, max: 3650, step: 1, info: 'How many days the lights are on in total.' },
    { id: 'rate', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.16, min: 0, step: 0.01, info: 'Your price per kilowatt-hour from your bill.' },
    { id: 'trays', label: 'Trays or pots under the lights', type: 'number', default: 4, min: 1, max: 1000, step: 1, info: 'Used to split the cost per tray.' },
  ],
  outputs: [
    { id: 'cost', label: 'Total electricity cost', format: 'currency', primary: true, info: 'kWh × price.' },
    { id: 'kwh', label: 'Energy used (kWh)', format: 'number', precision: 1, info: 'Watts × lights × hours × days ÷ 1,000.' },
    { id: 'perDay', label: 'Cost per day', format: 'currency', info: 'Total cost ÷ days.' },
    { id: 'perWeek', label: 'Cost per week', format: 'currency', info: 'Cost per day × 7.' },
    { id: 'perTray', label: 'Cost per tray or pot', format: 'currency', info: 'Total cost ÷ trays.' },
  ],
  compute: (v) => {
    const a = [v.watts, v.lights, v.hours, v.days, v.rate, v.trays].map(num);
    if (a.some((x) => x === null)) return { cost: null };
    const [watts, lights, hours, days, rate, trays] = a as number[];
    if (watts < 0 || rate < 0 || lights < 1 || trays < 1 || days < 1 || hours < 1 || hours > 24) {
      return { cost: null, error: 'Enter at least 1 light, tray and day, hours between 1 and 24, and values of 0 or more.' };
    }
    const kwh = (watts * lights * hours * days) / 1000;
    const cost = kwh * rate;
    const perDay = cost / days;
    const perWeek = perDay * 7;
    const perTray = cost / trays;
    return {
      cost, kwh, perDay, perWeek, perTray,
      tone: 'good',
      badge: `${money(perWeek)} a week`,
      chart: {
        type: 'bar',
        title: 'Cost by period',
        categories: ['Per day', 'Per week', 'Per tray'],
        series: [{ name: 'Cost', values: [+perDay.toFixed(2), +perWeek.toFixed(2), +perTray.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Energy = ${watts} W × ${lights} × ${hours} h × ${days} days ÷ 1,000 = ${+kwh.toFixed(2)} kWh`,
        `Cost = ${+kwh.toFixed(2)} × ${money(rate)} = ${money(cost, 3)}`,
        `Per day = ${money(cost, 3)} ÷ ${days} = ${money(perDay, 3)}`,
        `Per week = ${money(perDay, 3)} × 7 = ${money(perWeek, 3)}`,
        `Per tray = ${money(cost, 3)} ÷ ${trays} = ${money(perTray, 3)}`,
      ],
      note: 'This assumes the lights draw their rated watts for every hour entered. Dimmable lights and drivers can draw less, and heat or fans are not included unless you add them as lights.',
    };
  },
  content: {
    formula: [
      'Energy (kWh) = watts × lights × hours per day × days ÷ 1,000',
      'Total cost = kWh × price per kWh',
      'Cost per day = total cost ÷ days',
      'Cost per tray = total cost ÷ trays',
    ],
    body: [
      'Grow lights are cheap to run in short bursts, but a long seed-starting season adds up. Enter the wattage of each light, how many you run, the hours on your timer and your electricity price to see the total.',
      'Use the wattage drawn from the wall, which is on the label or power supply. The "equivalent to a 300 W bulb" figures on some packaging describe brightness, not electricity use.',
      'The calculation runs in your browser and nothing is stored.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Two 40 W lights on for 14 hours a day over 60 days use 2 × 40 × 14 × 60 ÷ 1,000 = 67.2 kWh. At $0.16 per kWh that is $10.75, or about $0.18 a day and $1.25 a week.',
          'Spread over 4 trays, each tray costs about $2.69 in electricity for the whole season.',
        ],
      },
    ],
    faq: [
      { q: 'Should I use the plug rating?', a: 'Yes. Use the wall watts on the label or power supply, not the "equivalent" brightness claim.' },
      { q: 'Does a timer change the cost?', a: 'Only through the hours. Set hours per day to what the timer allows, for example 14 hours.' },
      { q: 'What about heat mats?', a: 'Add their watts as another light if they run on the same schedule, or run the calculator again with their own hours.' },
      { q: 'How do LED and fluorescent compare?', a: 'Enter each wattage in turn. With the defaults, two 40 W lights for 60 days cost about $10.75.' },
    ],
    sources: [],
  },
  related: ['seed-starting-date', 'electricity-cost', 'humidifier-runtime', 'raised-bed-soil'],
  examples: [
    // kWh = 40*2*14*60/1000 = 67.2; cost 67.2*0.16 = 10.752; day 0.1792; week 1.2544; tray 2.688
    { values: { watts: 40, lights: 2, hours: 14, days: 60, rate: 0.16, trays: 4 }, expect: { kwh: 67.2, cost: 10.752, perDay: 0.1792, perWeek: 1.2544, perTray: 2.688 }, tolerance: 0.001 },
    // kWh = 100*1*16*30/1000 = 48; cost 48*0.2 = 9.6; day 0.32; week 2.24; tray 9.6/2 = 4.8
    { values: { watts: 100, lights: 1, hours: 16, days: 30, rate: 0.2, trays: 2 }, expect: { kwh: 48, cost: 9.6, perDay: 0.32, perWeek: 2.24, perTray: 4.8 }, tolerance: 0.001 },
  ],
});
