// Results podium: three real tiers (2 | 1 | 3), each cookie standing on its own tier.
// Run: node tests/podium.test.mjs [name filter]
import { launch, test, run, assert, eq } from './harness.mjs';

const ok = (cond, msg = 'expected true') => assert(cond, msg);
const noErrors = page => eq(page.errors, [], 'page errors');

// Open the results straight away: a finished ballot on this phone where Amaretti, Rozhodně-ne-linecké
// hvězdičky and Ořechové rožky (the cookies with photos) win all their duels.
// Reload straight onto the results page (a returning phone lands on the book).
const reloadToResults = async page => { await page.evaluate(() => history.replaceState(null, '', '#vysledky')); await page.reload(); };
async function results(page, url) {
  await page.goto(url);
  await page.evaluate(() => {
    const pref = ['amar', 'hvezd', 'orroz'];
    const rank = id => (pref.includes(id) ? pref.indexOf(id) : 9);
    const votes = makeSchedule().map(([a, b]) => [COOKIES[a].id, COOKIES[b].id])
      .map(([x, y]) => (rank(x) <= rank(y) ? [x, y] : [y, x]));
    localStorage.setItem('cd.ballot', JSON.stringify({ client_id: crypto.randomUUID(), name: 'Testík', votes, sent: true }));
  });
  await reloadToResults(page);
  await page.waitForSelector('#s-results.active');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400); // pictures loaded, entrance animation over
}

// Geometry of the podium: per place (1, 2, 3) its cookie, photo box, tier box, medal and name box.
const geometry = page => page.evaluate(() => {
  const r = el => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, h: b.height }; };
  const pods = [...document.querySelectorAll('#podium .pod')];
  const tiers = [...document.querySelectorAll('#podium .tier')];
  return {
    ids: pods.map(p => p.dataset.id),
    pods: pods.map(p => ({ box: r(p), photo: r(p.querySelector('.photo')), name: r(p.querySelector('.name')),
      fit: getComputedStyle(p.querySelector('.photo img, .photo svg')).objectPosition })),
    tiers: tiers.map(t => ({ box: r(t), place: t.dataset.place, num: !!t.querySelector('svg.num'),
      wash: t.querySelector('.wash') && getComputedStyle(t.querySelector('.wash')).fill,
      ink: [...t.querySelectorAll('svg.sketch path, svg.num path')].map(p => getComputedStyle(p).stroke),
      burst: !!t.querySelector('.burst') })),
    old: document.querySelectorAll('#podium .medal, #podium .bow').length,
    floor: document.querySelector('#podium .floor') && r(document.querySelector('#podium .floor')),
    overflow: document.scrollingElement.scrollWidth - innerWidth,
    podWidth: r(document.querySelector('#podium')).r - r(document.querySelector('#podium')).l,
  };
});

for (const [label, viewport] of [['phone', { width: 390, height: 844 }], ['small phone', { width: 320, height: 568 }]]) {
  test(`podium is three tiers 2 | 1 | 3 with each cookie standing on its own (${label})`, async url => {
    const { page } = await launch({ viewport });
    await results(page, url);
    const g = await geometry(page);
    eq(g.ids.length, 3, 'three cookies, in the order 1, 2, 3 (for screen readers)');
    eq(g.tiers.length, 3, 'three tiers');
    const [t1, t2, t3] = g.tiers.map(t => t.box);
    ok(t2.r <= t1.l + 1 && t1.r <= t3.l + 1, `left to right: 2nd, 1st, 3rd tier (${t2.l}, ${t1.l}, ${t3.l})`);
    ok(t1.h > t2.h && t2.h > t3.h, `1st tallest, 3rd lowest (${t1.h}, ${t2.h}, ${t3.h})`);
    ok(Math.abs(t1.b - t2.b) < 1 && Math.abs(t1.b - t3.b) < 1, 'all tiers stand on the same floor');
    eq(g.tiers.map(t => t.place), ['1', '2', '3'], 'each tier carries its place number');
    eq(g.old, 0, 'no medal discs or bow: the number is drawn on the tier');
    g.tiers.forEach((t, i) => {
      ok(t.num, `tier ${i + 1} has a drawn number`);
      ok(t.ink.length > 2 && t.ink.every(c => c === 'rgb(36, 57, 47)'), `tier ${i + 1} drawn in eucalyptus ink (${t.ink})`);
    });
    eq(new Set(g.tiers.map(t => t.wash)).size, 3, 'gold, silver and bronze washes all differ');
    eq(g.tiers.map(t => t.burst), [true, false, false], 'only the winner gets the little ta-da strokes');
    ok(g.floor && g.floor.l <= t2.l && g.floor.r >= t3.r && Math.abs(g.floor.t + g.floor.h / 2 - t1.b) <= 4, 'a drawn floor line under all three tiers');
    g.pods.forEach((p, i) => {
      const t = g.tiers[i].box;
      ok(p.photo.b >= t.t - 1 && p.photo.b <= t.t + 10, `cookie ${i + 1} stands on top of its tier (photo bottom ${p.photo.b}, tier top ${t.t})`);
      ok(p.photo.l >= t.l - 2 && p.photo.r <= t.r + 2, `cookie ${i + 1} stays above its own tier`);
      ok(p.fit.endsWith('100%'), `cookie ${i + 1} picture pushed to the bottom of its box (${p.fit})`);
      ok(p.name.t >= t.b - 1, `name ${i + 1} written under the podium`);
    });
    ok(g.pods[0].photo.h > g.pods[1].photo.h, 'the winner is shown bigger');
    ok(g.overflow <= 0, `no sideways scrolling (${g.overflow}px)`);
    noErrors(page);
  });
}

