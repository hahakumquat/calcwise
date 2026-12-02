const { frames, slide, cover, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const blanket = { path: '/everyday/electric-blanket-cost/', set: { watts: 100, hours: 3, nights: 90, rate: 0.17, heaterW: 1500, heaterH: 4 } };
const lights40 = { path: '/everyday/holiday-lights/', set: { strings: 10, watts: 40, hours: 6, days: 45, rate: 0.165, amps: '15', other: 0 } };
const lights7 = { path: '/everyday/holiday-lights/', set: { strings: 10, watts: 7, hours: 6, days: 45, rate: 0.165, amps: '15', other: 0 } };
const thermo = { path: '/everyday/thermostat-setback/', set: { bill: 1200, unit: 'f', setback: 8, hours: 8 } };
const tips = { path: '/everyday/holiday-tipping-budget/', set: { cleanN: 1, cleanA: 100, careN: 1, careA: 50, teachN: 3, teachA: 25, styleN: 1, styleA: 60, otherN: 0, otherA: 0, weeks: 6, income: 3000 } };

await frames(dir, [
  { caption: 'my space heater costs *$91.80* a winter. my blanket costs *$4.59*. i am a cozy goblin' },
  { ...blanket, focus: 'form', caption: 'the *setup*', sub: '100 w blanket, 3 h a night, 90 nights, heater at 1,500 w for 4 h' },
  { ...blanket, focus: 'stage', caption: 'the blanket is *5 cents* a night', sub: '$4.59 for the whole winter. my wallet said ok' },
  { ...blanket, focus: 'chart', caption: 'the heater said *hold my beer*', sub: '$91.80 for the same 90 nights' },
  { ...blanket, focus: 'dl.rows', caption: 'that gap is *$87.21*', sub: 'a blanket warms you, a heater warms the room, so not apples to apples T_T' },
  { caption: "plug in *your* watts", sub: 'cappycalc.com/everyday/electric-blanket-cost' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'winter is expensive, here is *the cozy math* T_T', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...blanket, focus: 'dl.rows', caption: 'blanket: *$4.59* a winter', sub: 'the 1,500 w heater for 4 h a night is $91.80 (blanket warms you, heater warms the room)' });
await slide(out('carousel-3.png'), { ...lights40, caption: '10 strings at 40 w = *$17.82* of lights', sub: '108 kwh over 45 days, my tree is a tiny power plant' });
await slide(out('carousel-4.png'), { ...lights7, caption: 'same 10 strings at 7 w = *$3.12*', sub: '18.9 kwh, check the label on yours' });
await slide(out('carousel-5.png'), { ...thermo, caption: '8 degrees down for 8 hours = *$96* a year', sub: 'on a $1,200 heating bill. a rule of thumb, not a promise' });
await slide(out('carousel-6.png'), { ...tips, caption: 'my thank-you list is *$285*', sub: '6 people, set aside $47.50 a week for 6 weeks' });
await slide(out('x-1.png'), { ...lights7, caption: 'christmas lights: *$3.12* at 7 w a string', sub: 'the same 10 strings at 40 w are $17.82 for the season', size: [1600, 900] });
await done();
