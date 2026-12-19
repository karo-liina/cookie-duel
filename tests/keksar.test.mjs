// Keksář (cookie book) behaviour. Run: node tests/keksar.test.mjs [name filter]
import { launch, test, run, assert, eq } from './harness.mjs';

const ok = (cond, msg = 'expected true') => assert(cond, msg);
const noErrors = page => eq(page.errors, [], 'page errors');
const open = (o = {}) => launch({ viewport: { width: 390, height: 700 }, ...o });
const hash = page => new URL(page.url()).hash;
const active = page => page.$eval('.screen.active', el => el.id);

// Vote all 21 duels as "Ondra" (always the top card), ending on the results.
async function vote(page, url) {
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  for (let i = 0; i < 21; i++) {
    const before = await page.textContent('#count');
    await page.click('#cardA');
    await page.waitForFunction(prev => document.querySelector('#count').textContent !== prev
      || document.querySelector('#s-results').classList.contains('active'), before);
    await page.waitForTimeout(280);
  }
  await page.waitForSelector('#s-results.active');
}
// After a jump the entry sits at the top of the screen, or the page is as far down as it goes (last entries).
const landed = (page, id) => page.$eval(`#k-${id}`, e => {
  const top = e.getBoundingClientRect().top, max = document.scrollingElement.scrollHeight - innerHeight;
  return (top >= -2 && top < 60) || (top >= 0 && Math.abs(scrollY - max) <= 2) ? true : `top ${top}, scrollY ${scrollY}, max ${max}`;
});
// Pretend the owner has checked every cookie: Amaretti and Išlské dortíčky contain alcohol.
const withTags = page => page.evaluate(() => {
  COOKIES.forEach(c => c.tags = []); COOKIES[2].tags = ['alkohol', 'bezmouky']; COOKIES[6].tags = ['alkohol']; renderKeksar();
});

// ---- Task 1: the screen, the welcome link, the #keksar link, back ----

test('welcome link opens Keksář with 14 alphabetical entries', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem');
  eq(await page.isVisible('#s-keksar'), true, 'Keksář visible');
  eq(await page.$$eval('#kxList article h3', h => h.map(x => x.textContent)), [
    'Amaretti', 'Išlské dortíčky', 'Kokosové stromečky', 'Kompostové kuličky', 'Linecké arašídové',
    'Makové formičkové cukroví', 'Ořechové košíčky', 'Ořechové rožky', 'Pařížské cinnamon latté',
    'Perníčky s povidlím', 'Pistáciové bliss balls', 'Rozhodně-ne-linecké hvězdičky', 'Štoličky', 'Vanilkové rohlíčky'], 'order');
  eq(await page.textContent('#s-keksar h1'), 'Keksář', 'title');
  const text = await page.textContent('#s-keksar');
  eq(await page.textContent('#kxLead'), 'Všech 14 druhů cukroví napečených na Vánoce 2026', 'lead');
  ok(text.includes('Všechno je pečené z bezlepkové mouky.'), 'gluten line');
  ok(text.includes('Všechno cukroví obsahuje ořechy.'), 'nuts line');
  eq(await page.$$eval('#kxList .marks li', m => m.filter(x => x.textContent === 's ořechy').length), 0, 'no per-cookie nuts mark');
  await page.evaluate(() => { delete COOKIES.find(c => c.id === 'vanil').about; renderKeksar(); });
  ok((await page.textContent('#k-vanil')).includes('Popis brzy doplním.'), 'placeholder text when a cookie has no description');
  eq(hash(page), '#keksar', 'hash');
  noErrors(page);
});

test('welcome link is quiet: Start is the only big button on welcome', async url => {
  const { page } = await open();
  await page.goto(url);
  eq(await page.$$eval('#s-welcome .btn:not([hidden])', b => b.filter(x => !x.closest('[hidden]')).length), 1, 'big buttons');
  const h = await page.$eval('#welcomeKeksar', e => e.getBoundingClientRect().height);
  ok(h >= 44, 'link tap height ' + h);
  noErrors(page);
});

test('Zpět returns to welcome', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem'); await page.click('#kxBack');
  eq(await page.isVisible('#s-welcome'), true, 'welcome visible');
  eq(hash(page), '', 'hash');
  noErrors(page);
});

test('#keksar link opens it; Zpět then voting works and the hash is gone', async url => {
  const { page } = await open();
  await page.goto(url + '#keksar');
  eq(await page.isVisible('#s-keksar'), true, 'opened from the link');
  await page.click('#kxBack');
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  eq(hash(page), '', 'hash');
  noErrors(page);
});