test('podium stays a compact block on a wide screen', async url => {
  const { page } = await launch({ viewport: { width: 1200, height: 900 } });
  await results(page, url);
  const g = await geometry(page);
  ok(g.podWidth <= 520, `podium width ${g.podWidth}`);
  noErrors(page);
});

test('the whole column is the link, including the tier', async url => {
  const { page } = await launch({ viewport: { width: 390, height: 844 } });
  await results(page, url);
  const [id, second] = await page.evaluate(() => {
    const t = document.querySelectorAll('#podium .tier')[1].getBoundingClientRect();
    return [document.elementFromPoint(t.left + t.width / 2, t.bottom - 6)?.closest('[data-id]')?.dataset.id,
            document.querySelectorAll('#podium .pod')[1].dataset.id];
  });
  eq(id, second, 'tapping the 2nd tier opens the 2nd cookie');
  noErrors(page);
});

test('cookies without a photo keep their coloured star on the podium', async url => {
  const { page } = await launch({ viewport: { width: 390, height: 844 } });
  await results(page, url);
  const fills = await page.evaluate(() => {
    COOKIES.forEach(c => delete c.photo); renderRank(mine, false);
    return [...document.querySelectorAll('#podium .pod .photo svg path')].map(p => getComputedStyle(p).fill);
  });
  eq(fills.length, 3, 'three drawn stars');
  ok(fills.every(f => f !== 'none'), `stars still filled (${fills})`);
  noErrors(page);
});

test('the ta-da strokes sit just above the winning cookie', async url => {
  const { page } = await launch({ viewport: { width: 390, height: 844 } });
  await results(page, url);
  for (const photo of [true, false]) {
    const gap = await page.evaluate(async photo => {
      // drawn while the results are still hidden (as on opening the app), then shown
      if (!photo) { COOKIES.forEach(c => delete c.photo); show('s-keksar'); renderRank(mine, false); show('s-results'); await new Promise(r => setTimeout(r, 100)); }
      const img = document.querySelector('#podium .pod.p1 img');
      if (img && !img.complete) await new Promise(r => img.onload = r);
      await new Promise(r => requestAnimationFrame(r));
      const pic = (img || document.querySelector('#podium .pod.p1 .photo svg path')).getBoundingClientRect();
      let top = pic.top;
      if (img) { const h = Math.min(pic.height, pic.width * img.naturalHeight / img.naturalWidth); top = pic.bottom - h; }
      return top - document.querySelector('#podium .burst').getBoundingClientRect().bottom;
    }, photo);
    ok(gap >= 0 && gap <= 16, `${photo ? 'photo' : 'star'}: gap between strokes and cookie ${gap}px`);
  }
  noErrors(page);
});

