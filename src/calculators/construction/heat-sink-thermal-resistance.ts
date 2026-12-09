import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'heat-sink-thermal-resistance',
  title: 'Heat Sink Thermal Resistance Calculator',
  category: 'construction',
  description: 'Find the maximum heat sink thermal resistance (°C/W) a transistor, regulator or MOSFET needs to stay under its junction temperature limit.',
  keywords: ['heat sink calculator', 'heat sink thermal resistance', 'required heat sink rating', 'junction temperature heat sink', 'thermal resistance calculator'],
  updated: '2026-12-09',
  inputs: [
    { id: 'p', label: 'Power dissipated', type: 'number', default: 5, min: 0, step: 0.1, suffix: 'W', info: 'The heat the part produces, in watts.' },
    { id: 'tj', label: 'Maximum junction temperature', type: 'number', default: 125, step: 1, suffix: '°C', info: 'The limit from the datasheet. Many parts use 125 °C or 150 °C; stay below it with some margin.' },
    { id: 'ta', label: 'Ambient temperature', type: 'number', default: 40, step: 1, suffix: '°C', info: 'The air temperature inside the case, not the room.' },
    { id: 'rjc', label: 'Junction to case (θJC)', type: 'number', default: 1.5, min: 0, step: 0.1, suffix: '°C/W', info: 'From the datasheet. About 1.5 °C/W for a TO-220 part.' },
    { id: 'rcs', label: 'Case to sink (θCS)', type: 'number', default: 0.5, min: 0, step: 0.1, suffix: '°C/W', info: 'The thermal pad or paste. About 0.5 °C/W for a TO-220 with a pad, less with paste.' },
  ],
  outputs: [
    { id: 'rsa', label: 'Heat sink must be at most', format: 'number', precision: 2, suffix: ' °C/W', primary: true, info: 'θSA = (Tj − Ta) / P − θJC − θCS.' },
    { id: 'rtot', label: 'Total allowed, junction to air', format: 'number', precision: 2, suffix: ' °C/W', info: 'θJA = (Tj − Ta) / P.' },
    { id: 'rise', label: 'Allowed temperature rise', format: 'number', precision: 1, suffix: ' °C', info: 'The most the junction may rise above the air: maximum junction temperature minus ambient.' },
  ],
  compute: (v) => {
    const p = num(v.p), tj = num(v.tj), ta = num(v.ta), rjc = num(v.rjc), rcs = num(v.rcs);
    if (p === null || tj === null || ta === null || rjc === null || rcs === null) return { rsa: null };
    if (p <= 0) return { rsa: null, error: 'Power must be above 0 W.' };
    if (tj <= ta) return { rsa: null, error: 'Maximum junction temperature must be above ambient.' };
    if (rjc < 0 || rcs < 0) return { rsa: null, error: 'Thermal resistances cannot be negative.' };
    const rise = tj - ta;
    const rtot = rise / p;
    const rsa = rtot - rjc - rcs;
    return {
      rsa, rtot, rise,
      note: rsa <= 0
        ? 'Even a perfect heat sink cannot hold this part under the limit. Lower the power, cool the air or pick a part with lower θJC.'
        : 'Pick a heat sink rated at or below this value at your airflow, ideally with some margin.',
      chart: {
        type: 'bar',
        title: 'Thermal budget (°C/W)',
        categories: ['Junction to case', 'Case to sink', 'Heat sink (max)'],
        series: [{ name: '°C/W', values: [rjc, rcs, Math.max(rsa, 0)] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Allowed rise = ${fmt(tj)} − ${fmt(ta)} = ${fmt(rise, 1)} °C`,
        `θJA = ${fmt(rise, 1)} / ${fmt(p)} = ${fmt(rtot, 2)} °C/W`,
        `θSA = ${fmt(rtot, 2)} − ${fmt(rjc)} − ${fmt(rcs)} = ${fmt(rsa, 2)} °C/W`,
      ],
    };
  },
  content: {
    formula: ['θJA = (Tj − Ta) / P', 'θSA = θJA − θJC − θCS'],
    body: [
      'Heat flows from the chip to the air through a chain of thermal resistances: junction to case, case to heat sink (through a pad or paste), and heat sink to air. Like resistors in series, they add up.',
      'The temperature rise is the power times the total resistance. To keep the junction under its limit, the whole chain must stay under (Tj − Ta) / P, and whatever is left after the part and pad is the most the heat sink can have.',
      'A lower θSA means a bigger or better-cooled heat sink. Airflow lowers it a lot, and the datasheet rating of a heat sink often assumes a certain airflow.',
      'Use the temperature of the air around the sink, which is usually warmer than the room when the part sits in a closed case. Leave margin below the datasheet maximum for a longer life.',
    ],
    faq: [
      { q: 'What sink do I need for 5 W at 40 °C ambient and a 125 °C limit?', a: 'The allowed rise is 85 °C, so θJA is 85 / 5 = 17 °C/W. With θJC 1.5 and θCS 0.5, the heat sink must be at most 15 °C/W.' },
      { q: 'What if the result is negative?', a: 'The part and pad already use up the whole budget. Reduce the power, lower the ambient temperature or use a part with a lower θJC.' },
      { q: 'Where do I find θJC?', a: 'In the part’s datasheet, in the thermal characteristics table.' },
      { q: 'Does paste or a pad matter?', a: 'Yes. A bare joint can be several °C/W; paste or a good pad brings θCS down to a fraction of a degree per watt.' },
      { q: 'Should I run right at the limit?', a: 'No. Hotter parts age faster, so pick a heat sink better than the minimum.' },
    ],
    sources: [
      { label: 'Thermal resistance in electronics (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Thermal_resistance_in_electronics' },
      { label: 'Heat sink (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Heat_sink' },
    ],
  },
  related: ['linear-regulator-heat', 'mosfet-heat', 'lm317-output-voltage', 'ohms-law'],
  examples: [
    // rise 85; thja 17; sa 15
    { values: { p: 5, tj: 125, ta: 40, rjc: 1.5, rcs: 0.5 }, expect: { rsa: 15, rtot: 17, rise: 85 }, tolerance: 1e-6 },
    // rise 100; thja 100/20=5; sa 5-1-0.2=3.8
    { values: { p: 20, tj: 150, ta: 50, rjc: 1, rcs: 0.2 }, expect: { rsa: 3.8, rtot: 5, rise: 100 }, tolerance: 1e-6 },
    // rise 75; thja 75/2.5=30; sa 30-4-1=25
    { values: { p: 2.5, tj: 100, ta: 25, rjc: 4, rcs: 1 }, expect: { rsa: 25, rtot: 30, rise: 75 }, tolerance: 1e-6 },
  ],
});
