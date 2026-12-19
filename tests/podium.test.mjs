// Results podium: three real tiers (2 | 1 | 3), each cookie standing on its own tier.
// Run: node tests/podium.test.mjs [name filter]
import { launch, test, run, assert, eq } from './harness.mjs';

const ok = (cond, msg = 'expected true') => assert(cond, msg);
const noErrors = page => eq(page.errors, [], 'page errors');

// Open the results straight away: a finished ballot on this phone where Amaretti, Rozhodně-ne-linecké
// hvězdičky and Ořechové rožky (the cookies with photos) win all their duels.
async function results(page, url) {
  await page.goto(url);
  await page.evaluate(() => {
    const pref = ['amar', 'hvezd', 'orroz'];
    const rank = id => (pref.includes(id) ? pref.indexOf(id) : 9);
    const votes = makeSchedule().map(([a, b]) => [COOKIES[a].id, COOKIES[b].id])
      .map(([x, y]) => (rank(x) <= rank(y) ? [x, y] : [y, x]));
    localStorage.setItem('cd.ballot', JSON.stringify({ client_id: crypto.randomUUID(), name: 'Testík', votes, sent: true }));
  });
  await page.reload();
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
    tiers: tiers.map(t => { const m = t.querySelector('.medal'), st = m && getComputedStyle(m);
      return { box: r(t), medal: m?.textContent, bg: st?.backgroundImage, ink: st?.color }; }),
    bows: document.querySelectorAll('#podium .bow').length,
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
    eq(g.tiers.map(t => t.medal), ['1', '2', '3'], 'each tier carries its place number');
    eq(g.bows, 0, 'no bow, medals only (owner 2026-12-19)');
    g.tiers.forEach((t, i) => {
      ok(t.bg.startsWith('linear-gradient') && !t.bg.includes('196, 31, 46'), `medal ${i + 1} is metal, not berry red (${t.bg})`);
      ok(t.ink !== 'rgb(255, 255, 255)', `medal ${i + 1} has a dark numeral`);
    });
    ok(new Set(g.tiers.map(t => t.bg)).size === 3, 'gold, silver and bronze all differ');
    g.pods.forEach((p, i) => {
      const t = g.tiers[i].box;
      ok(Math.abs(p.photo.b - t.t) <= 3, `cookie ${i + 1} sits on its tier (photo bottom ${p.photo.b}, tier top ${t.t})`);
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

run();
