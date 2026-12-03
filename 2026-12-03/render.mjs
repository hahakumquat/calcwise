const { frames, slide, cover, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const cord = { path: '/finance/cord-cutting-savings/', set: { cable: 95, box: 15, fees: 12, s1: 15.49, s2: 10.99, s3: 7.99, antenna: 40 } };
const tea = { path: '/food/tea-cost-per-cup/', set: { boxPrice: 4.8, bagsPerBox: 40, bagsPerCup: 1, extras: 0.05, cupsPerDay: 2, shopPrice: 3.5 } };
const smoothie = { path: '/food/smoothie-vs-cafe-savings/', set: { fruit: 1.2, base: 0.6, extras: 0.45, cafePrice: 7.5, perWeek: 3 } };
const salt = { path: '/everyday/driveway-salt-needed/', set: { length: 40, width: 12, rate: 4, apps: 8, price: 9 } };
const r55 = { path: '/finance/rule-of-55/', set: { age: 55, balance: 600000, spending: 40000, ret: 5 } };

await frames(dir, [
  { caption: 'my cable bill was *$122* a month. i was paying for a box to sit there' },
  { ...cord, focus: 'form', caption: 'the *receipt*', sub: 'plan $95 + box $15 + fees $12. then 3 streaming apps' },
  { ...cord, focus: 'stage', caption: 'cable *$122.00* vs streaming *$34.47*', sub: 'a month. i did the math and then i sat down' },
  { ...cord, focus: 'chart', caption: 'that is *$87.53* a month', sub: 'the bars are not even close T_T' },
  { ...cord, focus: 'dl.rows', caption: '*$1,050.36* a year. the $40 antenna pays back in 0.46 months', sub: 'example prices, type your own' },
  { caption: 'plug in *your* bill', sub: 'cappycalc.com/finance/cord-cutting-savings' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'the small boring bills are *not that small* T_T', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...tea, focus: 'dl.rows', caption: 'a cup of tea at home is *$0.17*', sub: '$124.10 a year at 2 a day. bought out at $3.50 a cup that is $2,555.00 (upper bound, you would not buy every cup)' });
await slide(out('carousel-3.png'), { ...smoothie, focus: 'dl.rows', caption: 'homemade smoothie *$2.25*, cafe *$7.50*', sub: '3 a week for a year is $819.00 of difference. the blender is not included' });
await slide(out('carousel-4.png'), { ...salt, focus: 'dl.rows', caption: 'my whole driveway needs *1 bag* of salt', sub: '40 x 12 ft, 8 times a winter, 15.36 lb, $9.00. check the rate on your bag' });
await slide(out('carousel-5.png'), { ...r55, focus: 'dl.rows', caption: 'the 10% penalty on $180,000 is *$18,000*', sub: 'the rule of 55 can let you skip it if you leave your employer in the year you turn 55. still taxed as income, check your plan' });
await slide(out('x-1.png'), { ...tea, focus: 'dl.rows', caption: 'a cup of tea at home: *$0.17*', sub: 'two a day is $124.10 a year. bought out at $3.50 that is $2,555.00', size: [1600, 900] });
await done();
