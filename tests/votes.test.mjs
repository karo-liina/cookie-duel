// Step 6 (real votes) behaviour. Run: node tests/votes.test.mjs [name filter]
import { launch, test, run, assert, eq, tapTop, voteAll } from './harness.mjs';

const count = page => page.textContent('#count');
const names = page => page.$$eval('#cardA .name, #cardB .name', els => els.map(e => e.textContent));
const active = page => page.$eval('.screen.active', el => el.id);
const local = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);

async function begin(page, url, name = 'Testík') {
  await page.goto(url);
  await page.fill('#name', name);
  await page.click('#start');
  await page.waitForSelector('#s-duel.active');
  await page.waitForTimeout(280); // the first pair ignores taps for 250 ms
}
// Tap the top card n times, each time waiting for the next pair (or the results).
async function vote(page, n) { for (let i = 0; i < n; i++) await tapTop(page); }
const noErrors = page => eq(page.errors, [], 'page errors');
async function until(fn, ms = 8000, what = 'condition') {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise(r => setTimeout(r, 100))) if (await fn()) return;
  throw new Error('timed out waiting for ' + what);
}
// A believable finished ballot for someone else, built in the page from the real cookie list.
const ballotFor = (page, name) => page.evaluate(n => ({
  client_id: crypto.randomUUID(), name: n,
  votes: makeSchedule().map(([a, b]) => [COOKIES[a].id, COOKIES[b].id]),
}), name);
const visible = (page, sel) => page.$eval(sel, el => !el.hidden && el.offsetParent !== null).catch(() => false);
// Reload straight onto the results page (a returning phone lands on the book).
const reloadToResults = async page => { await page.evaluate(() => history.replaceState(null, '', '#vysledky')); await page.reload(); };
const familyTab = page => page.click('.tabs button[data-tab="family"]');

// ---- Task 1: device memory, tap guard, transition ----

test('resumes after reload', async url => {
  const { page } = await launch();
  await begin(page, url); await vote(page, 5);
  const pair = await names(page);
  await page.reload(); await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  eq(await count(page), 'Souboj 6 z 21', 'count after reload');
  eq(await names(page), pair, 'same pair after reload');
  noErrors(page);
});

test('undo then reload', async url => {
  const { page } = await launch();
  await begin(page, url); await vote(page, 3);
  await page.click('#undo'); await page.waitForTimeout(300);
  await page.reload(); await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  eq(await count(page), 'Souboj 3 z 21', 'count after undo + reload');
  eq((await local(page, 'cd.progress')).votes.length, 2, 'stored votes');
  noErrors(page);
});

test('double tap casts one vote', async url => {
  const { page } = await launch();
  await begin(page, url);
  await page.waitForTimeout(300);
  // two quick taps, then one more tap 100 ms after the next pair appears
  await page.evaluate(() => new Promise(done => {
    const a = document.querySelector('#cardA'), c = document.querySelector('#count');
    new MutationObserver((_, obs) => { obs.disconnect(); setTimeout(() => { a.click(); done(); }, 100); })
      .observe(c, { childList: true, characterData: true, subtree: true });
    a.click(); setTimeout(() => a.click(), 50);
  }));
  await page.waitForTimeout(800);
  eq(await count(page), 'Souboj 2 z 21', 'only one vote counted');
  noErrors(page);
});

test('storage blocked', async url => {
  const { page } = await launch({ initScript: () => {
    Storage.prototype.setItem = () => { throw new DOMException('blocked', 'QuotaExceededError'); };
  } });
  await begin(page, url); await voteAll(page);
  eq(await active(page), 's-results', 'results shown');
  noErrors(page);
});

