import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

const C_WATER = 4.186; // kJ per kg per degree C, specific heat of liquid water

export default defineCalculator({
  slug: 'kettle-boil-cost',
  title: 'Electric Kettle Boil Cost Calculator',
  category: 'everyday',
  description: 'Work out what it costs to boil an electric kettle once, and per month and year, from litres, starting temperature, efficiency and power price.',
  keywords: ['electric kettle cost per boil', 'how much does it cost to boil a kettle', 'kettle electricity cost', 'cost to boil water electric', 'kettle running cost per year'],
  updated: '2026-12-01',
  inputs: [
    { id: 'litres', label: 'Water per boil', type: 'number', suffix: 'L', default: 1, min: 0.05, step: 0.1, info: 'Litres of water you heat each time. One mug is about 0.25 L.' },
    { id: 'start', label: 'Starting temperature', type: 'number', suffix: '°C', default: 20, min: 0, max: 99, step: 1, info: 'Tap water temperature. Cold tap water is often 10 to 20°C.' },
    { id: 'eff', label: 'Kettle efficiency', type: 'number', suffix: '%', default: 85, min: 1, max: 100, step: 5, info: 'Share of the electricity that heats the water. Electric kettles are commonly 80 to 90%; this is an assumption.' },
    { id: 'boils', label: 'Boils per day', type: 'number', default: 4, min: 0, step: 1, info: 'How many times a day you boil the kettle.' },
    { id: 'price', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.17, min: 0, step: 0.01, info: 'Your rate from the electric bill, in dollars per kWh.' },
  ],
  outputs: [
    { id: 'perBoil', label: 'Cost per boil', format: 'currency', precision: 4, primary: true, info: 'Electricity per boil × price.' },
    { id: 'monthly', label: 'Cost per month', format: 'currency', info: 'Yearly cost ÷ 12.' },
    { id: 'yearly', label: 'Cost per year', format: 'currency', info: 'Boils per day × 365 × cost per boil.' },
    { id: 'kwhBoil', label: 'Energy per boil', format: 'number', precision: 3, suffix: 'kWh', info: 'Litres × 4.186 × temperature rise ÷ 3,600 ÷ efficiency.' },
  ],
  compute: (v) => {
    const l = num(v.litres), t0 = num(v.start), eff = num(v.eff), b = num(v.boils), p = num(v.price);
    if ([l, t0, eff, b, p].some((x) => x === null)) return { perBoil: null };
    if (l! <= 0 || t0! < 0 || t0! >= 100 || eff! <= 0 || eff! > 100 || b! < 0 || p! < 0) return { perBoil: null, error: 'Enter water above 0 L, a start temperature from 0 to 99°C, efficiency from 1 to 100 and values of 0 or more elsewhere.' };
    const rise = 100 - t0!;
    const kwhBoil = (l! * C_WATER * rise) / 3600 / (eff! / 100); // 1 L of water is about 1 kg
    const perBoil = kwhBoil * p!;
    const yearly = perBoil * b! * 365;
    const monthly = yearly / 12;
    return {
      perBoil, monthly, yearly, kwhBoil,
      tone: 'ok',
      badge: `${fmt(perBoil * 100, 2)} cents a boil`,
      note: `Heating ${fmt(l!)} L by ${fmt(rise, 0)}°C takes ${fmt(kwhBoil, 3)} kWh at ${fmt(eff!, 0)}% efficiency, costing ${money(perBoil, 4)}. ${fmt(b!, 0)} boils a day is ${money(yearly)} a year. Boiling to exactly 100°C ignores altitude.`,
      chart: {
        type: 'bar' as const,
        title: 'Kettle cost',
        categories: ['Per month', 'Per year'],
        series: [{ name: 'Cost', values: [monthly, yearly] }],
        format: { format: 'currency', precision: 2 },
      },
      steps: [
        `Temperature rise: 100 − ${fmt(t0!, 0)} = ${fmt(rise, 0)}°C`,
        `Energy in the water: ${fmt(l!)} kg × 4.186 kJ/kg·°C × ${fmt(rise, 0)} = ${fmt(l! * C_WATER * rise, 2)} kJ`,
        `Electricity: ${fmt(l! * C_WATER * rise, 2)} ÷ 3,600 ÷ ${fmt(eff! / 100)} = ${fmt(kwhBoil, 4)} kWh`,
        `Cost per boil: ${fmt(kwhBoil, 4)} × ${money(p!)} = ${money(perBoil, 4)}`,
        `Per year: ${money(perBoil, 4)} × ${fmt(b!, 0)} × 365 = ${money(yearly)}`,
      ],
    };
  },
  content: {
    formula: [
      'Energy to heat water (kJ) = litres × 4.186 × (100 − start °C)',
      'Electricity (kWh) = kJ ÷ 3,600 ÷ kettle efficiency',
      'Cost per boil = kWh × price per kWh',
    ],
    body: [
      'Heating water takes a fixed amount of energy: about 4.186 kilojoules per kilogram for every degree. One litre of water weighs about one kilogram, so the physics reduces to litres times degrees. Dividing by 3,600 converts kilojoules to kilowatt-hours.',
      'No kettle is perfect, so the calculator divides by an efficiency you can edit. The result is an estimate for sea level; water boils at a lower temperature at altitude, and a kettle left to keep warm uses extra.',
      'For other appliances use the electricity cost calculator, or compare cooking methods with the oven vs air fryer vs slow cooker calculator.',
    ],
    faq: [
      { q: 'How much does it cost to boil a kettle?', a: 'One litre from 20°C to 100°C needs 1 × 4.186 × 80 = 334.88 kJ, or 0.093 kWh. At 85% efficiency that is 0.109 kWh, which costs $0.0186 at $0.17 per kWh.' },
      { q: 'What is that per year?', a: 'Four boils a day is 4 × 365 × $0.0186 = $27.16 a year, or $2.26 a month.' },
      { q: 'Does boiling less water save money?', a: 'Yes, cost scales with the amount of water. A mug of 0.25 L costs about a quarter of a full litre.' },
      { q: 'Where does 4.186 come from?', a: 'It is the specific heat of liquid water: 4.186 kJ to warm 1 kg by 1°C.' },
    ],
    sources: [
      { label: 'NIST Chemistry WebBook: Thermophysical properties of water', url: 'https://webbook.nist.gov/chemistry/fluid/' },
    ],
  },
  related: ['electricity-cost', 'cook-appliance-cost', 'coffee-cost-per-cup'],
  examples: [
    // 1*4.186*80 = 334.88 kJ; /3600 = 0.0930222 kWh; /0.85 = 0.1094379; *0.17 = 0.0186044; *4*365 = 27.162489; /12 = 2.263541
    { values: { litres: 1, start: 20, eff: 85, boils: 4, price: 0.17 }, expect: { kwhBoil: 0.10943790849673202, perBoil: 0.018604444444444444, yearly: 27.16248888888889, monthly: 2.263540740740741 }, tolerance: 1e-9 },
    // 1.7*4.186*90 = 640.458 kJ; /3600 = 0.177905; /0.8 = 0.2223813; *0.25 = 0.0555953; *3*365 = 60.876867
    { values: { litres: 1.7, start: 10, eff: 80, boils: 3, price: 0.25 }, expect: { kwhBoil: 0.22238125, perBoil: 0.0555953125, yearly: 60.87686718749999 }, tolerance: 1e-9 },
  ],
});
