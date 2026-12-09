import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'transistor-base-resistor',
  title: 'Transistor Base Resistor Calculator',
  category: 'construction',
  description: 'Find the base resistor that turns an NPN transistor fully on as a switch, from the load current, gain and drive voltage.',
  keywords: ['transistor base resistor calculator', 'bjt base resistor', 'npn transistor switch resistor', 'transistor saturation base current', 'base resistor value'],
  updated: '2026-12-09',
  inputs: [
    { id: 'vdrive', label: 'Drive voltage', type: 'number', default: 5, min: 0, step: 0.1, suffix: 'V', info: 'The logic or signal voltage that feeds the base resistor, such as 5 V or 3.3 V from a microcontroller.' },
    { id: 'vbe', label: 'Base-emitter drop', type: 'number', default: 0.7, min: 0, step: 0.05, suffix: 'V', info: 'About 0.7 V for a silicon NPN transistor. Check the datasheet for VBE(sat).' },
    { id: 'ic', label: 'Load current', type: 'number', default: 100, min: 0, step: 1, suffix: 'mA', info: 'The collector current your load needs, such as a relay coil or LED string.' },
    { id: 'hfe', label: 'Current gain (hFE)', type: 'number', default: 100, min: 1, step: 1, info: 'The minimum DC gain from the datasheet at your collector current.' },
    { id: 'od', label: 'Overdrive factor', type: 'number', default: 5, min: 1, step: 0.5, suffix: '×', info: 'How many times the bare minimum base current to supply. 2 to 10 is typical, so the transistor saturates reliably.' },
  ],
  outputs: [
    { id: 'rb', label: 'Base resistor', format: 'number', precision: 0, suffix: ' Ω', primary: true, info: 'Rb = (Vdrive − VBE) ÷ base current. Round down to a standard value.' },
    { id: 'ib', label: 'Base current', format: 'number', precision: 2, suffix: ' mA', info: 'Load current ÷ hFE × overdrive factor.' },
    { id: 'ibmin', label: 'Bare minimum base current', format: 'number', precision: 2, suffix: ' mA', info: 'Load current ÷ hFE, with no safety margin.' },
    { id: 'prb', label: 'Power in the resistor', format: 'number', precision: 2, suffix: ' mW', info: 'Voltage across the resistor times the base current.' },
  ],
  compute: (x) => {
    const vdrive = num(x.vdrive), vbe = num(x.vbe), ic = num(x.ic), hfe = num(x.hfe), od = num(x.od);
    if (vdrive === null || vbe === null || ic === null || hfe === null || od === null) return { rb: null };
    if (vdrive <= vbe) return { rb: null, error: 'The drive voltage must be above the base-emitter drop.' };
    if (ic <= 0) return { rb: null, error: 'Load current must be above 0 mA.' };
    if (hfe < 1) return { rb: null, error: 'Current gain must be at least 1.' };
    if (od < 1) return { rb: null, error: 'Overdrive factor must be at least 1.' };
    const ibmin = ic / hfe;
    const ib = ibmin * od;
    const vr = vdrive - vbe;
    const rb = vr / (ib / 1000);
    const prb = vr * ib;
    return {
      rb, ib, ibmin, prb,
      tone: 'good',
      badge: `${fmt(ib)} mA into the base`,
      note: 'Assumes an NPN transistor driven as a switch with the emitter at ground. Use the datasheet hFE at your collector current, not the headline value.',
      chart: {
        type: 'bar',
        title: 'Base current (mA)',
        categories: ['Bare minimum', 'With overdrive'],
        series: [{ name: 'mA', values: [ibmin, ib] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Minimum base current = ${fmt(ic)} mA / ${fmt(hfe)} = ${fmt(ibmin)} mA`,
        `With overdrive = ${fmt(ibmin)} × ${fmt(od)} = ${fmt(ib)} mA`,
        `Rb = (${fmt(vdrive)} − ${fmt(vbe)}) V / ${fmt(ib)} mA = ${fmt(rb)} Ω`,
      ],
    };
  },
  content: {
    formula: ['Ib(min) = Ic ÷ hFE', 'Ib = Ib(min) × overdrive', 'Rb = (Vdrive − VBE) ÷ Ib'],
    body: [
      'A transistor used as a switch should be driven hard on, not just enough to conduct. Datasheet gain is only a minimum and drops at high current, so you feed the base several times the bare minimum current. That pushes the transistor into saturation, where it behaves like a closed switch with a small voltage drop.',
      'Example: a 5 V pin switching a 100 mA load with an hFE of 100 needs at least 1 mA of base current. With a 5× overdrive that is 5 mA, and Rb = (5 − 0.7) ÷ 0.005 = 860 Ω. A standard 820 Ω resistor is a good pick.',
      'Pick the next standard value below the result. A slightly smaller resistor means a little more base current, which keeps the transistor saturated.',
    ],
    faq: [
      { q: 'Why not use Ic ÷ hFE exactly?', a: 'hFE varies between parts and falls at high current. Using the exact value leaves the transistor on the edge of saturation, where it runs hot. A 2× to 10× margin avoids that.' },
      { q: 'What overdrive factor should I use?', a: 'Many designers use 5 to 10. Some datasheets quote a forced gain of 10, which is the same as an overdrive of hFE ÷ 10 when hFE is 100.' },
      { q: 'What is the result with the default values?', a: 'A 5 V drive, 0.7 V base-emitter drop, 100 mA load, hFE of 100 and 5× overdrive give 5 mA of base current and an 860 Ω resistor.' },
      { q: 'Does this work for a PNP transistor?', a: 'The same maths applies with the voltage across the resistor measured the other way round, but this page assumes an NPN with its emitter at ground.' },
      { q: 'Should I use a MOSFET instead?', a: 'For loads above a few hundred milliamps, a logic-level MOSFET needs no steady gate current and wastes less power. The base resistor is the right tool for small loads.' },
    ],
    sources: [
      { label: 'Bipolar junction transistor (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Bipolar_junction_transistor' },
      { label: 'Transistor as a switch (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Transistor#Transistor_as_a_switch' },
    ],
  },
  related: ['led-resistor-value', 'ohms-law', 'voltage-divider', 'zener-series-resistor'],
  examples: [
    // ibmin 1, ib 5, rb 4.3/0.005 = 860, p = 4.3*5 = 21.5 mW
    { values: { vdrive: 5, vbe: 0.7, ic: 100, hfe: 100, od: 5 }, expect: { rb: 860, ib: 5, ibmin: 1, prb: 21.5 }, tolerance: 1e-6 },
    // ibmin 0.2, ib 0.4, rb 2.6/0.0004 = 6500, p = 2.6*0.4 = 1.04
    { values: { vdrive: 3.3, vbe: 0.7, ic: 20, hfe: 100, od: 2 }, expect: { rb: 6500, ib: 0.4, ibmin: 0.2, prb: 1.04 }, tolerance: 1e-6 },
    // ibmin 10, ib 30, rb 11.35/0.03 = 378.3333, p = 11.35*30 = 340.5
    { values: { vdrive: 12, vbe: 0.65, ic: 500, hfe: 50, od: 3 }, expect: { rb: 378.3333, ib: 30, ibmin: 10, prb: 340.5 }, tolerance: 1e-3 },
  ],
});