test('finishing stores the ballot', async url => {
  const { page } = await launch(); // fake server is down
  await begin(page, url); const taps = await voteAll(page);
  const b = await local(page, 'cd.ballot');
  assert(b, 'cd.ballot saved');
  eq(b.votes.length, taps, 'pairs');
  assert(taps >= 21 && taps <= 28, `21–28 duels, got ${taps}`);
  const ids = await page.evaluate(() => COOKIES.map(c => c.id));
  assert(b.votes.every(p => p.length === 2 && ids.includes(p[0]) && ids.includes(p[1])), 'pairs use known cookie ids');
  assert(/^[0-9a-f-]{36}$/.test(b.client_id), 'uuid client_id');
  eq(b.sent, false, 'not sent while offline');
  eq(b.name, 'Testík', 'name');
  eq(await local(page, 'cd.progress'), null, 'progress cleared');
  noErrors(page);
});

// ---- Task 2: saving ballots, real results ----

test('sends the finished ballot', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await begin(page, url); const taps = await voteAll(page);
  await until(() => state.posts.length === 1, 8000, 'one POST');
  eq(state.posts[0].votes.length, taps, 'pairs sent');
  eq(state.posts[0].name, 'Testík', 'name sent');
  await until(async () => (await local(page, 'cd.ballot')).sent === true, 4000, 'sent flag');
  await page.waitForTimeout(500);
  eq(state.posts.length, 1, 'exactly one POST');
  noErrors(page);
});

test('family uses real ballots', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await page.goto(url);
  state.rows = [await ballotFor(page, 'Babička'), await ballotFor(page, 'Děda')];
  await begin(page, url); await voteAll(page);
  await familyTab(page);
  await until(async () => (await page.textContent('#voters')) === 'Počet hlasujících: 3', 6000, 'voter count 3');
  assert(!(await page.content()).includes('fakeVoters'), 'fake voters removed');
  assert(!(await page.$('.demo')) && !(await page.$('#again')), 'prototype note and button removed');
  noErrors(page);
});

test('twin cards by voter count', async url => {
  // n other voters → [twin waiting?, opposite waiting?]; both cards always show
  for (const [n, twinWait, oppWait] of [[0, true, true], [1, false, true], [2, false, false]]) {
    const { page, state } = await launch({ state: { down: false } });
    await page.goto(url);
    state.rows = [];
    for (const nm of ['Babička', 'Děda'].slice(0, n)) state.rows.push(await ballotFor(page, nm));
    await begin(page, url); await voteAll(page);
    await until(() => state.posts.length === 1, 8000, 'POST');
    await page.waitForTimeout(600);
    eq([await visible(page, '#twin'), await visible(page, '#opp')], [true, true], `${n} other voters: both cards`);
    const wait = sel => page.$eval(sel, e => e.classList.contains('wait'));
    eq([await wait('#twin'), await wait('#opp')], [twinWait, oppWait], `${n} other voters: waiting cards`);
    if (twinWait) eq(await page.textContent('#twin .sub'), 'Ukáže se, až bude hlasovat někdo další.', 'twin waiting text');
    if (oppWait) eq(await page.textContent('#opp .sub'), 'Ukáže se, až bude hlasovat víc lidí.', 'opposite waiting text');
    if (twinWait) eq(await page.textContent('#twin .big'), '?', 'a ? for the name');
    if (n === 1) assert((await page.textContent('#twin')).includes('Babička'), 'twin is the one other voter');
    if (n === 2) { // the twin compares *your* ranking: Moje pořadí only
      await familyTab(page); await page.waitForTimeout(300);
      eq([await visible(page, '#twin'), await visible(page, '#opp')], [false, false], 'no twin cards with Celkové pořadí');
      await page.click('.tabs button[data-tab="mine"]'); await page.waitForTimeout(300);
      eq([await visible(page, '#twin'), await visible(page, '#opp')], [true, true], 'back with Moje pořadí');
    }
    noErrors(page);
  }
});

