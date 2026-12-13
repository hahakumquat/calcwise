import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const ASPECTS: Record<string, [number, number]> = { '16:9': [16, 9], '4:3': [4, 3], '21:9': [21, 9] };

export default defineCalculator({
  slug: 'projector-screen-size',
  title: 'Projector Screen Size Calculator',
  category: 'everyday',
  description: 'Find the picture width, height and diagonal a projector throws from a given distance, using its throw ratio and your aspect ratio (16:9, 4:3 or 21:9).',
  keywords: ['projector screen size calculator', 'projector throw distance calculator', 'throw ratio calculator', 'what size screen for projector', 'projector image size', 'projector distance'],
  updated: '2026-12-13',
  inputs: [
    { id: 'distance', label: 'Throw distance', type: 'number', suffix: 'ft', default: 12, min: 0, step: 0.5, help: 'From the projector lens to the screen, in feet.', info: 'The distance from the front of the projector lens to the screen surface, in feet.' },
    { id: 'ratio', label: 'Throw ratio', type: 'number', default: 1.5, min: 0, step: 0.05, help: 'Distance divided by image width. It is on the projector spec sheet.', info: 'The throw ratio is throw distance divided by image width. A lower number means a bigger picture from the same distance. Zoom lenses list a range such as 1.4 to 2.2, so run the calculator once for each end.' },
    { id: 'aspect', label: 'Aspect ratio', type: 'select', segmented: true, default: '16:9', options: [{ value: '16:9', label: '16:9' }, { value: '4:3', label: '4:3' }, { value: '21:9', label: '21:9' }], info: '16:9 suits most video, 4:3 older content and some business projectors, 21:9 ultrawide film.' },
  ],
  outputs: [
    { id: 'diagonal', label: 'Diagonal', format: 'number', precision: 2, suffix: 'in', primary: true, info: 'The corner to corner size of the picture, the way screens are usually sold.' },
    { id: 'width', label: 'Image width', format: 'number', precision: 2, suffix: 'in', info: 'Throw distance in inches divided by the throw ratio.' },
    { id: 'height', label: 'Image height', format: 'number', precision: 2, suffix: 'in', info: 'Width multiplied by the aspect ratio height over width.' },
    { id: 'size', label: 'Width by height', format: 'text', info: 'The picture size in feet and inches.' },
  ],
  compute: (v) => {
    const d = num(v.distance), r = num(v.ratio);
    if (d === null || r === null) return { diagonal: null };
    if (d <= 0 || r <= 0) return { diagonal: null, error: 'Throw distance and throw ratio must both be above 0.' };
    const [aw, ah] = ASPECTS[String(v.aspect)] ?? ASPECTS['16:9'];
    const width = (d * 12) / r;
    const height = (width * ah) / aw;
    const diagonal = Math.hypot(width, height);
    const ft = (x: number) => `${fmt(x / 12)} ft`;
    return {
      diagonal,
      width,
      height,
      size: `${fmt(width)} x ${fmt(height)} in (${ft(width)} x ${ft(height)})`,
      tone: 'ok',
      badge: `${fmt(diagonal)} in diagonal`,
      chart: {
        type: 'bar' as const,
        title: 'Diagonal at nearby throw distances (inches)',
        categories: [-2, -1, 0, 1, 2].map((k) => `${fmt(Math.max(d + k, 0))} ft`),
        series: [{ name: 'Diagonal', values: [-2, -1, 0, 1, 2].map((k) => Math.hypot((Math.max(d + k, 0) * 12) / r, (((Math.max(d + k, 0) * 12) / r) * ah) / aw)) }],
        format: { format: 'number', precision: 1 },
        highlight: 2,
      },
      steps: [
        `Width = ${fmt(d)} ft x 12 / ${fmt(r)} = ${fmt(width)} in.`,
        `Height = ${fmt(width)} x ${ah} / ${aw} = ${fmt(height)} in.`,
        `Diagonal = sqrt(${fmt(width)}^2 + ${fmt(height)}^2) = ${fmt(diagonal)} in.`,
      ],
      note: 'Use the throw ratio from your projector spec sheet. If the lens zooms, the picture can be anywhere between the two ends of its range, so run it for both.',
    };
  },
  content: {
    formula: [
      'Image width = throw distance / throw ratio',
      'Image height = width x aspect height / aspect width',
      'Diagonal = sqrt(width^2 + height^2)',
    ],
    body: [
      'A projector\'s throw ratio is the distance from the lens to the screen divided by the width of the picture. A ratio of 1.5 means the picture is one foot wide for every 1.5 feet of distance.',
      'Enter the distance in feet, the throw ratio and the aspect ratio. The calculator turns the distance into inches, divides by the throw ratio for the width, then works out the height and the diagonal.',
      'Projectors with a zoom lens list a range of throw ratios, such as 1.4 to 2.2. Run the calculator once with each number to see the smallest and largest picture you can get from that spot.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'At 12 ft with a throw ratio of 1.5 and a 16:9 picture, the width is 12 x 12 / 1.5 = 96 in and the height is 96 x 9 / 16 = 54 in. The diagonal is sqrt(96^2 + 54^2) = 110.15 in.',
          'At 10 ft with a ratio of 1.2, the width is 100 in, the height 56.25 in and the diagonal 114.73 in.',
        ],
      },
    ],
    faq: [
      { q: 'Where do I find the throw ratio?', a: 'On the projector\'s spec sheet or in its manual. It is often written as 1.5:1, which means a ratio of 1.5.' },
      { q: 'How big is the picture from 12 feet?', a: 'With a throw ratio of 1.5 and a 16:9 picture, 96 in wide, 54 in tall and 110.15 in on the diagonal.' },
      { q: 'What if my projector has a zoom lens?', a: 'Its throw ratio is a range. Enter each end in turn: the low number gives the biggest picture, the high number the smallest.' },
      { q: 'Does the aspect ratio change the width?', a: 'No. The width comes only from distance and throw ratio. The aspect ratio sets the height, so 4:3 gives a taller, smaller-diagonal picture than 16:9 at the same width.' },
    ],
    sources: [],
  },
  related: ['tv-viewing-distance', 'tablecloth-size'],
  examples: [
    // 12 x 12 / 1.5 = 96; 96 x 9 / 16 = 54; sqrt(96^2 + 54^2) = 110.1454
    { values: { distance: 12, ratio: 1.5, aspect: '16:9' }, expect: { width: 96, height: 54, diagonal: 110.15 }, tolerance: 0.01 },
    // 10 x 12 / 1.2 = 100; 100 x 9 / 16 = 56.25; sqrt(100^2 + 56.25^2) = 114.7347
    { values: { distance: 10, ratio: 1.2, aspect: '16:9' }, expect: { width: 100, height: 56.25, diagonal: 114.73 }, tolerance: 0.01 },
    // 4:3, 12 ft, 1.5: 96 x 3 / 4 = 72; sqrt(96^2 + 72^2) = 120
    { values: { distance: 12, ratio: 1.5, aspect: '4:3' }, expect: { width: 96, height: 72, diagonal: 120 }, tolerance: 0.01 },
    { values: { distance: 12, ratio: 0, aspect: '16:9' }, expect: { error: 'Throw distance and throw ratio must both be above 0.' } },
  ],
});