test('1st always looks biggest: podium cookies are sized by area, shared places alike', async url => {
  const { page } = await launch({ viewport: { width: 390, height: 844 } });
  await results(page, url);
  for (const ids of [['amar', 'vanil', 'pist'], ['linar', 'amar', 'koko'], ['hvezd', 'orroz', 'pern'], ['stol', 'isl', 'komp']]) {
    const sizes = await page.evaluate(async ids => {
      const s = COOKIES.map((_, k) => -k); ids.forEach((id, j) => s[COOKIES.findIndex(c => c.id === id)] = 100 - j);
      familyVoters = 3; renderRank(s, true);
      await Promise.all([...document.querySelectorAll('#podium img')].map(i => i.complete ? 0 : new Promise(r => i.onload = r)));
      await new Promise(r => requestAnimationFrame(r));
      return [...document.querySelectorAll('#podium .pod')].map(p => { const i = p.querySelector('img'), b = p.querySelector('.photo');
        return { area: i.offsetWidth * i.offsetHeight, fits: i.offsetWidth <= b.clientWidth + 0.5 && i.offsetHeight <= b.clientHeight + 0.5 }; });
    }, ids);
    ok(sizes[0].area > sizes[1].area && sizes[1].area > sizes[2].area, `${ids}: 1st > 2nd > 3rd by area (${sizes.map(x => x.area)})`);
    ok(sizes.every(x => x.fits), `${ids}: every cookie fits its box`);
  }
  // two cookies sharing 1st: the same size (both round-ish, so neither is held back by its box)
  const tie = await page.evaluate(async () => {
    const s = COOKIES.map((_, k) => -k); s[COOKIES.findIndex(c => c.id === 'stol')] = 100; s[COOKIES.findIndex(c => c.id === 'komp')] = 100; s[COOKIES.findIndex(c => c.id === 'isl')] = 90;
    renderRank(s, true);
    await Promise.all([...document.querySelectorAll('#podium img')].map(i => i.complete ? 0 : new Promise(r => i.onload = r))); // sizes are set once the pictures load
    await new Promise(r => requestAnimationFrame(r));
    return [...document.querySelectorAll('#podium .pod')].map(p => [p.dataset.place, p.querySelector('img').offsetWidth * p.querySelector('img').offsetHeight]);
  });
  eq(tie.map(t => t[0]), ['1', '1', '3'], 'shared 1st');
  ok(tie[1][1] <= tie[0][1] && tie[1][1] > tie[2][1], `shared 1st not shrunk like a 2nd (${tie.map(t => t[1])})`);
  noErrors(page);
});

test('Kompletní pořadí: all 14 cookies, podium three included, as one sheet', async url => {
  const { page } = await launch({ viewport: { width: 390, height: 844 } });
  await results(page, url);
  const r = await page.evaluate(() => {
    const lis = [...document.querySelectorAll('#rank li')];
    return {
      head: document.querySelector('#moreHead').textContent,
      count: lis.length,
      top: lis.slice(0, 3).map(l => [l.dataset.id, l.className]),
      podium: [...document.querySelectorAll('#podium .pod')].map(p => p.dataset.id),
      nums: lis.map(l => +l.querySelector('.pos').textContent),
      sheet: getComputedStyle(document.querySelector('#rank')).backgroundColor,
      rows: [...new Set(lis.map(l => getComputedStyle(l).backgroundColor))],
      rules: lis.slice(1).every(l => getComputedStyle(l, '::before').height === '1px'),
    };
  });
  eq(r.head, 'Kompletní pořadí', 'heading');
  eq(r.count, 14, 'every cookie listed');
  eq(r.top.map(t => t[0]), r.podium, 'the list starts with the podium three');
  eq(r.top.map(t => t[1]), ['t1', 't2', 't3'], 'their numbers washed gold, silver, bronze');
  eq(r.nums[0], 1, 'numbers start at 1');
  ok(r.nums.every((n, i) => i === 0 || n >= r.nums[i - 1]), 'numbers never go down');
  eq(r.sheet, 'rgb(255, 255, 255)', 'one white sheet');
  eq(r.rows, ['rgba(0, 0, 0, 0)'], 'rows are not separate cards');
  ok(r.rules, 'hairlines between the rows');
  noErrors(page);
});