test('signal drops at the end', async url => {
  const { page, state } = await launch({ state: { down: true } });
  await begin(page, url); await voteAll(page);
  await until(() => visible(page, '#banRetry'), 9000, 'unsent banner');
  eq(await page.textContent('#banText'), 'Hlasování se nepodařilo odeslat, zkontroluj připojení a zkus to znovu.', 'unsent text');
  eq([await visible(page, '#twin'), await visible(page, '#opp')], [false, false], 'twins hidden');
  await familyTab(page);
  eq(await page.textContent('#voters'), 'Celkové pořadí se nepodařilo načíst, zkontroluj připojení a zkus to znovu.', 'family failure note');
  eq(await visible(page, '#rank'), false, 'no empty white sheet');
  state.down = false;
  await page.reload();
  await until(() => state.posts.length === 1, 8000, 'POST after signal returns');
  await until(async () => !(await page.isVisible('#topban')), 4000, 'unsent banner gone');
  await page.waitForTimeout(500);
  eq(state.posts.length, 1, 'sent exactly once');
  noErrors(page);
});

test('lost reply is not a double', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await page.goto(url);
  const mine = await ballotFor(page, 'Testík');
  state.rows = [mine];                       // the save arrived, but the phone never heard back
  await page.evaluate(b => localStorage.setItem('cd.ballot', JSON.stringify({ ...b, sent: false })), mine);
  await reloadToResults(page);
  await until(() => state.posts.length === 1, 8000, 'retry POST');
  await until(async () => (await local(page, 'cd.ballot')).sent === true, 4000, '409 counts as sent');
  await familyTab(page);
  await until(async () => (await page.textContent('#voters')) === 'Počet hlasujících: 1', 4000, 'counted once');
  noErrors(page);
});

test('unknown cookie id is skipped', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await page.goto(url);
  const odd = await ballotFor(page, 'Teta');
  odd.votes[0] = ['zmizele', 'amar'];
  const mine = await ballotFor(page, 'Testík');
  state.rows = [mine, odd];
  await page.evaluate(b => localStorage.setItem('cd.ballot', JSON.stringify({ ...b, sent: true })), mine);
  await reloadToResults(page);
  await familyTab(page);
  await until(async () => (await page.textContent('#voters')) === 'Počet hlasujících: 2', 6000, 'family with odd ballot');
  eq(await page.$$eval('#rank [data-id]', els => els.length), 14, 'all 14 cookies ranked');
  eq(await page.$$eval('#podium [data-id]', els => els.length), 3, 'top 3 on the podium');
  noErrors(page);
});

// ---- Task 3: already-voted name, returning phone, next voter ----

async function withMyBallot(page, url, state, sent = true) {
  await page.goto(url);
  const mine = await ballotFor(page, 'Testík');
  state.rows.push(mine);
  await page.evaluate(([b, s]) => localStorage.setItem('cd.ballot', JSON.stringify({ ...b, sent: s })), [mine, sent]);
  await page.reload();
  return mine;
}

test('returning phone opens the book', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await withMyBallot(page, url, state);
  eq(await active(page), 's-keksar', 'opens on the book');
  noErrors(page);
});

test('name already voted', async url => {
  for (const answer of ['yes', 'no']) {
    const { page, state } = await launch({ state: { down: false } });
    await page.goto(url);
    const jana = await ballotFor(page, 'Jana');
    state.rows = [await ballotFor(page, 'Děda'), jana];
    await page.fill('#name', '  jana ');
    await page.click('#start');
    await until(() => visible(page, '#voted'), 6000, 'already-voted question');
    eq((await page.textContent('#voted p')).trim(), 'Tohle jméno už hlasovalo. Jsi to ty?', 'question');
    eq([await active(page), await visible(page, '#name')], ['s-keksar', true], 'no duel started, still in the popup');
    eq(await visible(page, '#start'), false, 'start button out of the way');
    if (answer === 'yes') {
      eq((await page.textContent('#votedYes')).trim(), 'Ano, ukaž výsledky', 'yes label');
      await page.click('#votedYes');
      await page.waitForSelector('#s-results.active');
      const b = await local(page, 'cd.ballot');
      eq([b.client_id, b.sent], [jana.client_id, true], 'phone now remembers that ballot');
      await until(() => visible(page, '#twin'), 6000, 'twin');
      assert((await page.textContent('#twin')).includes('Děda'), 'twin is someone else, not Jana');
      await page.waitForTimeout(400);
      eq(state.posts.length, 0, 'nothing re-sent');
    } else {
      eq((await page.textContent('#votedNo')).trim(), 'Ne, jsem někdo jiný', 'no label');
      await page.click('#votedNo');
      eq(await page.textContent('#hint'), 'Přidej ke jménu něco navíc, třeba příjmení.', 'hint');
      eq(await page.evaluate(() => document.activeElement.id), 'name', 'focus back in the name box');
      eq([await visible(page, '#voted'), await visible(page, '#start')], [false, true], 'question gone, start back');
    }
    noErrors(page);
  }
});

