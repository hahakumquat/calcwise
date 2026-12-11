import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'image-file-size-estimate',
  title: 'Image File Size Estimate Calculator',
  metaDescription: 'Estimate image file size from width, height, bytes per pixel and compression ratio. See raw and compressed size in MB and MiB, plus megapixels.',
  category: 'developer',
  description: 'Estimate how big an image file is from its pixel dimensions, bytes per pixel and compression ratio, in MB and MiB.',
  keywords: ['image file size calculator', 'how big is a 12 megapixel image', 'image size in mb', 'uncompressed image size', 'bitmap file size'],
  updated: '2026-12-11',
  inputs: [
    { id: 'w', label: 'Width', type: 'number', suffix: 'px', default: 4000, min: 1, step: 1, info: 'Image width in pixels.' },
    { id: 'h', label: 'Height', type: 'number', suffix: 'px', default: 3000, min: 1, step: 1, info: 'Image height in pixels.' },
    { id: 'bpp', label: 'Bytes per pixel', type: 'number', default: 3, min: 0.01, step: 0.5, info: '3 for 8-bit RGB, 4 for RGBA, 1 for 8-bit greyscale, 6 for 16-bit RGB.' },
    { id: 'ratio', label: 'Compression ratio', type: 'number', suffix: ': 1', default: 10, min: 1, step: 1, info: 'Raw size divided by file size. Use 1 for uncompressed. Typical JPEG photos are around 8 to 15.' },
  ],
  outputs: [
    { id: 'compMiB', label: 'Compressed size', format: 'number', precision: 2, suffix: 'MiB', primary: true, info: 'Raw bytes ÷ ratio ÷ 1,048,576.' },
    { id: 'compMB', label: 'Compressed size (decimal)', format: 'number', precision: 2, suffix: 'MB', info: 'Raw bytes ÷ ratio ÷ 1,000,000, as most file managers and web hosts show it.' },
    { id: 'rawMiB', label: 'Raw size', format: 'number', precision: 2, suffix: 'MiB', info: 'Width × height × bytes per pixel ÷ 1,048,576.' },
    { id: 'mp', label: 'Megapixels', format: 'number', precision: 1, suffix: 'MP', info: 'Width × height ÷ 1,000,000.' },
  ],
  compute: (v) => {
    const w = num(v.w), h = num(v.h), b = num(v.bpp), r = num(v.ratio);
    if ([w, h, b, r].some((x) => x === null)) return { compMiB: null };
    if (w! < 1 || h! < 1 || b! <= 0 || r! < 1) return { compMiB: null, error: 'Enter a width and height of at least 1 pixel, bytes per pixel above 0 and a compression ratio of 1 or more.' };
    const raw = w! * h! * b!;
    const comp = raw / r!;
    const MIB = 1048576;
    return {
      compMiB: comp / MIB,
      compMB: comp / 1e6,
      rawMiB: raw / MIB,
      mp: (w! * h!) / 1e6,
      tone: 'good',
      badge: `${fmt(+(comp / 1e6).toFixed(2))} MB at ${fmt(r!)}:1`,
      chart: {
        type: 'bar' as const,
        title: 'Raw against compressed (MiB)',
        categories: ['Raw', 'Compressed'],
        series: [{ name: 'MiB', values: [raw / MIB, comp / MIB] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Raw = ${fmt(w!)} × ${fmt(h!)} × ${fmt(b!)} = ${fmt(raw)} bytes = ${fmt(+(raw / MIB).toFixed(2))} MiB`,
        `Compressed = ${fmt(raw)} ÷ ${fmt(r!)} = ${fmt(Math.round(comp))} bytes`,
        `= ${fmt(+(comp / 1e6).toFixed(3))} MB = ${fmt(+(comp / MIB).toFixed(3))} MiB`,
      ],
      note: 'Real file sizes depend on the format and on how detailed the picture is. Treat the compressed figure as a ballpark, and use a ratio of 1 for an uncompressed bitmap.',
    };
  },
  content: {
    formula: [
      'Raw bytes = width × height × bytes per pixel',
      'Compressed bytes = raw bytes ÷ compression ratio',
      'MiB = bytes ÷ 1,048,576, and MB = bytes ÷ 1,000,000',
    ],
    body: [
      'An uncompressed image stores a fixed number of bytes for every pixel, so its size is just width times height times bytes per pixel. An 8-bit RGB pixel uses 3 bytes, one per colour channel, and RGBA adds a fourth for transparency.',
      'Formats such as JPEG and WebP shrink that raw size by a compression ratio. The ratio varies with the image and quality setting, so enter your own if you know it. The result is shown in MiB (1,048,576 bytes) and in decimal MB (1,000,000 bytes), because tools disagree about which one they mean.',
      'Everything runs in your browser and nothing is uploaded. See also the screen PPI and video bitrate calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How big is a 12 megapixel image?', a: 'A 4000 × 3000 image is 12 megapixels. At 3 bytes per pixel the raw size is 36,000,000 bytes, which is 34.33 MiB. At 10:1 compression it is 3,600,000 bytes, or 3.6 MB (3.43 MiB).' },
      { q: 'What is the difference between MB and MiB?', a: 'A MB is 1,000,000 bytes and a MiB is 1,048,576 bytes. The calculator shows both so you can match whichever your tool uses.' },
      { q: 'How big is a Full HD screenshot?', a: 'At 1920 × 1080 with 4 bytes per pixel and no compression it is 8,294,400 bytes, or 7.91 MiB. At 20:1 it is about 0.41 MB.' },
      { q: 'What compression ratio should I use?', a: 'It depends on the format and picture. Photos saved as JPEG often land between 8:1 and 15:1. Use 1 for an uncompressed bitmap.' },
    ],
    sources: [
      { label: 'Image compression (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Image_compression' },
      { label: 'Binary prefix: MB and MiB (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Binary_prefix' },
    ],
  },
  related: ['screen-ppi', 'video-bitrate-size', 'aspect-ratio'],
  examples: [
    // raw 4000*3000*3 = 36,000,000 B = 34.3323 MiB; /10 = 3,600,000 B = 3.43323 MiB = 3.6 MB; 12 MP
    { values: { w: 4000, h: 3000, bpp: 3, ratio: 10 }, expect: { compMiB: 3.4332275, compMB: 3.6, rawMiB: 34.332275, mp: 12 }, tolerance: 1e-5 },
    // 1920*1080*4 = 8,294,400 B = 7.910156 MiB; /20 = 414,720 B = 0.395508 MiB = 0.41472 MB; 2.0736 MP
    { values: { w: 1920, h: 1080, bpp: 4, ratio: 20 }, expect: { compMiB: 0.3955078, compMB: 0.41472, rawMiB: 7.9101563, mp: 2.0736 }, tolerance: 1e-5 },
  ],
});
