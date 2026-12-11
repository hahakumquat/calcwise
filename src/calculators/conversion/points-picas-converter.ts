import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// Desktop-publishing point: 1/72 inch. 1 pica = 12 points = 1/6 inch. 1 inch = 25.4 mm.
const PT_PER: Record<string, number> = { pt: 1, pica: 12, in: 72, mm: 72 / 25.4 };

export default defineCalculator({
  slug: 'points-picas-converter',
  title: 'Points to Picas Converter',
  category: 'conversion',
  description: 'Convert typographic points to picas, inches and millimeters, or the other way round, using the desktop-publishing point of 1/72 inch.',
  keywords: ['points to picas', 'picas to points', 'points to inches', 'points to mm', 'pica converter', 'typography units', 'dtp point'],
  updated: '2026-12-11',
  inputs: [
    { id: 'value', label: 'Value', type: 'number', default: 36, min: 0, step: 1, info: 'The length to convert, in the unit chosen below.' },
    {
      id: 'unit', label: 'Unit', type: 'select', default: 'pt', info: 'The unit of the value you entered.',
      options: [
        { value: 'pt', label: 'Points' },
        { value: 'pica', label: 'Picas' },
        { value: 'in', label: 'Inches' },
        { value: 'mm', label: 'Millimeters' },
      ],
    },
  ],
  outputs: [
    { id: 'picas', label: 'Picas', primary: true, format: 'number', precision: 4, info: '1 pica = 12 points = 1/6 inch.' },
    { id: 'points', label: 'Points', format: 'number', precision: 4, info: 'Desktop-publishing points: 72 to the inch.' },
    { id: 'inches', label: 'Inches', format: 'number', precision: 4, info: 'Points divided by 72.' },
    { id: 'mm', label: 'Millimeters', format: 'number', precision: 4, info: 'Inches x 25.4.' },
  ],
  compute: (v) => {
    const x = num(v.value);
    const f = PT_PER[String(v.unit ?? 'pt')];
    if (x === null || f === undefined) return { picas: null };
    if (x < 0) return { picas: null, error: 'Enter a length of 0 or more.' };
    const pts = x * f;
    const picas = pts / 12;
    const inches = pts / 72;
    const mm = inches * 25.4;
    return {
      picas,
      points: pts,
      inches,
      mm,
      chart: {
        type: 'bar' as const,
        title: 'The same length in points and millimeters',
        categories: ['Points', 'Millimeters'],
        series: [{ name: 'Length', values: [pts, mm] }],
        format: { format: 'number' as const, precision: 2 },
        highlight: 0,
      },
      tone: 'ok',
      badge: `${+picas.toFixed(4)} picas`,
      steps: [
        `In points: ${+pts.toFixed(4)} pt.`,
        `Picas = points / 12 = ${+picas.toFixed(4)}.`,
        `Inches = points / 72 = ${+inches.toFixed(4)}; millimeters = inches x 25.4 = ${+mm.toFixed(4)}.`,
      ],
      note: 'This uses the desktop-publishing point (1/72 inch) used by PostScript, PDF, CSS and most layout software. Traditional printers\' points differ slightly.',
    };
  },
  content: {
    formula: ['1 point = 1/72 inch', '1 pica = 12 points = 1/6 inch', '1 inch = 25.4 mm'],
    body: [
      'Points and picas are the units of print layout. Type size is set in points, and column widths and margins are often set in picas. In desktop publishing a point is exactly 1/72 inch and a pica is 12 points, which makes six picas to the inch.',
      'To change points to picas divide by 12; to change picas to points multiply by 12. To reach millimeters, go through inches: points / 72 x 25.4.',
      'CSS uses the same definition, so 72 pt is 1 inch, or 96 px at the CSS reference pixel. Older metal-type points are slightly different in size, so check the standard if you are matching historic work.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          '36 points = 3 picas = 0.5 inch = 12.7 mm.',
          '100 points = 8.3333 picas = 1.3889 inches = 35.2778 mm.',
        ],
      },
    ],
    faq: [
      { q: 'How many points are in a pica?', a: '12 points make 1 pica, so there are 6 picas in an inch.' },
      { q: 'How do you convert points to picas?', a: 'Divide by 12. 36 points is 3 picas, and 100 points is 8.3333 picas.' },
      { q: 'How many mm is 36 points?', a: '12.7 mm, because 36 points is half an inch and an inch is 25.4 mm.' },
      { q: 'Is a point the same in print and CSS?', a: 'In desktop publishing and CSS a point is 1/72 inch. Traditional printers\' points were slightly different.' },
    ],
    sources: [
      { label: 'Adobe PostScript Language Reference (the 1/72 inch point); CSS Values and Units Module Level 4 (absolute length units).' },
    ],
  },
  related: ['length-converter', 'angle-converter', 'area-converter'],
  examples: [
    // 36 pt / 12 = 3 pica; 36/72 = 0.5 in; 0.5 x 25.4 = 12.7 mm
    { values: { value: 36, unit: 'pt' }, expect: { picas: 3, points: 36, inches: 0.5, mm: 12.7 }, tolerance: 1e-9 },
    // 100/12 = 8.33333; 100/72 = 1.38889 in
    { values: { value: 100, unit: 'pt' }, expect: { picas: 8.3333, inches: 1.3889 }, tolerance: 1e-3 },
    // 1 in = 72 pt = 6 pica = 25.4 mm
    { values: { value: 1, unit: 'in' }, expect: { picas: 6, points: 72, mm: 25.4 }, tolerance: 1e-9 },
  ],
});
