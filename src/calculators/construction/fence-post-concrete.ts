import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'fence-post-concrete',
  title: 'Fence Post Concrete Calculator',
  category: 'construction',
  description: 'How many bags of concrete for fence posts? Enter hole diameter and depth, post size, number of posts, bag yield and waste to get bags per post and bags to buy.',
  keywords: ['fence post concrete calculator', 'how many bags of concrete per fence post', 'post hole concrete', 'concrete for posts', 'bags of concrete for 4x4 post'],
  updated: '2026-12-01',
  inputs: [
    { id: 'diam', label: 'Hole diameter', type: 'number', suffix: 'in', default: 10, min: 0.1, step: 0.5, info: 'Width of each round post hole.' },
    { id: 'depth', label: 'Hole depth', type: 'number', suffix: 'in', default: 30, min: 0.1, step: 1, info: 'Depth of the concrete, from the bottom of the hole.' },
    { id: 'post', label: 'Post side (square)', type: 'number', suffix: 'in', default: 4, min: 0, step: 0.5, info: 'Actual width of a square post. A 4x4 measures about 3.5 in; 4 is a safe rounding.' },
    { id: 'posts', label: 'Number of posts', type: 'number', default: 12, min: 1, step: 1, info: 'Posts to set in concrete.' },
    { id: 'yield', label: 'Bag yield', type: 'number', suffix: 'cu ft', default: 0.6, min: 0.01, step: 0.05, info: 'Printed on the bag. An 80 lb bag is about 0.6 cu ft.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 10, min: 0, step: 1, info: 'Spillage and uneven holes.' },
  ],
  outputs: [
    { id: 'bags', label: 'Bags to buy', format: 'integer', primary: true, info: 'Total bags with waste, rounded up.' },
    { id: 'perPost', label: 'Bags per post', format: 'number', precision: 2, info: 'Concrete per post ÷ bag yield.' },
    { id: 'cuFtPost', label: 'Concrete per post', format: 'number', precision: 2, suffix: 'cu ft', info: '(π × (diameter ÷ 2)² − post side²) × depth ÷ 1,728.' },
    { id: 'total', label: 'Concrete in total', format: 'number', precision: 1, suffix: 'cu ft', info: 'Concrete per post × posts.' },
  ],
  compute: (v) => {
    const d = num(v.diam), dp = num(v.depth), p = num(v.post), n = num(v.posts), y = num(v.yield), w = num(v.waste);
    if ([d, dp, p, n, y, w].some((x) => x === null)) return { bags: null };
    if (d! <= 0 || dp! <= 0 || p! < 0 || n! < 1 || y! <= 0 || w! < 0) return { bags: null, error: 'Enter a hole size, depth, post count and bag yield above 0.' };
    if (p! * p! >= Math.PI * (d! / 2) ** 2) return { bags: null, error: 'The post must be smaller than the hole.' };
    const cuIn = (Math.PI * (d! / 2) ** 2 - p! * p!) * dp!;
    const cuFtPost = cuIn / 1728;
    const perPost = cuFtPost / y!;
    const total = cuFtPost * n!;
    const exact = (total / y!) * (1 + w! / 100);
    const bags = Math.ceil(exact - 1e-9);
    return {
      bags, perPost, cuFtPost, total,
      tone: 'good',
      badge: `${fmt(bags)} bags`,
      note: `Each post takes about ${fmt(+perPost.toFixed(2))} bags. For ${fmt(n!)} posts with ${fmt(w!)}% waste that is ${fmt(+exact.toFixed(2))} bags, rounded up to ${fmt(bags)}. Check the yield printed on your bag.`,
      chart: {
        type: 'bar' as const,
        title: 'Bags needed',
        categories: ['Before waste', 'With waste'],
        series: [{ name: 'Bags', values: [total / y!, exact] }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Hole: π × (${fmt(d! / 2)})² × ${fmt(dp!)} = ${fmt(+(Math.PI * (d! / 2) ** 2 * dp!).toFixed(1))} cu in`,
        `Minus post: ${fmt(p!)}² × ${fmt(dp!)} = ${fmt(+(p! * p! * dp!).toFixed(1))} cu in, leaving ${fmt(+cuIn.toFixed(1))} cu in = ${fmt(+cuFtPost.toFixed(3))} cu ft`,
        `Bags: ${fmt(+cuFtPost.toFixed(3))} × ${fmt(n!)} ÷ ${fmt(y!)} × ${fmt(1 + w! / 100)} = ${fmt(+exact.toFixed(2))}, rounded up = ${fmt(bags)}`,
      ],
    };
  },
  content: {
    formula: [
      'Concrete per post (cu ft) = (π × (diameter ÷ 2)² − post side²) × depth ÷ 1,728',
      'Bags = concrete per post × posts ÷ bag yield × (1 + waste ÷ 100), rounded up',
    ],
    body: [
      'Each post hole is a cylinder, and the post itself takes up part of it. The concrete you need is the hole volume minus the square post volume, converted from cubic inches to cubic feet (1,728 cu in per cu ft).',
      'Divide by the yield printed on your bag, add a waste allowance and round up. Enter the post width as it really measures, since a nominal 4x4 is smaller than 4 in. Gravel bases and hole depth requirements vary, so follow your local guidance and the bag directions.',
      'Everything runs in your browser and nothing is stored. See also the concrete and fence calculators.',
    ],
    faq: [
      { q: 'How many bags per post for a 10 in by 30 in hole with a 4 in post?', a: 'The hole is π × 5² × 30 = 2,356.2 cu in and the post is 4 × 4 × 30 = 480 cu in, leaving 1,876.2 cu in = 1.086 cu ft. At 0.6 cu ft a bag that is 1.81 bags a post.' },
      { q: 'How many bags for 12 posts?', a: '12 × 1.086 = 13.03 cu ft, which is 21.72 bags. With 10% waste it is 23.89, so buy 24 bags.' },
      { q: 'What if my bag has a different yield?', a: 'Enter the cubic feet printed on it. A smaller bag yields less, so you need more of them.' },
      { q: 'How much concrete does one 8 in by 24 in hole with a 4 in post need?', a: 'The hole is π × 4² × 24 = 1,206.4 cu in and the post is 4 × 4 × 24 = 384 cu in, leaving 822.4 cu in = 0.476 cu ft. That is 0.79 of a 0.6 cu ft bag, so one bag covers it.' },
      { q: 'How many bags for eight 6x6 posts in 12 in holes 36 in deep?', a: 'A 6x6 measures 5.5 in. The hole is π × 6² × 36 = 4,071.5 cu in and the post is 5.5² × 36 = 1,089 cu in, leaving 2,982.5 cu in = 1.726 cu ft a post. Eight posts is 13.81 cu ft, or 23.01 bags; with 10% waste it is 25.31, so buy 26.' },
      { q: 'How many 50 lb bags for 10 posts in 10 in by 30 in holes?', a: 'A 50 lb bag yields about 0.45 cu ft. Each post takes 1.086 cu ft, so 10 posts need 10.86 cu ft, or 24.13 bags. With 10% waste that is 26.54, so buy 27.' },
      { q: 'Does this include gravel at the bottom?', a: 'No. Enter only the depth you will fill with concrete.' },
    ],
    sources: [],
  },
  related: ['concrete', 'fence-calculator', 'deck-boards'],
  examples: [
    // hole pi*25*30 = 2356.194; post 480; net 1876.194 cu in = 1.085761 cu ft; perPost 1.809601; total 13.029128; bags 13.029128/0.6*1.1 = 23.8867 -> 24
    { values: { diam: 10, depth: 30, post: 4, posts: 12, yield: 0.6, waste: 10 }, expect: { bags: 24, perPost: 1.8096011672379868, cuFtPost: 1.085760700342792, total: 13.029128404113504 }, tolerance: 1e-6 },
    // hole pi*36*36 = 4071.504; post 576; net 3495.504 cu in = 2.022861 cu ft; perPost 3.371435; total 12.137167; bags 12.137167/0.6 = 20.2286 -> 21
    { values: { diam: 12, depth: 36, post: 4, posts: 6, yield: 0.6, waste: 0 }, expect: { bags: 21, perPost: 3.3714352614316856, cuFtPost: 2.0228611568590114, total: 12.137166941154069 }, tolerance: 1e-6 },
    // hole pi*16*24 = 1206.37; post 384; net 822.37 cu in = 0.47591 cu ft; one post -> 0.793 bag -> 1
    { values: { diam: 8, depth: 24, post: 4, posts: 1, yield: 0.6, waste: 0 }, expect: { bags: 1, cuFtPost: 0.4759094785755096 }, tolerance: 1e-6 },
    // 12 in hole 36 deep, 5.5 in post: net 2982.5 cu in = 1.72599 cu ft; 8 posts 13.8079; /0.6*1.1 = 25.314 -> 26
    { values: { diam: 12, depth: 36, post: 5.5, posts: 8, yield: 0.6, waste: 10 }, expect: { bags: 26, cuFtPost: 1.7259861568590114, total: 13.80788925487209 }, tolerance: 1e-6 },
    // 10 posts 10x30, yield 0.45: 10.8576/0.45*1.1 = 26.54 -> 27
    { values: { diam: 10, depth: 30, post: 4, posts: 10, yield: 0.45, waste: 10 }, expect: { bags: 27 }, tolerance: 1e-6 },
  ],
});