test('someone else on this phone', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await withMyBallot(page, url, state);
  await reloadToResults(page);
  await until(() => visible(page, '#another'), 6000, 'next-voter link');
  eq((await page.textContent('#another')).trim(), 'Hlasuje někdo další?', 'link text');
  await page.click('#another');
  eq([await active(page), await page.isVisible('#pop')], ['s-keksar', true], 'the popup over the book');
  eq(await page.inputValue('#name'), '', 'empty name box');
  assert(await local(page, 'cd.ballot'), 'old ballot kept until the next one is done');
  await page.fill('#name', 'Druhý'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  await voteAll(page);
  await until(async () => (await local(page, 'cd.ballot')).name === 'Druhý', 4000, 'new ballot replaces old');
  noErrors(page);
});

test('server down at welcome', async url => {
  const { page } = await launch({ state: { down: true } });
  await begin(page, url, 'Jana');
  eq(await count(page), 'Souboj 1 z 21', 'voting starts normally');
  noErrors(page);
});

test('no next voter while unsent', async url => {
  const { page, state } = await launch({ state: { down: true } });
  await begin(page, url); await voteAll(page);
  await until(() => visible(page, '#banRetry'), 9000, 'unsent banner');
  eq(await visible(page, '#another'), false, 'link hidden while the vote waits');
  noErrors(page);
});

test('already-voted buttons are on screen on a small phone', async url => {
  const { page, state } = await launch({ viewport: { width: 375, height: 548 }, state: { down: false } });
  await page.goto(url);
  state.rows = [await ballotFor(page, 'Jana')];
  await page.fill('#name', 'Jana'); await page.click('#start');
  await until(() => visible(page, '#voted'), 6000, 'question');
  await page.waitForTimeout(700);
  const r = await page.$eval('#votedNo', el => { const b = el.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, h: innerHeight }; });
  assert(r.top >= 0 && r.bottom <= r.h, `both answers visible (votedNo ${Math.round(r.top)}–${Math.round(r.bottom)} of ${r.h})`);
  eq(await page.evaluate(() => document.activeElement.id), 'votedYes', 'keyboard closed, focus on the first answer');
  noErrors(page);
});

// ---- Final review fixes ----

test('a malformed row does not freeze the family view', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await page.goto(url);
  const bad = { client_id: crypto.randomUUID(), name: 'Rozbité', votes: Array(21).fill(1) };
  state.rows = [bad, { client_id: crypto.randomUUID(), name: 'Nic', votes: null }, await ballotFor(page, 'Babička')];
  await begin(page, url); await voteAll(page);
  await familyTab(page);
  await until(async () => /^Počet hlasujících: \d+$/.test(await page.textContent('#voters')), 6000, 'family loaded, not stuck on Načítám');
  await page.click('.tabs button[data-tab="mine"]'); // the twin cards live with Moje pořadí
  await until(() => visible(page, '#twin'), 4000, 'twin');
  assert((await page.textContent('#twin')).includes('Babička'), 'twin is the voter with usable votes');
  noErrors(page);
});

test('a malformed row is not offered as "Jsi to ty?"', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await page.goto(url);
  state.rows = [{ client_id: crypto.randomUUID(), name: 'Jana', votes: Array(21).fill(1) }];
  await page.fill('#name', 'Jana'); await page.click('#start');
  await page.waitForSelector('#s-duel.active', { timeout: 6000 });
  noErrors(page);
});

