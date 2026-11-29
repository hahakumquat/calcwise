const { frames, slide, cover, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const deal90 = { path: '/finance/black-friday-deal-check/', set: { sale: 90, was: 120, typical: 80 } };
const deal140 = { path: '/finance/black-friday-deal-check/', set: { sale: 140, was: 200, typical: 160 } };

await frames(dir, [
  { caption: "cyber monday: '25% off!' the real discount said *-12.5%* T_T" },
  { ...deal90, focus: 'form', caption: 'the *setup*', sub: 'sale $90, crossed-out $120, i saw it at $80 (example numbers)' },
  { ...deal90, focus: 'stage', caption: 'advertised 25% off. real: *-12.5%*', sub: 'the sale is a price hike in a trench coat' },
  { ...deal90, focus: 'chart', caption: 'advertised saving $30. real saving *-$10*', sub: 'the was-price did all the work' },
  { caption: 'check your own *deal*', sub: 'cappycalc.com/finance/black-friday-deal-check' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'cyber monday math before the cart *T_T*', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...deal140, focus: 'stage', caption: "'30% off' is really *12.5%* off", sub: 'vs the price i saw earlier' });
await slide(out('carousel-3.png'), { path: '/finance/purchase-opportunity-cost/', set: { price: 1200, years: 30, rate: 7, inflation: 3 }, focus: 'stage', caption: '$1,200 could be *$9,135* in 30 yrs', sub: "a what-if at 7%. in today's money about $3,763" });
await slide(out('carousel-4.png'), { path: '/finance/subscription-cost/', set: { p1: 10, f1: 'monthly', p2: 15, f2: 'monthly', p3: 5, f3: 'monthly', p4: 120, f4: 'yearly', rate: 7 }, focus: 'stage', caption: 'my little subscriptions: *$480* a year', sub: '$40 a month, $9.23 a week' });
await slide(out('carousel-5.png'), { path: '/finance/price-hike-impact/', set: { oldPrice: 15.49, newPrice: 17.99, perYear: 12, years: 3 }, focus: 'stage', caption: '$15.49 to $17.99 is *+16.1%*', sub: '$30 a year, $90 over 3 years' });

await slide(out('x-1.png'), { ...deal140, focus: 'stage', caption: "'30% off' is really *12.5%* off", sub: 'real saving $20, not $60', size: [1600, 900] });
await done();
