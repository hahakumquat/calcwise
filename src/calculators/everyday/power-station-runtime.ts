import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const hm = (h: number) => {
  const total = Math.round(h * 60);
  return `${Math.floor(total / 60)} h ${total % 60} min`;
};

export default defineCalculator({
  slug: 'power-station-runtime',
  title: 'Power Station Runtime Calculator',
  category: 'everyday',
  description: 'Find how long a portable power station runs your gear. Enter battery Wh, usable percent and load in watts to get hours and minutes, plus a low 45 W load.',
  keywords: ['power station runtime calculator', 'how long will a power station run a fridge', 'jackery runtime', 'portable power station hours', 'battery backup runtime', 'wh to hours'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'capacity', label: 'Battery capacity', type: 'number', default: 2048, min: 0, step: 10, suffix: 'Wh', info: 'Watt-hours printed on the power station.' },
    { id: 'usable', label: 'Usable after losses and reserve', type: 'number', default: 85, min: 0, max: 100, step: 1, suffix: '%', info: 'An assumption: inverter losses and a reserve you keep back. Change it to match your unit.' },
    { id: 'load', label: 'Total load', type: 'number', default: 300, min: 0, step: 10, suffix: 'W', info: 'Combined watts of everything plugged in.' },
  ],
  outputs: [
    { id: 'hours', label: 'Runtime at your load', format: 'number', precision: 2, suffix: 'hours', primary: true, info: 'Usable Wh ÷ load watts.' },
    { id: 'usableWh', label: 'Usable energy', format: 'number', precision: 1, suffix: 'Wh', info: 'Capacity × usable fraction.' },
    { id: 'hoursLow', label: 'Runtime at 45 W', format: 'number', precision: 2, suffix: 'hours', info: 'A small load such as a router and a few chargers.' },
  ],
  compute: (v) => {
    const cap = num(v.capacity), pct = num(v.usable), load = num(v.load);
    if (cap === null || pct === null || load === null) return { hours: null };
    if (cap <= 0 || pct <= 0 || pct > 100 || load <= 0) return { hours: null };
    const usableWh = cap * (pct / 100);
    const hours = usableWh / load;
    const hoursLow = usableWh / 45;
    if (![usableWh, hours, hoursLow].every(Number.isFinite)) return { hours: null };
    return {
      hours,
      usableWh,
      hoursLow,
      tone: 'ok',
      badge: hm(hours),
      note: `${fmt(cap, 0)} Wh at ${fmt(pct, 0)}% leaves ${fmt(usableWh, 1)} Wh. A ${fmt(load, 0)} W load runs for about ${fmt(hours)} hours (${hm(hours)}). A 45 W load would run about ${fmt(hoursLow)} hours. Real runtime varies with load swings, cold and battery age.`,
      chart: {
        type: 'bar',
        title: 'Runtime in hours',
        categories: [`${fmt(load, 0)} W load`, '45 W load'],
        series: [{ name: 'Hours', values: [hours, hoursLow] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Usable = ${fmt(cap, 0)} × ${fmt(pct, 0)}% = ${fmt(usableWh, 1)} Wh`,
        `Runtime = ${fmt(usableWh, 1)} ÷ ${fmt(load, 0)} = ${fmt(hours)} hours = ${hm(hours)}`,
        `At 45 W = ${fmt(usableWh, 1)} ÷ 45 = ${fmt(hoursLow)} hours`,
      ],
    };
  },
  content: {
    formula: [
      'Usable Wh = battery Wh × usable fraction',
      'Runtime (hours) = usable Wh ÷ load watts',
    ],
    body: [
      'Energy equals power times time, so a battery in watt-hours divided by a load in watts gives hours. Not all of the rated capacity reaches your devices, because the inverter wastes some as heat and you may not want to drain the unit to zero.',
      'The 85% usable default is an assumption, not a measured figure for your model. Lower it if you keep a bigger reserve or run AC loads, and raise it if you only use DC ports.',
      'Example: a 2,048 Wh station at 85% has 1,740.8 Wh usable. A 300 W load runs 5.80 hours (5 h 48 min), and a 45 W load runs 38.68 hours.',
      'Fridges and heaters cycle on and off, so add up average watts rather than peak watts. Cold weather and an aging battery shorten real runtime.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How long will a 2,048 Wh power station run a 300 W load?', a: 'With the 85% default, usable energy is 1,740.8 Wh, and 1,740.8 ÷ 300 is about 5.80 hours, or 5 h 48 min.' },
      { q: 'How long does it run a 45 W load?', a: 'About 38.68 hours with the defaults: 1,740.8 Wh ÷ 45 W.' },
      { q: 'Why not use the full rated Wh?', a: 'Inverter losses and a reserve you keep back reduce what reaches your devices. 85% is an assumption you can change.' },
      { q: 'Which watts should I enter?', a: 'The combined average watts of everything plugged in. Check labels or a plug-in watt meter.' },
    ],
    sources: [],
  },
  related: ['battery-runtime', 'generator-size', 'freezer-power-outage-food', 'standby-power-cost'],
  examples: [
    // usable 2048*0.85 = 1740.8; hours 1740.8/300 = 5.80267; at 45 W 1740.8/45 = 38.6844
    { values: { capacity: 2048, usable: 85, load: 300 }, expect: { usableWh: 1740.8, hours: 5.8027, hoursLow: 38.6844 }, tolerance: 0.01 },
    // usable 1000*0.9 = 900; hours 900/100 = 9; at 45 W 900/45 = 20
    { values: { capacity: 1000, usable: 90, load: 100 }, expect: { usableWh: 900, hours: 9, hoursLow: 20 }, tolerance: 0.01 },
  ],
});