test('switching views slides podium and list cookies without mixing them up', async url => {
  const { page } = await launch({ viewport: { width: 390, height: 844 }, state: { down: false } });
  await results(page, url);
  await page.click('.tabs button[data-tab="family"]'); await page.waitForTimeout(700);
  await page.click('.tabs button[data-tab="mine"]'); await page.waitForTimeout(700);
  eq(await page.$$eval('#rank li', l => l.length), 14, 'list complete after switching back');
  noErrors(page);
});

// The family view with two more (random) family ballots besides mine.
async function familyResults(page, url, state) {
  await results(page, url);
  const mine = await page.evaluate(() => JSON.parse(localStorage.getItem('cd.ballot')));
  state.rows = [mine, ...await page.evaluate(() => [1, 2].map(n => ({ client_id: crypto.randomUUID(), name: 'R' + n,
    votes: makeSchedule().map(([a, b]) => Math.random() < .5 ? [COOKIES[a].id, COOKIES[b].id] : [COOKIES[b].id, COOKIES[a].id]) })))];
  await reloadToResults(page); await page.waitForSelector('#s-results.active'); // fetch the family with them in
  await page.click('.tabs button[data-tab="family"]');
  await page.waitForFunction(() => document.querySelector('#voters').textContent === 'Počet hlasujících: 3', null, { timeout: 8000 });
  await page.waitForTimeout(600);
}
const rows = page => page.$$eval('#rank li', ls => ls.map(l => ({
  id: l.dataset.id, place: +l.querySelector('.pos').textContent, out: l.classList.contains('outrow'),
  label: l.querySelector('.out')?.textContent || '', move: l.querySelector('.move'),
  moveText: l.querySelector('.move')?.textContent || '', moveCls: l.querySelector('.move')?.className || '',
  moveShown: !!l.querySelector('.move') && getComputedStyle(l.querySelector('.move')).display !== 'none',
})).map(({ move, ...r }) => r));

test('Srovnání s loňskem: family view only, off by default, chart marks against last year', async url => {
  const { page, state } = await launch({ viewport: { width: 390, height: 844 }, state: { down: false } });
  ok(!(await page.goto(url), await page.isVisible('#cmpWrap')), 'no switch before results');
  await familyResults(page, url, state);
  ok(await page.isVisible('#cmpWrap'), 'switch shown in the family view');
  eq(await page.textContent('#cmpWrap'), 'Srovnání s loňskem', 'label');
  eq(await page.isChecked('#cmp'), false, 'off by default');
  ok((await rows(page)).every(r => !r.moveShown), 'off: no marks');
  ok(!(await page.textContent('#rank')).includes('loni'), 'no "loni 5." text');
  await page.click('#cmpWrap');
  eq(await page.isChecked('#cmp'), true, 'switched on');
  const last = await page.evaluate(() => LAST_YEAR);
  for (const r of await rows(page)) {
    ok(r.moveShown, `${r.id}: mark shown`);
    const was = last[r.id];
    const want = !was ? 'novinka' : r.place < was ? `+${was - r.place}` : r.place > was ? `−${r.place - was}` : '=';
    eq(r.moveText, want, `${r.id} at ${r.place} (last year ${was})`);
    ok(r.moveCls.includes(!was ? 'new' : r.place < was ? 'up' : r.place > was ? 'down' : 'same'), `${r.id} colour class`);
  }
  await page.click('.tabs button[data-tab="mine"]'); await page.waitForTimeout(300);
  ok(!(await page.isVisible('#cmpWrap')), 'no switch in my own ranking');
  ok((await rows(page)).every(r => !r.moveShown && !r.out), 'my ranking: no marks, nothing up for elimination');
  noErrors(page);
});

test('the last family place is marked as up for elimination (switch on or off)', async url => {
  const { page, state } = await launch({ viewport: { width: 390, height: 844 }, state: { down: false } });
  await familyResults(page, url, state);
  for (const on of [false, true]) {
    if (on) await page.click('#cmpWrap');
    const r = await rows(page);
    const lastPlace = r[r.length - 1].place;
    eq(r.map(x => x.out), r.map(x => x.place === lastPlace), 'every cookie on the last place, and only those, is marked');
    ok(r.filter(x => x.out).every(x => x.label === 'Hrozí vyřazení'), 'label');
    eq(await page.$eval('#rank li.outrow', l => getComputedStyle(l).backgroundColor), 'rgb(248, 238, 238)', 'tinted row');
  }
  noErrors(page);
});

run();
