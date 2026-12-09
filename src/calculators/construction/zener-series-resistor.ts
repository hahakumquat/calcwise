import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'zener-series-resistor',
  title: 'Zener Diode Series Resistor Calculator',
  category: 'construction',
  description: 'Find the series resistor for a zener diode shunt regulator, plus the resistor and zener power ratings you need.',
  keywords: ['zener diode resistor calculator', 'zener series resistor', 'zener regulator calculator', 'zener power dissipation', 'shunt regulator resistor'],
  updated: '2026-12-09',
  inputs: [
    { id: 'vin', label: 'Supply voltage', type: 'number', default: 12, min: 0, step: 0.1, suffix: 'V', info: 'The unregulated input voltage. Must be above the zener voltage.' },
    { id: 'vz', label: 'Zener voltage', type: 'number', default: 5.1, min: 0, step: 0.1, suffix: 'V', info: 'The rated voltage printed in the zener datasheet, such as 5.1 V.' },
    { id: 'il', label: 'Load current', type: 'number', default: 20, min: 0, step: 1, suffix: 'mA', info: 'The most current your load draws.' },
    { id: 'izmin', label: 'Minimum zener current', type: 'number', default: 5, min: 0, step: 0.5, suffix: 'mA', info: 'Current kept flowing in the zener so it stays in regulation. Check the datasheet; 5 mA is a common choice.' },
  ],
  outputs: [
    { id: 'r', label: 'Series resistor', format: 'number', precision: 1, suffix: ' Ω', primary: true, info: 'R = (Vin − Vz) / (IL + Iz min). Round to a standard value just below this.' },
    { id: 'itot', label: 'Current through the resistor', format: 'number', precision: 2, suffix: ' mA', info: 'Load current plus minimum zener current.' },
    { id: 'pr', label: 'Resistor power', format: 'number', precision: 3, suffix: ' W', info: 'P = I² × R. Choose a resistor rated at least double this.' },
    { id: 'pz', label: 'Zener power (load removed)', format: 'number', precision: 3, suffix: ' W', info: 'Worst case: the whole resistor current flows through the zener. P = Vz × I.' },
  ],
  compute: (v) => {
    const vin = num(v.vin), vz = num(v.vz), ilMa = num(v.il), izMa = num(v.izmin);
    if (vin === null || vz === null || ilMa === null || izMa === null) return { r: null };
    if (vz <= 0) return { r: null, error: 'Zener voltage must be above 0.' };
    if (vin <= vz) return { r: null, error: 'Supply voltage must be higher than the zener voltage.' };
    if (ilMa < 0 || izMa < 0 || ilMa + izMa <= 0) return { r: null, error: 'Load current and minimum zener current cannot both be 0.' };
    const i = (ilMa + izMa) / 1000;
    const drop = vin - vz;
    const r = drop / i;
    const pr = i * i * r;
    const pz = vz * i;
    return {
      r, itot: i * 1000, pr, pz,
      note: `The zener must handle ${fmt(pz, 3)} W if the load is disconnected, so pick a part rated higher.`,
      chart: {
        type: 'bar',
        title: 'Power the parts must handle (W)',
        categories: ['Resistor', 'Zener (no load)'],
        series: [{ name: 'Watts', values: [pr, pz] }],
        format: { format: 'number' },
      },
      steps: [
        `Resistor drop = ${fmt(vin)} − ${fmt(vz)} = ${fmt(drop, 3)} V`,
        `Current = ${fmt(ilMa)} + ${fmt(izMa)} = ${fmt(i * 1000, 2)} mA`,
        `R = ${fmt(drop, 3)} / ${fmt(i, 4)} = ${fmt(r, 1)} Ω`,
        `Resistor power = ${fmt(i, 4)}² × ${fmt(r, 1)} = ${fmt(pr, 3)} W`,
        `Zener power (no load) = ${fmt(vz)} × ${fmt(i, 4)} = ${fmt(pz, 3)} W`,
      ],
    };
  },
  content: {
    formula: ['R = (Vin − Vz) / (IL + Iz min)', 'PR = I² × R', 'PZ = Vz × I (load removed)'],
    body: [
      'A zener diode shunt regulator is a resistor in series with a zener across the load. The zener holds its rated voltage as long as enough current flows through it, and the resistor drops the extra voltage.',
      'The resistor has to pass the load current plus a small minimum current for the zener. This calculator sizes it for that case with the supply voltage you enter.',
      'If the load is removed, all of that current flows through the zener, so its power rating must cover Vz × I. A rise in supply voltage raises both currents, so leave some margin.',
      'This is a simple model. Real zeners have a dynamic resistance, so the output voltage shifts a little with current, and the zener voltage drifts with temperature.',
    ],
    faq: [
      { q: 'What resistor do I need for a 5.1 V zener from a 12 V supply with a 20 mA load?', a: 'With 5 mA minimum zener current, R = (12 − 5.1) / 0.025 = 276 Ω. Use the next standard value down.' },
      { q: 'How much power does that resistor dissipate?', a: 'I² × R = 0.025² × 276 = 0.1725 W, so a 0.5 W resistor gives comfortable margin.' },
      { q: 'How much power must the zener handle?', a: 'If the load is removed, 5.1 V × 25 mA = 0.1275 W, so a 0.5 W zener is enough.' },
      { q: 'Why round the resistor down?', a: 'A slightly smaller resistor passes slightly more current, which keeps the zener in regulation at the full load.' },
      { q: 'Can I power a heavy load this way?', a: 'It wastes a lot of power as heat, so for loads of more than a few tens of milliamps a linear or switching regulator is a better fit.' },
    ],
    sources: [
      { label: 'Zener diode (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Zener_diode' },
      { label: 'Voltage regulator (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Voltage_regulator' },
    ],
  },
  related: ['led-resistor-value', 'voltage-divider', 'ohms-law', 'resistor-series-parallel'],
  examples: [
    // R=6.9/0.025=276; PR=0.025^2*276=0.1725; PZ=5.1*0.025=0.1275
    { values: { vin: 12, vz: 5.1, il: 20, izmin: 5 }, expect: { r: 276, itot: 25, pr: 0.1725, pz: 0.1275 }, tolerance: 1e-4 },
    // R=5.7/0.015=380; PR=0.000225*380=0.0855; PZ=3.3*0.015=0.0495
    { values: { vin: 9, vz: 3.3, il: 10, izmin: 5 }, expect: { r: 380, itot: 15, pr: 0.0855, pz: 0.0495 }, tolerance: 1e-4 },
    // R=12/0.06=200; PR=0.0036*200=0.72; PZ=12*0.06=0.72
    { values: { vin: 24, vz: 12, il: 50, izmin: 10 }, expect: { r: 200, itot: 60, pr: 0.72, pz: 0.72 }, tolerance: 1e-4 },
  ],
});