test('#keksar link on a phone that already voted: Zpět goes to its results', async url => {
  const { page } = await open();
  await vote(page, url);
  await page.goto('about:blank'); await page.goto(url + '#keksar'); await page.waitForSelector('#s-keksar.active');
  await page.click('#kxBack');
  eq(await active(page), 's-results', 'back to results');
  noErrors(page);
});

// ---- Task 2: getting there from the results ----

test('tapping a result row jumps to that cookie; Zpět restores the scroll', async url => {
  const { page } = await open();
  await vote(page, url);
  // scroll down so the row is on screen (like a person would), then remember where we are
  await page.$eval('#rank li:last-child', e => e.scrollIntoView({ block: 'end' }));
  const y = await page.evaluate(() => scrollY);
  ok(y > 300, 'results scrolled: ' + y);
  const id = await page.getAttribute('#rank li:last-child', 'data-id');
  await page.click('#rank li:last-child a'); const kxY = await page.evaluate(() => kxY);
  await page.waitForTimeout(900);
  eq(await active(page), 's-keksar', 'Keksář opened');
  eq(await landed(page, id), true, 'landed on the entry');
  await page.click('#kxBack'); await page.waitForTimeout(200);
  eq(await active(page), 's-results', 'back on results');
  const y2 = await page.evaluate(() => scrollY); ok(Math.abs(y2 - kxY) <= 2, `same scroll as at the tap: ${kxY} → ${y2}`);
  noErrors(page);
});

test('phone back from Keksář returns to results (family view kept)', async url => {
  const { page } = await open({ state: { rows: [] } });
  await vote(page, url);
  await page.click('[data-tab=family]');
  await page.click('#toKeksar'); eq(await active(page), 's-keksar', 'opened');
  await page.goBack(); await page.waitForTimeout(200);
  eq(await active(page), 's-results', 'back on results');
  eq(await page.getAttribute('[data-tab=family]', 'class'), 'on', 'family tab still on');
  ok(await page.$$eval('#rank li', l => l.length) === 11, 'family list still shown');
  noErrors(page);
});

test('reduced motion: jump lands instantly', async url => {
  const { page } = await open({ reducedMotion: 'reduce' });
  await vote(page, url);
  const id = await page.getAttribute('#podium .pod', 'data-id');
  await page.click('#podium .pod'); await page.waitForTimeout(50);
  eq(await active(page), 's-keksar', 'Keksář opened');
  const y = await page.evaluate(() => scrollY);
  eq(await landed(page, id), true, 'already there after 50 ms');
  await page.waitForTimeout(600);
  eq(await page.evaluate(() => scrollY), y, 'no further scrolling');
  noErrors(page);
});

test('result rows and podium look the same as before (no underline, ink colour)', async url => {
  const { page } = await open();
  await vote(page, url);
  const st = await page.$eval('#rank li a', a => { const c = getComputedStyle(a); return [c.textDecorationLine, c.color, c.display]; });
  eq(st, ['none', 'rgb(36, 57, 47)', 'flex'], 'row link style');
  const pod = await page.$eval('#podium .pod', a => getComputedStyle(a).textDecorationLine);
  eq(pod, 'none', 'podium link');
  noErrors(page);
});

// ---- Task 3: marks and filters ----

test('filters hidden until every cookie has tags', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem');
  eq(await page.isVisible('#kxChips'), true, 'shown: every cookie in the app is checked');
  await page.evaluate(() => { COOKIES.forEach((c, i) => { if (i) c.tags = []; else delete c.tags; }); renderKeksar(); });
  eq(await page.isVisible('#kxChips'), false, 'still hidden with one cookie unchecked');
  await withTags(page);
  eq(await page.isVisible('#kxChips'), true, 'shown once all are checked');
  eq(await page.$$eval('.chip', c => c.map(x => x.textContent)), ['S alkoholem', 'Bez mouky', 'S čokoládou', 'Novinky'], 'chip labels');
  noErrors(page);
});

test('one filter at a time, with count; tap again shows all', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem'); await withTags(page);
  await page.click('.chip[data-tag=alkohol]');
  eq(await page.textContent('#kxCount'), 'S alkoholem: 2 ze 14', 'count line');
  eq(await page.$$eval('#kxList article:not([hidden])', a => a.map(x => x.id)), ['k-amar', 'k-isl'], 'shown');
  eq(await page.getAttribute('.chip[data-tag=alkohol]', 'aria-pressed'), 'true', 'pressed');
  await page.click('.chip[data-tag=bezmouky]');
  eq(await page.$$eval('.chip[aria-pressed=true]', c => c.map(x => x.dataset.tag)), ['bezmouky'], 'only one on');
  eq(await page.textContent('#kxCount'), 'Bez mouky: 1 ze 14', 'count line 2');
  await page.click('.chip[data-tag=bezmouky]');
  eq(await page.$$eval('#kxList article:not([hidden])', a => a.length), 14, 'all back');
  eq(await page.isVisible('#kxCount'), false, 'count hidden');
  noErrors(page);
});

