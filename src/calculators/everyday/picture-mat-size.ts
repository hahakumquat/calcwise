import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'picture-mat-size',
  title: 'Picture Mat Size Calculator',
  category: 'everyday',
  description: 'Work out the mat window size and the border widths for a picture frame from your artwork size, the frame opening and how much the mat overlaps the art.',
  keywords: ['picture mat size calculator', 'mat board border calculator', 'mat window size', 'how to size a mat for a frame', 'mat opening calculator', 'bottom weighted mat'],
  updated: '2026-12-13',
  inputs: [
    { id: 'artW', label: 'Artwork width', type: 'number', suffix: 'in', default: 8, min: 0, step: 0.25, info: 'The width of the print or artwork, in inches.' },
    { id: 'artH', label: 'Artwork height', type: 'number', suffix: 'in', default: 10, min: 0, step: 0.25, info: 'The height of the print or artwork, in inches.' },
    { id: 'frameW', label: 'Frame opening width', type: 'number', suffix: 'in', default: 11, min: 0, step: 0.25, info: 'The width of the frame glass area, which is the size of the mat board, in inches.' },
    { id: 'frameH', label: 'Frame opening height', type: 'number', suffix: 'in', default: 14, min: 0, step: 0.25, info: 'The height of the frame glass area, which is the size of the mat board, in inches.' },
    { id: 'overlap', label: 'Overlap per side', type: 'number', suffix: 'in', default: 0.25, min: 0, step: 0.125, help: 'How far the mat covers the edge of the art. A quarter inch is common.', info: 'The mat window is smaller than the artwork so the mat holds it in place. This is how much the mat covers on each side.' },
    { id: 'extra', label: 'Bottom weighting', type: 'number', suffix: 'in', default: 0, min: 0, step: 0.125, optional: true, help: 'Optional. Extra width added to the bottom border.', info: 'Many framers make the bottom border a little wider than the top. Enter how much wider, or leave it blank for equal top and bottom.' },
  ],
  outputs: [
    { id: 'window', label: 'Mat window (width by height)', format: 'text', primary: true, info: 'The size of the hole to cut in the mat: the artwork size minus the overlap on each side.' },
    { id: 'windowW', label: 'Window width', format: 'number', precision: 2, suffix: 'in', info: 'Artwork width minus twice the overlap.' },
    { id: 'windowH', label: 'Window height', format: 'number', precision: 2, suffix: 'in', info: 'Artwork height minus twice the overlap.' },
    { id: 'side', label: 'Side border', format: 'number', precision: 2, suffix: 'in', info: 'Frame width minus the window width, shared between the two sides.' },
    { id: 'top', label: 'Top border', format: 'number', precision: 2, suffix: 'in', info: 'Space above the window.' },
    { id: 'bottom', label: 'Bottom border', format: 'number', precision: 2, suffix: 'in', info: 'Space below the window, including any bottom weighting.' },
  ],
  compute: (v) => {
    const aw = num(v.artW), ah = num(v.artH), fw = num(v.frameW), fh = num(v.frameH), ov = num(v.overlap);
    const extra = num(v.extra) ?? 0;
    if (aw === null || ah === null || fw === null || fh === null || ov === null) return { window: null };
    if (aw <= 0 || ah <= 0 || fw <= 0 || fh <= 0) return { window: null, error: 'Artwork and frame sizes must all be above 0.' };
    if (ov < 0 || extra < 0) return { window: null, error: 'Overlap and weighting cannot be negative.' };
    const ww = aw - 2 * ov, wh = ah - 2 * ov;
    if (ww <= 0 || wh <= 0) return { window: null, error: 'The overlap is too large for this artwork.' };
    if (ww >= fw || wh >= fh) return { window: null, error: 'The mat window is as big as the frame opening, so there is no room for a border. Use a larger frame or smaller overlap.' };
    const side = (fw - ww) / 2;
    const vertical = fh - wh;
    const top = (vertical - extra) / 2;
    if (top < 0) return { window: null, error: 'The bottom weighting is more than the space available. Reduce it.' };
    const bottom = top + extra;
    return {
      window: `${fmt(ww)} x ${fmt(wh)} in`,
      windowW: ww,
      windowH: wh,
      side,
      top,
      bottom,
      tone: 'ok',
      badge: `Window ${fmt(ww)} x ${fmt(wh)} in`,
      chart: {
        type: 'bar' as const,
        title: 'Mat borders (inches)',
        categories: ['Side', 'Top', 'Bottom'],
        series: [{ name: 'Border', values: [side, top, bottom] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Window = ${fmt(aw)} - 2 x ${fmt(ov)} = ${fmt(ww)} wide, ${fmt(ah)} - 2 x ${fmt(ov)} = ${fmt(wh)} tall.`,
        `Side border = (${fmt(fw)} - ${fmt(ww)}) / 2 = ${fmt(side)} in.`,
        `Top = (${fmt(fh)} - ${fmt(wh)} - ${fmt(extra)}) / 2 = ${fmt(top)} in; bottom = ${fmt(top)} + ${fmt(extra)} = ${fmt(bottom)} in.`,
      ],
      note: 'Measure the real artwork and the real frame opening before you cut. Mat board is cut to the frame opening size, and the window is cut with its position measured from those edges.',
    };
  },
  content: {
    formula: [
      'Window = artwork size - 2 x overlap (each way)',
      'Side border = (frame width - window width) / 2',
      'Top = (frame height - window height - weighting) / 2',
      'Bottom = top + weighting',
    ],
    body: [
      'A mat is a board with a window cut in it that sits between the glass and the artwork. The window is slightly smaller than the art, so the mat overlaps its edges and holds it in place.',
      'Enter the artwork size, the frame opening size and the overlap. The calculator gives the window size and the width of the border on each side. Borders are equal left and right.',
      'Many framers make the bottom border a touch wider than the top, called bottom weighting, because it looks balanced on a wall. Add a number for it if you want that look, or leave it blank for equal top and bottom.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'An 8 x 10 in print in an 11 x 14 in frame with a 0.25 in overlap needs a window of 7.5 x 9.5 in. The side border is (11 - 7.5) / 2 = 1.75 in, and the top and bottom borders are each (14 - 9.5) / 2 = 2.25 in.',
          'With 0.5 in of bottom weighting the top is (4.5 - 0.5) / 2 = 2 in and the bottom is 2.5 in.',
        ],
      },
    ],
    faq: [
      { q: 'What size mat window for an 8x10 print?', a: 'With a 0.25 in overlap on each side, 7.5 x 9.5 in. In an 11 x 14 in frame that leaves a 1.75 in side border and 2.25 in top and bottom borders.' },
      { q: 'How much should a mat overlap the art?', a: 'A quarter inch per side is a common choice. It is editable, so use whatever your framer or the print instructions suggest.' },
      { q: 'What is bottom weighting?', a: 'Making the bottom border a little wider than the top. With 0.5 in of weighting in the example, the top is 2 in and the bottom is 2.5 in.' },
      { q: 'What if the window comes out too big?', a: 'If the window is as big as the frame opening there is no border left, and the calculator shows an error. Use a larger frame, or less art showing.' },
    ],
    sources: [],
  },
  related: ['picture-hanging'],
  examples: [
    // window 8 - 0.5 = 7.5, 10 - 0.5 = 9.5; side (11 - 7.5)/2 = 1.75; vertical 14 - 9.5 = 4.5, top = bottom = 2.25
    { values: { artW: 8, artH: 10, frameW: 11, frameH: 14, overlap: 0.25, extra: 0 }, expect: { windowW: 7.5, windowH: 9.5, side: 1.75, top: 2.25, bottom: 2.25 }, tolerance: 0.01 },
    // extra 0.5: top (4.5 - 0.5)/2 = 2.00, bottom 2.50
    { values: { artW: 8, artH: 10, frameW: 11, frameH: 14, overlap: 0.25, extra: 0.5 }, expect: { top: 2, bottom: 2.5 }, tolerance: 0.01 },
    { values: { artW: 12, artH: 10, frameW: 11, frameH: 14, overlap: 0.25, extra: 0 }, expect: { error: 'The mat window is as big as the frame opening, so there is no room for a border. Use a larger frame or smaller overlap.' } },
  ],
});