test('older phones without randomUUID can finish', async url => {
  const { page } = await launch({ initScript: () => { delete Crypto.prototype.randomUUID; } });
  await begin(page, url); await voteAll(page);
  eq(await active(page), 's-results', 'results shown');
  assert(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test((await local(page, 'cd.ballot')).client_id), 'v4 uuid');
  noErrors(page);
});

test('long names fit the database', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await begin(page, url, 'Babička a děda z Nového Města na Moravě, chalupa'); await voteAll(page);
  await until(() => state.posts.length === 1, 8000, 'POST');
  assert(state.posts[0].name.length <= 40, `name length ${state.posts[0].name.length}`);
  noErrors(page);
});

test('editing the name during the check keeps the checked name', async url => {
  const { page, state } = await launch({ state: { down: false, delay: 600 } });
  await page.goto(url);
  await page.fill('#name', 'Testík'); await page.click('#start');
  await page.fill('#name', '');
  await page.waitForSelector('#s-duel.active', { timeout: 6000 });
  eq((await local(page, 'cd.progress')).name, 'Testík', 'voter name');
  noErrors(page);
});

test('every new pair fades in', async url => {
  const { page } = await launch();
  await begin(page, url); await vote(page, 1);
  const running = await page.evaluate(() => new Promise(done => {
    const c = document.querySelector('#count');
    new MutationObserver((_, obs) => { obs.disconnect();
      done(document.querySelector('#cardA').getAnimations().some(a => a.animationName === 'cardIn' && a.playState === 'running'));
    }).observe(c, { childList: true, characterData: true, subtree: true });
    document.querySelector('#cardA').click();
  }));
  eq(running, true, 'fade-in runs on the third pair');
  noErrors(page);
});

// ---- Step 7: the real family names ----

test('name suggestions come from the family list', async url => {
  const { page } = await launch();
  await page.goto(url);
  const sugg = async typed => {
    await page.fill('#name', typed);
    return page.$$eval('#suggest button', b => b.map(x => x.textContent));
  };
  eq(await sugg('Fr'), ['Františka'], 'Fr');
  eq(await sugg('iv'), ['Iva', 'Ivka'], 'iv, any case');
  eq(await sugg('Ba'), ['Bára'], 'Ba');
  eq(await sugg('Lu'), ['Lukáš'], 'Lu');
  eq(await sugg('lukas'), ['Lukáš'], 'typed without accents');
  eq(await sugg('Františka'), [], 'full name typed: nothing left to suggest');
  eq(await sugg('Ma'), [], 'placeholder names are gone');
  await page.fill('#name', 'Svatava');
  eq(await page.textContent('#hint'), 'Ahoj!', 'known name greeted');
  noErrors(page);
});

// ---- Finále: up to 7 podium duels after the 21 ----

const FINALE = 'Finále · o stupně vítězů';
const inFinale = page => page.$eval('#s-duel', el => el.classList.contains('finale'));
const step = page => page.$eval('#s-duel', el => +el.dataset.step);
// Vote the 21 normal duels on a fresh phone and land on the first Finále duel
// (a podium can already be settled after 21: then try again with a new phone).
async function intoFinale(url, opts) {
  for (let t = 0; t < 5; t++) {
    const { page, state } = await launch(opts);
    await begin(page, url); await vote(page, 21);
    if (await page.$('#s-duel.active')) return { page, state };
  }
  throw new Error('no Finále in 5 ballots');
}
// A fully decided ballot (a chain 0>1>…>13 plus 8 more consistent picks): no Finále needed.
const CHAIN = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],
               [0,5],[1,6],[2,7],[3,8],[4,9],[5,10],[6,11],[7,12]];
const progressAt20 = schedule => ({ name: 'Testík', step: 20, schedule,
  votes: schedule.slice(0, 20).map(([winner, loser]) => ({ winner, loser })) });