test('active chip is berry red with white text', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem'); await withTags(page);
  await page.click('.chip[data-tag=alkohol]');
  eq(await page.$eval('.chip[data-tag=alkohol]', c => [getComputedStyle(c).backgroundColor, getComputedStyle(c).color]),
     ['rgb(196, 31, 46)', 'rgb(255, 255, 255)'], 'active colours');
  noErrors(page);
});

test('marks show on the entry', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem'); await withTags(page);
  eq(await page.$$eval('#k-amar .marks li', m => m.map(x => x.textContent)), ['obsahuje alkohol', 'bez mouky'], 'amaretti marks');
  eq(await page.$$eval('#k-vanil .marks li', m => m.length), 0, 'no marks');
  noErrors(page);
});

test('chips are at least 44px tall', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem'); await withTags(page);
  const hs = await page.$$eval('.chip', c => c.map(x => x.getBoundingClientRect().height));
  ok(hs.length === 4 && hs.every(h => Math.round(h) >= 44), 'heights ' + hs);
  noErrors(page);
});

test('tapping a filtered-out cookie in the results clears the filter', async url => {
  const { page } = await open();
  await vote(page, url);
  await page.click('#toKeksar'); await withTags(page);
  await page.click('.chip[data-tag=alkohol]'); await page.click('#kxBack'); await page.waitForTimeout(200);
  const id = await page.$$eval('#rank li', ls => ls.map(l => l.dataset.id).find(i => !['amar', 'isl'].includes(i)));
  await page.$eval(`#rank li[data-id=${id}]`, e => e.scrollIntoView({ block: 'center' }));
  await page.click(`#rank li[data-id=${id}] a`); await page.waitForTimeout(900);
  eq(await page.isVisible(`#k-${id}`), true, 'entry visible');
  eq(await page.$$eval('.chip[aria-pressed=true]', c => c.length), 0, 'filter off');
  eq(await landed(page, id), true, 'landed on the entry');
  noErrors(page);
});

// ---- Task 4: small screens ----

test('375×548 with 130% text and a long entry: no sideways scroll', async url => {
  const { page } = await open({ viewport: { width: 375, height: 548 } });
  await page.goto(url);
  await page.evaluate(() => {
    COOKIES[5].about = 'Dlouhý popis '.repeat(30) + 'Nejdelšíslovonasvětěbezmezerkterésemusízalomit';
    COOKIES[5].ingredients = ['bezlepková mouka', 'máslo', 'moučkový cukr', 'vanilkový cukr', 'rybízová marmeláda', 'mandle'];
    COOKIES.forEach(c => c.tags ??= []); COOKIES[5].tags = ['alkohol', 'bezmouky', 'cokolada']; renderKeksar();
  });
  await page.click('text=Listovat Keksářem');
  await page.addStyleTag({ content: 'html{font-size:130%} #s-keksar *{font-size:1.3em !important}' });
  eq(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth), true, 'no sideways scroll');
  noErrors(page);
});

// ---- Final review fixes ----

test('opening the Keksář while Start waits for the server does not start voting behind it', async url => {
  const { page } = await open({ state: { rows: [], delay: 1200 } });
  await page.goto(url); await page.fill('#name', 'Ondra');
  await page.click('#start'); await page.click('#welcomeKeksar');
  await page.waitForTimeout(1800);
  eq(await active(page), 's-keksar', 'still in the book');
  eq(hash(page), '#keksar', 'hash');
  await page.click('#kxBack'); await page.waitForTimeout(200);
  eq(await active(page), 's-welcome', 'back on welcome, not mid-duel');
  eq(hash(page), '', 'hash gone');
  noErrors(page);
});

test('two quick taps on Zpět stay in the app', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('#welcomeKeksar');
  await page.evaluate(() => { const b = document.querySelector('#kxBack'); b.click(); b.click(); });
  await page.waitForTimeout(400);
  ok(page.url().startsWith(url), 'still on the site: ' + page.url());
  eq(await active(page), 's-welcome', 'welcome');
  noErrors(page);
});

// ---- Fine-tuning 2026-12-19: three small glitches ----

test('long-press on a cookie in the results opens no link menu', async url => {
  const { page } = await open();
  await vote(page, url);
  const blocked = await page.evaluate(() => ['#podium .pod', '#rank a.row'].map(sel => {
    const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    document.querySelector(sel).dispatchEvent(ev); return ev.defaultPrevented;
  }));
  eq(blocked, [true, true], 'menu suppressed on podium and list');
  noErrors(page);
});

