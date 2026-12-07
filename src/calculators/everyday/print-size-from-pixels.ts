import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (x: number, d = 2) => Number(x.toFixed(d)).toLocaleString('en-US');
const size = (w: number, h: number) => `${fmt(w)} x ${fmt(h)} in`;

export default defineCalculator({
  slug: 'print-size-from-pixels',
  title: 'Print Size from Pixels (DPI) Calculator',
  category: 'everyday',
  description: 'See how large a photo can print from its pixel size at 300 or 150 dpi, or how many pixels you need for a print size such as 8 x 10 inches.',
  keywords: ['print size from pixels', 'dpi calculator', 'photo print size calculator', 'pixels needed for print', 'megapixels to print size', 'image resolution for printing', '300 dpi print size'],
  updated: '2026-11-29',
  inputs: [
    { id: 'mode', label: 'I want to', type: 'select', default: 'photo', segmented: true, options: [{ value: 'photo', label: 'Print my photo' }, { value: 'print', label: 'Plan a print size' }], info: 'Choose "Print my photo" if you know the photo’s pixels, or "Plan a print size" to find the pixels you need.' },
    { id: 'wpx', label: 'Width', type: 'number', suffix: 'px', default: 4000, min: 1, step: 1, info: 'Image width in pixels, shown in the file’s properties or image details.', showWhen: { input: 'mode', is: 'photo' } },
    { id: 'hpx', label: 'Height', type: 'number', suffix: 'px', default: 6000, min: 1, step: 1, info: 'Image height in pixels.', showWhen: { input: 'mode', is: 'photo' } },
    { id: 'win', label: 'Print width', type: 'number', suffix: 'in', default: 8, min: 0, step: 0.5, info: 'Width of the print in inches.', showWhen: { input: 'mode', is: 'print' } },
    { id: 'hin', label: 'Print height', type: 'number', suffix: 'in', default: 10, min: 0, step: 0.5, info: 'Height of the print in inches.', showWhen: { input: 'mode', is: 'print' } },
    { id: 'dpi', label: 'Print resolution', type: 'number', suffix: 'dpi', default: 300, min: 1, step: 10, info: 'Dots (pixels) per inch. 300 is a common target for sharp prints viewed up close; 150 is often acceptable for larger prints viewed from further away. Check your printer’s advice.' },
  ],
  outputs: [
    { id: 'printAt', label: 'Largest print at this dpi', format: 'text', primary: true, info: 'Pixels divided by dpi, for width and height.', showWhen: { input: 'mode', is: 'photo' } },
    { id: 'at300', label: 'At 300 dpi', format: 'text', info: 'Largest print for sharp, close-up viewing.', showWhen: { input: 'mode', is: 'photo' } },
    { id: 'at150', label: 'At 150 dpi', format: 'text', info: 'Largest print where some softness is acceptable, such as a poster seen from a distance.', showWhen: { input: 'mode', is: 'photo' } },
    { id: 'need', label: 'Pixels needed', format: 'text', primary: true, info: 'Print size in inches multiplied by dpi.', showWhen: { input: 'mode', is: 'print' } },
    { id: 'mp', label: 'Megapixels', format: 'number', precision: 2, suffix: 'MP', info: 'Width x height in pixels divided by one million.' },
  ],
  compute: (v) => {
    const mode = String(v.mode ?? 'photo');
    const dpi = num(v.dpi);
    if (dpi === null) return { mp: null };
    if (dpi <= 0) return { mp: null, error: 'Print resolution must be above 0.' };
    if (mode === 'print') {
      const w = num(v.win), h = num(v.hin);
      if (w === null || h === null) return { mp: null };
      if (w <= 0 || h <= 0) return { mp: null, error: 'Enter a print size above 0 in both directions.' };
      const pw = Math.ceil(w * dpi - 1e-9), ph = Math.ceil(h * dpi - 1e-9);
      const mp = (pw * ph) / 1e6;
      return {
        need: `${pw.toLocaleString('en-US')} x ${ph.toLocaleString('en-US')} px`,
        mp,
        tone: 'ok',
        badge: `${fmt(mp)} MP needed`,
        chart: {
          type: 'bar',
          title: `Megapixels needed for ${fmt(w)} x ${fmt(h)} in`,
          categories: ['150 dpi', '200 dpi', '300 dpi', '600 dpi'],
          series: [{ name: 'Megapixels', values: [150, 200, 300, 600].map((d) => (Math.ceil(w * d - 1e-9) * Math.ceil(h * d - 1e-9)) / 1e6) }],
          format: { format: 'number' },
        },
        steps: [
          `Width: ${fmt(w)} in x ${fmt(dpi, 0)} dpi = ${pw.toLocaleString('en-US')} px.`,
          `Height: ${fmt(h)} in x ${fmt(dpi, 0)} dpi = ${ph.toLocaleString('en-US')} px.`,
          `Megapixels: ${pw.toLocaleString('en-US')} x ${ph.toLocaleString('en-US')} / 1,000,000 = ${fmt(mp)} MP.`,
        ],
        note: 'Pixels are rounded up to whole pixels. Printers may crop slightly to fit paper, so leave a little extra.',
      };
    }
    const wp = num(v.wpx), hp = num(v.hpx);
    if (wp === null || hp === null) return { mp: null };
    if (wp <= 0 || hp <= 0) return { mp: null, error: 'Enter a pixel width and height above 0.' };
    const mp = (wp * hp) / 1e6;
    const longEdge = Math.max(wp, hp);
    return {
      printAt: size(wp / dpi, hp / dpi),
      at300: size(wp / 300, hp / 300),
      at150: size(wp / 150, hp / 150),
      mp,
      tone: 'ok',
      badge: `${fmt(mp, 1)} MP`,
      chart: {
        type: 'bar',
        title: 'Longest print edge by resolution (in)',
        categories: ['100 dpi', '150 dpi', '200 dpi', '300 dpi'],
        series: [{ name: 'Longest edge (in)', values: [100, 150, 200, 300].map((d) => longEdge / d) }],
        format: { format: 'number' },
      },
      steps: [
        `At ${fmt(dpi, 0)} dpi: ${wp.toLocaleString('en-US')} / ${fmt(dpi, 0)} = ${fmt(wp / dpi)} in wide, ${hp.toLocaleString('en-US')} / ${fmt(dpi, 0)} = ${fmt(hp / dpi)} in tall.`,
        `Megapixels: ${wp.toLocaleString('en-US')} x ${hp.toLocaleString('en-US')} / 1,000,000 = ${fmt(mp)} MP.`,
      ],
      note: 'The right dpi depends on the printer, the paper and how close people stand. Prints made at lower dpi look softer up close.',
    };
  },
  content: {
    formula: [
      'Print size (in) = pixels / dpi',
      'Pixels needed = print size (in) x dpi',
      'Megapixels = width px x height px / 1,000,000',
    ],
    body: [
      'A digital photo has a fixed number of pixels. How large it can print before it looks soft depends on how many pixels you give each inch of paper, which is the dpi. Divide the pixels by the dpi and you get the print size in inches.',
      'Use "Print my photo" to see the largest print from a file at 300 dpi (sharp, close up), 150 dpi (acceptable at a distance) or any dpi you choose. Use "Plan a print size" to find how many pixels a 8 x 10 or a poster needs.',
      'These are guides, not hard limits. Some print shops accept lower dpi and good upscaling can help, but a file with too few pixels cannot gain real detail.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A 4000 x 6000 px photo is 24 MP. At 300 dpi it prints at 4000 / 300 = 13.33 in by 6000 / 300 = 20 in. At 150 dpi it prints at 26.67 x 40 in.',
          'Going the other way, an 8 x 10 in print at 300 dpi needs 8 x 300 = 2,400 by 10 x 300 = 3,000 px, which is 7.2 MP.',
        ],
      },
    ],
    faq: [
      { q: 'What size can I print a 24 megapixel photo?', a: 'A 4000 x 6000 px photo prints at 13.33 x 20 in at 300 dpi and 26.67 x 40 in at 150 dpi.' },
      { q: 'How many pixels do I need for an 8 x 10 print?', a: 'At 300 dpi, 2,400 x 3,000 px, which is 7.2 megapixels.' },
      { q: 'Is 300 dpi always required?', a: 'No. It is a common target for sharp close-up prints. Large prints viewed from further away often look fine at 150 dpi or less. Ask your print shop for its recommendation.' },
      { q: 'Does the dpi stored in my file matter?', a: 'Not for the pixel count. Only the number of pixels and the dpi you choose to print at set the print size.' },
    ],
    sources: [],
  },
  related: ['aspect-ratio', 'screen-ppi', 'wrapping-paper', 'tablecloth-size'],
  examples: [
    // 4000/300 = 13.3333, 6000/300 = 20; /150 = 26.6667 x 40; 24 MP.
    { values: { mode: 'photo', wpx: 4000, hpx: 6000, dpi: 300 }, expect: { printAt: '13.33 x 20 in', at300: '13.33 x 20 in', at150: '26.67 x 40 in', mp: 24 }, tolerance: 0.001 },
    // 8 x 300 = 2400; 10 x 300 = 3000; 7.2 MP.
    { values: { mode: 'print', win: 8, hin: 10, dpi: 300 }, expect: { need: '2,400 x 3,000 px', mp: 7.2 }, tolerance: 0.001 },
    // 3000 x 2000 at 200 dpi = 15 x 10 in; 6 MP.
    { values: { mode: 'photo', wpx: 3000, hpx: 2000, dpi: 200 }, expect: { printAt: '15 x 10 in', mp: 6 }, tolerance: 0.001 },
    { values: { mode: 'print', win: 0, hin: 10, dpi: 300 }, expect: { error: 'Enter a print size above 0 in both directions.' } },
  ],
});
