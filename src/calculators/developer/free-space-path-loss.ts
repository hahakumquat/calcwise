import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const fspl = (km: number, mhz: number) => 20 * Math.log10(km) + 20 * Math.log10(mhz) + 32.44;

export default defineCalculator({
  slug: 'free-space-path-loss',
  title: 'Free-Space Path Loss Calculator',
  category: 'developer',
  description: 'Work out free-space path loss in dB from distance and frequency, then the received level in dBm from transmit power and antenna gains.',
  keywords: ['free space path loss calculator', 'fspl calculator', 'path loss db', 'wifi range calculator', 'link budget calculator', 'received signal strength dbm'],
  updated: '2026-12-09',
  inputs: [
    { id: 'km', label: 'Distance (km)', type: 'number', default: 1, min: 0.000001, step: 0.1, suffix: 'km', info: 'Straight-line distance between the two antennas. 100 m is 0.1 km.' },
    { id: 'mhz', label: 'Frequency (MHz)', type: 'number', default: 2400, min: 0.001, step: 10, suffix: 'MHz', info: 'Wi-Fi 2.4 GHz is 2400 MHz; 5 GHz Wi-Fi is about 5800 MHz.' },
    { id: 'tx', label: 'Transmit power (dBm)', type: 'number', default: 20, min: -100, max: 100, step: 1, suffix: 'dBm', info: 'Power at the transmitter output. 20 dBm is 100 mW.' },
    { id: 'gtx', label: 'Transmit antenna gain (dBi)', type: 'number', default: 0, min: -20, max: 60, step: 1, suffix: 'dBi', info: 'Antenna gain in dBi. A basic router antenna is about 2 to 5 dBi; 0 means no gain.' },
    { id: 'grx', label: 'Receive antenna gain (dBi)', type: 'number', default: 0, min: -20, max: 60, step: 1, suffix: 'dBi', info: 'Antenna gain in dBi. A basic router antenna is about 2 to 5 dBi; 0 means no gain.' },
  ],
  outputs: [
    { id: 'loss', label: 'Free-space path loss', suffix: ' dB', precision: 2, primary: true, info: 'FSPL = 20·log10(d in km) + 20·log10(f in MHz) + 32.44.' },
    { id: 'rx', label: 'Received power', suffix: ' dBm', precision: 2, info: 'Transmit power + both antenna gains − path loss. Cable losses and obstacles are not included.' },
  ],
  compute: (v) => {
    const km = num(v.km), mhz = num(v.mhz), tx = num(v.tx), gtx = num(v.gtx), grx = num(v.grx);
    if (km === null || mhz === null || tx === null || gtx === null || grx === null) return { loss: null };
    if (km <= 0 || mhz <= 0) return { loss: null, error: 'Distance and frequency must be above 0.' };
    const loss = fspl(km, mhz);
    const rx = tx + gtx + grx - loss;
    const dists = [0.1, 0.5, 1, 2, 5, 10];
    return {
      loss, rx,
      note: 'Doubling the distance or the frequency adds about 6 dB of loss. Real links lose more to walls, trees and the ground.',
      chart: {
        type: 'bar',
        title: 'Path loss at this frequency vs distance (dB)',
        categories: dists.map((d) => `${d} km`),
        series: [{ name: 'Path loss (dB)', values: dists.map((d) => fspl(d, mhz)) }],
        format: { format: 'number' },
      },
      steps: [
        `FSPL = 20·log10(${fmt(km)}) + 20·log10(${fmt(mhz)}) + 32.44 = ${fmt(loss, 2)} dB`,
        `Received = ${fmt(tx)} + ${fmt(gtx)} + ${fmt(grx)} − ${fmt(loss, 2)} = ${fmt(rx, 2)} dBm`,
      ],
    };
  },
  content: {
    formula: ['FSPL (dB) = 20·log10(d) + 20·log10(f) + 32.44', 'd in kilometres, f in megahertz', 'Pr (dBm) = Pt + Gt + Gr − FSPL'],
    body: [
      'Free-space path loss is how much a radio signal weakens just by spreading out over distance, with nothing in the way. It grows with both distance and frequency, so a 5 GHz Wi-Fi signal fades faster than a 2.4 GHz one over the same gap.',
      'The constant 32.44 applies when distance is in kilometres and frequency in megahertz. Every doubling of distance or frequency adds 20·log10(2) ≈ 6.02 dB.',
      'Subtract the loss from your transmit power plus antenna gains to estimate the received level. This is the ideal case: walls, foliage, rain and ground reflections all add loss, and cable losses are not included.',
    ],
    faq: [
      { q: 'What is the path loss at 1 km and 2.4 GHz?', a: '20·log10(1) + 20·log10(2400) + 32.44 = 0 + 67.60 + 32.44 ≈ 100.04 dB.' },
      { q: 'What is the loss at 10 km and 100 MHz?', a: '20 + 40 + 32.44 = 92.44 dB.' },
      { q: 'Why does higher frequency lose more?', a: 'A smaller antenna aperture captures less of the spread-out wave, which shows up as 20·log10(f) in the formula.' },
      { q: 'How much does doubling the distance cost?', a: 'About 6 dB, because 20·log10(2) ≈ 6.02.' },
      { q: 'Does this include walls or trees?', a: 'No. It is the ideal line-of-sight figure; obstacles add extra loss.' },
    ],
    sources: [
      { label: 'Free-space path loss (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Free-space_path_loss' },
    ],
  },
  related: ['dbm-to-milliwatts', 'frequency-wavelength', 'decibel-sum', 'nyquist-sampling-rate'],
  examples: [
    // 20log10(2400)=67.60423; +32.44 = 100.04423; rx = 20-100.04423 = -80.04423
    { values: { km: 1, mhz: 2400, tx: 20, gtx: 0, grx: 0 }, expect: { loss: 100.04423, rx: -80.04423 }, tolerance: 1e-4 },
    // 20 + 40 + 32.44 = 92.44; rx = 30+3+3-92.44 = -56.44
    { values: { km: 10, mhz: 100, tx: 30, gtx: 3, grx: 3 }, expect: { loss: 92.44, rx: -56.44 }, tolerance: 1e-9 },
    // -20 + 75.26856 + 32.44 = 87.70856
    { values: { km: 0.1, mhz: 5800, tx: 20, gtx: 0, grx: 0 }, expect: { loss: 87.70856 }, tolerance: 1e-4 },
  ],
});
