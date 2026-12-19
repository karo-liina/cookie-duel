// Step 6 (real votes) behaviour. Run: node tests/votes.test.mjs [name filter]
import { launch, test, run, assert, eq } from './harness.mjs';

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
async function vote(page, n) {
  for (let i = 0; i < n; i++) {
    const before = await count(page);
    await page.click('#cardA');
    await page.waitForFunction(prev => document.querySelector('#count').textContent !== prev
      || document.querySelector('#s-results').classList.contains('active'), before);
    await page.waitForTimeout(280);
  }
}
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
  await begin(page, url); await vote(page, 21);
  eq(await active(page), 's-results', 'results shown');
  noErrors(page);
});

test('finishing stores the ballot', async url => {
  const { page } = await launch(); // fake server is down
  await begin(page, url); await vote(page, 21);
  const b = await local(page, 'cd.ballot');
  assert(b, 'cd.ballot saved');
  eq(b.votes.length, 21, 'pairs');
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
  await begin(page, url); await vote(page, 21);
  await until(() => state.posts.length === 1, 8000, 'one POST');
  eq(state.posts[0].votes.length, 21, 'pairs sent');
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
  await begin(page, url); await vote(page, 21);
  await familyTab(page);
  await until(async () => (await page.textContent('#voters')) === 'Počet hlasujících: 3', 6000, 'voter count 3');
  assert(!(await page.content()).includes('fakeVoters'), 'fake voters removed');
  assert(!(await page.$('.demo')) && !(await page.$('#again')), 'prototype note and button removed');
  noErrors(page);
});

test('twin cards by voter count', async url => {
  for (const [n, twin, opp, note] of [[0, false, false, true], [1, true, false, false], [2, true, true, false]]) {
    const { page, state } = await launch({ state: { down: false } });
    await page.goto(url);
    state.rows = [];
    for (const nm of ['Babička', 'Děda'].slice(0, n)) state.rows.push(await ballotFor(page, nm));
    await begin(page, url); await vote(page, 21);
    await until(() => state.posts.length === 1, 8000, 'POST');
    await page.waitForTimeout(600);
    eq([await visible(page, '#twin'), await visible(page, '#opp'), await visible(page, '#twinNote')], [twin, opp, note], `${n} other voters: twin/opp/note`);
    if (note) eq(await page.textContent('#twinNote'), 'Chuťové dvojče se ukáže, až bude hlasovat víc lidí.', 'note text');
    if (n === 1) assert((await page.textContent('#twin')).includes('Babička'), 'twin is the one other voter');
    noErrors(page);
  }
});

test('signal drops at the end', async url => {
  const { page, state } = await launch({ state: { down: true } });
  await begin(page, url); await vote(page, 21);
  await until(() => visible(page, '#unsent'), 9000, 'unsent line');
  eq(await page.textContent('#unsent'), 'Tvůj hlas se zatím neodeslal – zkusím to znovu, až bude signál.', 'unsent text');
  eq([await visible(page, '#twin'), await visible(page, '#opp')], [false, false], 'twins hidden');
  await familyTab(page);
  eq(await page.textContent('#voters'), 'Rodinné pořadí se teď nepodařilo načíst.', 'family failure note');
  state.down = false;
  await page.reload();
  await until(() => state.posts.length === 1, 8000, 'POST after signal returns');
  await until(async () => !(await visible(page, '#unsent')), 4000, 'unsent line gone');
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
  await page.reload();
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
  await page.reload();
  await familyTab(page);
  await until(async () => (await page.textContent('#voters')) === 'Počet hlasujících: 2', 6000, 'family with odd ballot');
  eq(await page.$$eval('#podium [data-id], #rank [data-id]', els => els.length), 14, 'all 14 cookies ranked');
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

test('returning phone opens results', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await withMyBallot(page, url, state);
  eq(await active(page), 's-results', 'opens on results');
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
    eq(await active(page), 's-welcome', 'no duel started');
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
  await until(() => visible(page, '#another'), 6000, 'next-voter link');
  eq((await page.textContent('#another')).trim(), 'Hlasuje někdo další?', 'link text');
  await page.click('#another');
  eq(await active(page), 's-welcome', 'welcome');
  eq(await page.inputValue('#name'), '', 'empty name box');
  assert(await local(page, 'cd.ballot'), 'old ballot kept until the next one is done');
  await page.fill('#name', 'Druhý'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  await vote(page, 21);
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
  await begin(page, url); await vote(page, 21);
  await until(() => visible(page, '#unsent'), 9000, 'unsent line');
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
  await begin(page, url); await vote(page, 21);
  await familyTab(page);
  await until(async () => /^Počet hlasujících: \d+$/.test(await page.textContent('#voters')), 6000, 'family loaded, not stuck on Načítám');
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
  await begin(page, url); await vote(page, 21);
  eq(await active(page), 's-results', 'results shown');
  assert(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test((await local(page, 'cd.ballot')).client_id), 'v4 uuid');
  noErrors(page);
});

test('long names fit the database', async url => {
  const { page, state } = await launch({ state: { down: false } });
  await begin(page, url, 'Babička a děda z Nového Města na Moravě, chalupa'); await vote(page, 21);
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

run();
