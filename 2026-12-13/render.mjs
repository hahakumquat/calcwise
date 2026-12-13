const { frames, slide, cover, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const gr = (set) => ({ path: '/everyday/gift-return-deadline/', set: { start: '2026-12-01', window: 30, extra: 0, today: '2026-12-13', ...set } });
const ho = (set) => ({ path: '/everyday/holiday-hosting-cost-per-guest/', set: { guests: 12, food: 18, drinks: 9, fixed: 65, ...set } });
const hsa = (set) => ({ path: '/finance/hsa-fsa-savings/', set: { year: '2026', coverage: 'self', age55: 'off', hsa: 4400, payroll: 'on', fsa: 0, salary: 85000, status: 'single', stateRate: 5, ...set } });

await frames(dir, [
  { caption: "'i'll return it after the holidays' the store: *dec 31*" },
  { ...gr(), focus: 'form', caption: 'example: bought it *dec 1*', sub: 'store gives 30 days' },
  { ...gr(), focus: 'stage', caption: 'last day to return: *thu, dec 31*', sub: "18 days left. 'after the holidays' is not a plan" },
  { ...gr({ start: '2026-11-27', extra: 31 }), focus: 'stage', caption: 'with a holiday extension: *jan 27*', sub: "45 days left. read your store's own policy" },
  { ...ho(), focus: 'stage', caption: 'hosting 12 people: *$389*', sub: '$32.42 a head, before the second dessert' },
  { caption: 'plug in *your* dates', sub: 'cappycalc.com/everyday/gift-return-deadline' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'three december numbers i was *ignoring* T_T', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...hsa(), focus: 'stage', caption: 'a $4,400 hsa saves about *$1,524.60* in tax', sub: 'example: $85k single, 5% state, via payroll. about $0.65 real cost per $1' });
await slide(out('carousel-3.png'), { ...hsa({ payroll: 'off' }), focus: 'stage', caption: "deposit it yourself and it's *$1,188*", sub: 'same example, no payroll: you lose the $336.60 social security and medicare part' });
await slide(out('carousel-4.png'), { ...ho(), focus: 'stage', caption: 'hosting 12: *$389* total', sub: '$324 food and drinks plus $65 extras = $32.42 a head' });
await slide(out('carousel-5.png'), { ...ho({ guests: 8 }), focus: 'stage', caption: 'hosting 8: *$35.13* a head', sub: "fewer guests, a higher cost per person. the $65 of extras doesn't shrink" });
await slide(out('carousel-6.png'), { ...gr(), focus: 'stage', caption: 'bought dec 1, 30 day window: *dec 31*', sub: "18 days left from dec 13. your store's policy decides the real date" });
await slide(out('x-1.png'), { ...hsa(), focus: 'stage', caption: '$4,400 hsa, $85k, single, 5% state: *$1,524.60* saved', sub: 'example 2026 estimate, needs a high-deductible plan. not tax advice', size: [1600, 900] });
await done();