test('Finále starts after duel 21', async url => {
  const { page } = await intoFinale(url);
  eq(await count(page), FINALE, 'heading');
  eq(await inFinale(page), true, 'finale look');
  eq(await page.$$eval('#twig .b', b => b.length), 7, 'berries on the Finále twig');
  eq(await page.$$eval('#twig .b.ripe', b => b.length), 0, 'none ripe yet');
  assert(!(await page.textContent('body')).includes('z 28'), 'no total shown');
  eq(await step(page), 21, 'answers so far');
  noErrors(page);
});

test('Finále ends by itself', async url => {
  const { page } = await launch();
  await begin(page, url); const taps = await voteAll(page);
  assert(taps >= 21 && taps <= 28, `21–28 duels, got ${taps}`);
  eq((await local(page, 'cd.ballot')).votes.length, taps, 'stored duels');
  noErrors(page);
});

test('undo across the Finále boundary', async url => {
  const { page } = await intoFinale(url);
  await page.click('#undo'); await page.waitForTimeout(300);
  eq(await count(page), 'Souboj 21 z 21', 'back on duel 21');
  eq(await inFinale(page), false, 'normal look again');
  await tapTop(page);
  eq(await inFinale(page), true, 'Finále again');
  eq(await count(page), FINALE, 'heading again');
  noErrors(page);
});

test('reload mid-Finále', async url => {
  const { page } = await intoFinale(url);
  await tapTop(page);
  if (!(await page.$('#s-duel.active'))) return; // the podium settled after one Finále duel: nothing to resume
  const pair = await names(page), n = await step(page);
  await page.reload(); await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  eq(await names(page), pair, 'same pair');
  eq(await step(page), n, 'same answer count');
  eq(await inFinale(page), true, 'finale look');
  eq(await count(page), FINALE, 'heading');
  eq(await page.$$eval('#twig .b.ripe', b => b.length), n - 21, 'ripe Finále berries');
  noErrors(page);
});

test('settled after 21 goes straight to results', async url => {
  const p = progressAt20(CHAIN);
  const { page } = await launch({ initScript: `localStorage.setItem('cd.progress', ${JSON.stringify(JSON.stringify(p))})` });
  await page.goto(url); await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  await page.waitForTimeout(280);
  await page.click('#cardA');
  await page.waitForSelector('#s-results.active', { timeout: 3000 });
  eq((await local(page, 'cd.ballot')).votes.length, 21, 'stored duels');
  noErrors(page);
});

test('old progress continues into the Finále', async url => {
  // a phone that was mid-ballot on the old version: 21-pair schedule, 20 answers (top card each time)
  const { page: p0 } = await launch(); await p0.goto(url);
  const schedule = await p0.evaluate(() => makeSchedule());
  const { page } = await launch({ initScript: `localStorage.setItem('cd.progress', ${JSON.stringify(JSON.stringify(progressAt20(schedule)))})` });
  await page.goto(url); await page.waitForSelector('#s-duel.active', { timeout: 3000 });
  eq(await count(page), 'Souboj 21 z 21', 'resumes at duel 21');
  await page.waitForTimeout(280); await tapTop(page);
  assert((await page.$('#s-results.active')) || (await count(page)) === FINALE, 'Finále or results');
  noErrors(page);
});

test('double tap at the Finále boundary counts once', async url => {
  const { page } = await launch();
  await begin(page, url); await vote(page, 20);
  await page.evaluate(() => { const a = document.querySelector('#cardA'); a.click(); setTimeout(() => a.click(), 50); });
  await page.waitForTimeout(900);
  if (await page.$('#s-results.active')) return eq((await local(page, 'cd.ballot')).votes.length, 21, 'one answer');
  eq(await step(page), 21, 'one answer counted');
  noErrors(page);
});

