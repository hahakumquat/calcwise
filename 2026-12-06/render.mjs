const { frames, slide, cover, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const base = { income: 100000, portfolio: '', returnRate: 7, inflation: 3, swr: 4 };
const yfi = (rate) => ({ path: '/fire/years-to-fi/', set: { ...base, rate } });
const fn = { path: '/fire/fire-number/', set: { spending: 60000, swr: 4 } };
const coast = { path: '/fire/coast-fire/', set: { age: 30, retireAge: 60, portfolio: 150000, spending: 40000, monthly: 1500, returnRate: 7.12, inflation: 3, swr: 4 } };

await frames(dir, [
  { caption: 'saving *10%* of my income? ok so i retire in *59 years*' },
  { ...yfi(10), focus: 'form', caption: 'the *setup*', sub: '$100k take-home, save 10%, everything else is a vibe' },
  { ...yfi(10), focus: 'stage', caption: '*59 years, 4 months*', sub: 'i would be cooked and also 80+ T_T' },
  { ...yfi(25), focus: 'stage', caption: 'ok 25% saved is *35 years, 6 months*', sub: 'better. still not a personality' },
  { ...yfi(50), focus: 'stage', caption: '50% saved is *17 years, 7 months*', sub: 'same income. the only thing that changed is the rate' },
  { caption: 'plug in *your* rate', sub: 'cappycalc.com/fire/years-to-fi' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'the *fire math* nobody explained T_T', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...fn, focus: 'stage', caption: 'spending $60k a year? the fire number is *$1,500,000*', sub: '25x your yearly spending at a 4% withdrawal rate. $5,000 a month' });
await slide(out('carousel-3.png'), { ...fn, focus: 'dl.rows', caption: 'lean *$1,125,000*, fat *$2,250,000*', sub: '75% and 150% of the same spending. spending is the lever' });
await slide(out('carousel-4.png'), { ...coast, focus: 'stage', caption: 'coast fire number at 30: *$308,319*', sub: 'i have $150,000, so 49% of the way. growth does the rest if the assumptions hold' });
await slide(out('carousel-5.png'), { ...yfi(35), focus: 'stage', caption: 'save 35% of $100k and it is *26 years, 10 months*', sub: '10 points more is 20.3 years. the rate matters more than the salary' });
await slide(out('x-1.png'), { ...yfi(10), focus: 'stage', caption: 'a 10% savings rate is *59 years, 4 months*', sub: 'at 25% it is 35 years 6 months, at 50% it is 17 years 7 months', size: [1600, 900] });
await done();