test('phone back on a page opened from a #keksar link stays in the app', async url => {
  const { page } = await open();
  await page.goto(url + '#keksar'); await page.waitForSelector('#s-keksar.active');
  await page.evaluate(() => history.back()); await page.waitForTimeout(400);
  ok(page.url().startsWith(url), 'still on the site: ' + page.url());
  eq(await active(page), 's-welcome', 'welcome screen');
  eq(hash(page), '', 'hash gone');
  noErrors(page);
});

test('a #keksar link on a phone that already voted shows no falling stars', async url => {
  const { page } = await open();
  await vote(page, url);
  await page.goto('about:blank'); await page.goto(url + '#keksar'); await page.waitForSelector('#s-keksar.active');
  eq(await page.$$eval('.snow', f => f.length), 0, 'no stars behind the book');
  noErrors(page);
});

// ---- Fine-tuning 2026-12-19: a more compact book ----

test('compact entries: photo beside the text, ingredients as plain text', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem');
  await page.evaluate(() => document.fonts.ready);
  const g = await page.$eval('#k-amar', a => {
    const r = sel => a.querySelector(sel).getBoundingClientRect();
    const ph = r('.kscrap'), h = r('h3');
    return { above: h.bottom < ph.top + 6, why: `name bottom ${h.bottom}, photo top ${ph.top}` };
  });
  ok(g.above, 'name sits above the photo, across the full width: ' + g.why);
  // the description stays in its column beside the photo (never wraps under it);
  // "Složení" is always its own paragraph under both, in a slightly smaller font
  const bad = await page.$$eval('#kxList .kx', list => list.flatMap(a => {
    const r = sel => a.querySelector(sel).getBoundingClientRect();
    const ph = r('.kscrap'), ab = r('.about'), ing = r('.ing');
    const fs = sel => parseFloat(getComputedStyle(a.querySelector(sel)).fontSize);
    const probs = [];
    if (ab.left < ph.right) probs.push('description under the photo');
    if (ing.top < Math.max(ph.bottom, ab.bottom) - 1) probs.push('Složení beside the photo');
    if (Math.abs(ing.left - ph.left) > 4) probs.push('Složení not starting at the left edge');
    if (!(fs('.ing') < fs('.about'))) probs.push('Složení not smaller');
    return probs.length ? [a.id + ': ' + probs.join(', ')] : [];
  }));
  eq(bad, [], 'layout problems')
  const ing = await page.$eval('#k-amar .ing', e => ({ text: e.textContent.replace(/\s+/g, ' ').trim(), pills: e.querySelectorAll('li').length,
    bg: getComputedStyle(e).backgroundColor }));
  ok(ing.text.startsWith('Složení: mandle, cukr, bílky'), 'plain list: ' + ing.text);
  eq(ing.pills, 0, 'no ingredient pills that look like filters');
  eq(ing.bg, 'rgba(0, 0, 0, 0)', 'no background');
  // the whole book: about two entries per phone screen (the old layout was ~650px an entry)
  const avg = await page.$$eval('#kxList .kx', a => a.reduce((s, e) => s + e.getBoundingClientRect().height, 0) / a.length);
  ok(avg <= 380, 'average entry height ' + Math.round(avg));
  eq(await page.$$eval('#k-stol .marks li', m => m.map(x => x.textContent)), ['Letošní novinka', 'obsahuje alkohol'], 'novinka sits with the marks');
  noErrors(page);
});

test('Novinky filter shows the three new cookies', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem');
  await page.click('.chip[data-tag=novinka]');
  eq(await page.$$eval('#kxList .kx:not([hidden])', a => a.map(x => x.id)), ['k-pariz', 'k-hvezd', 'k-stol'], 'new ones only');
  eq(await page.textContent('#kxCount'), 'Novinky: 3 ze 14', 'count line');
  eq(await page.$$eval('#k-stol .marks li', m => m.map(x => x.textContent)), ['Letošní novinka', 'obsahuje alkohol'], 'mark shown once, first');
  noErrors(page);
});

test('Složení is quieter than the description, still readable', async url => {
  const { page } = await open();
  await page.goto(url); await page.click('text=Listovat Keksářem');
  const c = await page.$eval('#k-amar', a => ['.about', '.ing'].map(s => getComputedStyle(a.querySelector(s)).color));
  eq(c, ['rgb(36, 57, 47)', 'rgb(70, 96, 79)'], 'ink description, muted ingredients (#46604f, about 5:1 on the background)');
  noErrors(page);
});

run();