test('Finále fits a small phone', async url => {
  const { page } = await intoFinale(url, { viewport: { width: 375, height: 600 } });
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => ({ sh: document.scrollingElement.scrollHeight, h: innerHeight,
    countH: document.querySelector('#count').getBoundingClientRect().height }));
  assert(r.sh <= r.h, `page scrolls: ${r.sh} > ${r.h}`);
  assert(r.countH < 30, `heading wraps (${r.countH}px)`);
  noErrors(page);
});

// ---- Results: own picks first, shared places, Finále berries ----

// Open the results for a finished ballot given as [winnerIndex, loserIndex] pairs.
async function showBallot(url, pairs, opts = {}) {
  const { page, state } = await launch({ state: { down: false }, ...opts });
  await page.goto(url);
  await page.evaluate(p => localStorage.setItem('cd.ballot', JSON.stringify({
    client_id: crypto.randomUUID(), name: 'Testík', sent: true,
    votes: p.map(([w, l]) => [COOKIES[w].id, COOKIES[l].id]) })), pairs);
  await reloadToResults(page); await page.waitForSelector('#s-results.active', { timeout: 3000 });
  return { page, state };
}
const medals = page => page.$$eval('#podium .tier', t => t.map(x => +x.dataset.place)); // the number drawn on each tier
const listNums = page => page.$$eval('#rank .pos', p => p.map(x => +x.textContent));
const H = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[0,3],[2,5],[1,6],[0,6]];

test('ties share a place on screen', async url => {
  const { page } = await showBallot(url, [...H, ...H.map(([a, b]) => [a + 7, b + 7])]);
  eq(await medals(page), [1, 1, 3], 'podium medals');
  eq((await listNums(page)).slice(0, 7), [1, 1, 3, 3, 5, 5, 7], 'list numbers (the full list starts at 1)');
  eq(await page.$$eval('#podium .tier.m1', m => m.length), 2, 'two gold first-place tiers');
  noErrors(page);
});

test('own pick shown above', async url => {
  const FLIP = [[13,9],[4,0],[13,3],[6,10],[13,11],[0,10],[5,12],[2,3],[1,12],[7,2],[11,8],[3,9],[5,11],[8,1],[7,10],[6,0],[5,4],[6,12],[2,9],[7,1],[8,4]];
  const { page } = await showBallot(url, FLIP);
  const ids = await page.evaluate(() => [COOKIES[11].id, COOKIES[8].id]);
  const shown = await page.$$eval('#rank [data-id]', els => els.map(e => e.dataset.id));
  assert(shown.indexOf(String(ids[0])) < shown.indexOf(String(ids[1])), 'the cookie the voter picked (11) is above 8');
  noErrors(page);
});

test('old 21-duel ballot still shows results', async url => {
  const { page } = await launch({ state: { down: false } });
  await page.goto(url);
  const pairs = await page.evaluate(() => makeSchedule());
  const { page: p2 } = await showBallot(url, pairs);
  eq(await p2.$$eval('#hero2 .b.ripe', b => b.length), 21, 'ripe berries');
  eq(await p2.$$eval('#hero2 .b.chrome', b => b.length), 0, 'no Finále berries');
  noErrors(p2);
});

test('results twig shows the Finále', async url => {
  const { page } = await launch();
  await begin(page, url); const taps = await voteAll(page);
  eq(await page.$$eval('#hero2 .b.ripe', b => b.length), taps, 'one berry per duel');
  eq(await page.$$eval('#hero2 .b.chrome', b => b.length), taps - 21, 'Finále berries are chrome');
  noErrors(page);
});

test('family places follow the family scores', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await page.goto(url);
  state.rows = [await ballotFor(page, 'Babička'), await ballotFor(page, 'Děda')];
  await begin(page, url); await voteAll(page);
  await familyTab(page);
  await until(async () => (await page.textContent('#voters')) === 'Počet hlasujících: 3', 6000, 'family loaded');
  const want = await page.evaluate(() => placeNumbers(order(family), family));
  eq(await medals(page), want.slice(0, 3), 'family podium numbers');
  eq(await listNums(page), want, 'family place numbers');
  noErrors(page);
});

run();
