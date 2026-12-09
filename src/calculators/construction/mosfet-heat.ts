import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'mosfet-heat',
  title: 'MOSFET Power Loss and Temperature Calculator',
  category: 'construction',
  description: 'Estimate MOSFET conduction loss, switching loss, total heat and junction temperature from Rds(on), current, voltage and frequency.',
  keywords: ['mosfet power dissipation', 'mosfet conduction loss', 'mosfet switching loss calculator', 'mosfet junction temperature', 'rds on power loss'],
  updated: '2026-12-09',
  inputs: [
    { id: 'rds', label: 'On-resistance Rds(on)', type: 'number', default: 20, min: 0, step: 1, suffix: 'mΩ', info: 'From the datasheet, at your gate voltage and a warm junction.' },
    { id: 'i', label: 'RMS drain current', type: 'number', default: 5, min: 0, step: 0.1, suffix: 'A', info: 'The current through the switch while it is on.' },
    { id: 'vds', label: 'Switched voltage', type: 'number', default: 12, min: 0, step: 0.5, suffix: 'V', info: 'The voltage the MOSFET blocks when it is off.' },
    { id: 'tsw', label: 'Rise time + fall time', type: 'number', default: 40, min: 0, step: 5, suffix: 'ns', info: 'Total time spent switching per cycle, from the datasheet or a scope.' },
    { id: 'f', label: 'Switching frequency', type: 'number', default: 100, min: 0, step: 10, suffix: 'kHz', info: 'Use 0 for a switch that stays on, such as a load switch.' },
    { id: 'theta', label: 'Thermal resistance (junction to air)', type: 'number', default: 62, min: 0, step: 1, suffix: '°C/W', info: 'θJA from the datasheet. About 62 °C/W for a TO-220 with no heat sink.' },
    { id: 'ta', label: 'Ambient temperature', type: 'number', default: 25, step: 1, suffix: '°C', info: 'The air temperature around the part.' },
  ],
  outputs: [
    { id: 'p', label: 'Total heat', format: 'number', precision: 3, suffix: ' W', primary: true, info: 'Conduction loss plus switching loss.' },
    { id: 'pc', label: 'Conduction loss', format: 'number', precision: 3, suffix: ' W', info: 'P = I² × Rds(on).' },
    { id: 'ps', label: 'Switching loss', format: 'number', precision: 3, suffix: ' W', info: 'P ≈ ½ × V × I × (tr + tf) × f.' },
    { id: 'tj', label: 'Junction temperature', format: 'number', precision: 1, suffix: ' °C', info: 'Tj = Ta + P × θJA. Keep it under the datasheet maximum, often 150 °C.' },
  ],
  compute: (v) => {
    const rdsM = num(v.rds), i = num(v.i), vds = num(v.vds), tswNs = num(v.tsw), fKhz = num(v.f), theta = num(v.theta), ta = num(v.ta);
    if (rdsM === null || i === null || vds === null || tswNs === null || fKhz === null || theta === null || ta === null) return { p: null };
    if (rdsM < 0 || i < 0 || vds < 0 || tswNs < 0 || fKhz < 0 || theta < 0) return { p: null, error: 'Values cannot be negative.' };
    const pc = i * i * (rdsM / 1000);
    const ps = 0.5 * vds * i * (tswNs * 1e-9) * (fKhz * 1e3);
    const p = pc + ps;
    const tj = ta + p * theta;
    return {
      p, pc, ps, tj,
      note: tj > 150 ? 'This is above the usual 150 °C limit. Use a lower Rds(on) part, a heat sink or a lower frequency.' : 'This is under the usual 150 °C limit, but check your part’s datasheet.',
      chart: {
        type: 'bar',
        title: 'Where the heat comes from (W)',
        categories: ['Conduction', 'Switching'],
        series: [{ name: 'Watts', values: [pc, ps] }],
        format: { format: 'number' },
      },
      steps: [
        `Conduction = ${fmt(i)}² × ${fmt(rdsM / 1000, 4)} = ${fmt(pc, 3)} W`,
        `Switching = ½ × ${fmt(vds)} × ${fmt(i)} × ${fmt(tswNs * 1e-9, 9)} × ${fmt(fKhz * 1e3)} = ${fmt(ps, 3)} W`,
        `Total = ${fmt(p, 3)} W`,
        `Tj = ${fmt(ta)} + ${fmt(p, 3)} × ${fmt(theta)} = ${fmt(tj, 1)} °C`,
      ],
    };
  },
  content: {
    formula: ['Pcond = I² × Rds(on)', 'Psw ≈ ½ × V × I × (tr + tf) × f', 'Tj = Ta + (Pcond + Psw) × θJA'],
    body: [
      'A MOSFET wastes power in two ways. While it is on, current flowing through its on-resistance makes I² × Rds(on) watts of heat.',
      'While it switches, voltage and current overlap for a few nanoseconds. The average loss is about half of V × I over the rise and fall time, multiplied by how many times per second it switches.',
      'The junction warms by the total heat times the thermal resistance. A heat sink or more copper lowers θJA.',
      'This is a first estimate. Rds(on) rises as the part heats up, often by 50% or more at 100 °C, and gate charge and body diode losses are left out, so use a warm Rds(on) value from the datasheet.',
    ],
    faq: [
      { q: 'What is the loss for 5 A through 20 mΩ at 12 V and 100 kHz?', a: 'Conduction is 5² × 0.02 = 0.5 W. Switching with 40 ns edges is 0.5 × 12 × 5 × 40 ns × 100 kHz = 0.12 W, so 0.62 W in total.' },
      { q: 'How hot does that get?', a: 'At 62 °C/W in 25 °C air, the junction is 25 + 0.62 × 62 = 63.4 °C.' },
      { q: 'Which loss matters more?', a: 'At low frequency conduction usually dominates. As frequency rises, switching loss grows in proportion and can take over.' },
      { q: 'What if my MOSFET is just a load switch?', a: 'Set the frequency to 0. Only the conduction loss remains.' },
      { q: 'Why use a warm Rds(on)?', a: 'On-resistance climbs with temperature, so the cold datasheet number understates the heat once the part is running.' },
    ],
    sources: [
      { label: 'Power MOSFET (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Power_MOSFET' },
      { label: 'Thermal resistance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Thermal_resistance' },
    ],
  },
  related: ['linear-regulator-heat', 'buck-converter-duty-cycle', 'boost-converter-duty-cycle', 'ohms-law'],
  examples: [
    // pc=25*0.02=0.5; ps=0.5*12*5*40e-9*1e5=0.12; p=0.62; tj=25+0.62*62=63.44
    { values: { rds: 20, i: 5, vds: 12, tsw: 40, f: 100, theta: 62, ta: 25 }, expect: { p: 0.62, pc: 0.5, ps: 0.12, tj: 63.44 }, tolerance: 1e-4 },
    // pc=100*0.01=1; ps=0.5*24*10*50e-9*2e5=1.2; p=2.2; tj=40+2.2*40=128
    { values: { rds: 10, i: 10, vds: 24, tsw: 50, f: 200, theta: 40, ta: 40 }, expect: { p: 2.2, pc: 1, ps: 1.2, tj: 128 }, tolerance: 1e-4 },
    // load switch: pc=4*0.05=0.2; ps=0; tj=30+0.2*50=40
    { values: { rds: 50, i: 2, vds: 5, tsw: 20, f: 0, theta: 50, ta: 30 }, expect: { p: 0.2, pc: 0.2, ps: 0, tj: 40 }, tolerance: 1e-4 },
  ],
});
