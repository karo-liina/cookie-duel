// Keksář as the home page: the book, the Souboj popup, tabs, banner. Run: node tests/home.test.mjs [name filter]
import { launch, test, run, assert, eq, tapTop, voteAll } from './harness.mjs';

const active = page => page.$eval('.screen.active', el => el.id);
// checkVisibility, not offsetParent: the popup is position: fixed, which has no offsetParent
const visible = (page, sel) => page.$eval(sel, el => el.checkVisibility()).catch(() => false);
const local = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
const noErrors = page => eq(page.errors, [], 'page errors');
const text = (page, sel) => page.$eval(sel, el => el.textContent.trim());

// ---- Task 1: the book is home, Souboj cukroví opens as a popup over it ----

test('first visit lands on the book with the popup open', async url => {
  const { page } = await launch();
  await page.goto(url);
  eq(await active(page), 's-keksar', 'book is the screen underneath');
  eq(await visible(page, '#pop'), true, 'popup open');
  eq(await text(page, '#pop h1'), 'Souboj cukroví 2026', 'popup heading');
  eq(await page.title(), 'Keksář · Souboj cukroví 2026', 'tab title');
  eq(await text(page, '#pop p.lead'), 'Které cukroví vzejde ze série duelů jako vítěz?', 'intro');
  eq(await text(page, '#pop p.sub'), 'Žádné „obě jsou dobré“ – musíš si vybrat!', 'quiet line');
  noErrors(page);
});

test('✕ closes the popup and it stays closed after reload', async url => {
  const { page } = await launch();
  await page.goto(url);
  eq(await page.getAttribute('#popX', 'aria-label'), 'Zavřít', '✕ label');
  await page.click('#popX');
  eq(await visible(page, '#pop'), false, 'closed');
  eq(await active(page), 's-keksar', 'book');
  await page.reload();
  await page.waitForTimeout(300);
  eq(await visible(page, '#pop'), false, 'stays closed on the next visit');
  noErrors(page);
});

test('the quiet link closes it too', async url => {
  const { page } = await launch();
  await page.goto(url);
  eq(await text(page, '#welcomeKeksar'), 'Zatím jen listovat Keksářem', 'link text');
  await page.click('#welcomeKeksar');
  eq(await visible(page, '#pop'), false, 'closed');
  noErrors(page);
});

test('tapping the dimmed book does nothing', async url => {
  const { page } = await launch();
  await page.goto(url);
  await page.mouse.click(195, 30);
  await page.waitForTimeout(200);
  eq(await visible(page, '#pop'), true, 'still open');
  noErrors(page);
});

test('phone back closes the popup and stays in the app', async url => {
  const { page } = await launch();
  await page.goto(url);
  await page.goBack();
  await page.waitForTimeout(200);
  eq(await visible(page, '#pop'), false, 'closed');
  assert(page.url().startsWith(url), 'still in the app: ' + page.url());
  eq(await active(page), 's-keksar', 'book');
  noErrors(page);
});

test('a #keksar link opens the book without the popup', async url => {
  const { page } = await launch();
  await page.goto(url + '#keksar');
  await page.waitForTimeout(200);
  eq(await visible(page, '#pop'), false, 'no popup');
  eq(await active(page), 's-keksar', 'book');
  eq(new URL(page.url()).hash, '', 'hash cleared');
  noErrors(page);
});

test('closing the popup while Start waits does not start voting', async url => {
  const { page } = await launch({ state: { delay: 1500 } });
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.click('#popX');
  await page.waitForTimeout(2000);
  eq(await active(page), 's-keksar', 'still the book');
  eq(await local(page, 'cd.progress'), null, 'no ballot started');
  noErrors(page);
});

test('storage blocked: popup works, voting works', async url => {
  const { page } = await launch({ initScript: () => {
    Storage.prototype.setItem = () => { throw new DOMException('blocked', 'QuotaExceededError'); };
  } });
  await page.goto(url);
  eq(await visible(page, '#pop'), true, 'popup open');
  await page.click('#popX');
  eq(await visible(page, '#pop'), false, 'closed');
  await page.evaluate(() => openPop());
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  await tapTop(page);
  eq(await page.textContent('#count'), 'Souboj 2 z 21', 'voting works');
  noErrors(page);
});

test('the book has no Zpět and no big Keksář heading', async url => {
  const { page } = await launch();
  await page.goto(url);
  eq(await page.$$eval('#kxBack, #kxBack2', e => e.length), 0, 'no Zpět');
  eq(await page.$$eval('#s-keksar h1', e => e.length), 0, 'no h1 in the book');
  noErrors(page);
});

// ---- Task 2: Keksář · Výsledky tabs, results only for people who voted ----

// This phone has a finished ballot (sent unless told otherwise); reloads so the app starts with it.
async function withBallot(page, url, { sent = true, name = 'Jana' } = {}) {
  await page.goto(url);
  await page.evaluate(([n, s]) => localStorage.setItem('cd.ballot', JSON.stringify({
    client_id: crypto.randomUUID(), name: n, sent: s,
    votes: makeSchedule().map(([a, b]) => [COOKIES[a].id, COOKIES[b].id]) })), [name, sent]);
  await page.reload(); await page.waitForTimeout(300);
}
const tab = (page, which) => page.click(`#pnav [data-page=${which}]`);
const current = page => page.$eval('#pnav [aria-current=page]', a => a.dataset.page).catch(() => null);

test('tabs on the book and the results, current one marked', async url => {
  const { page } = await launch();
  await withBallot(page, url);
  eq(await visible(page, '#pnav'), true, 'tabs on the book');
  eq(await page.$$eval('#pnav a', a => a.map(x => x.textContent.trim())), ['Keksář', 'Výsledky'], 'tab names');
  eq(await current(page), 'keksar', 'Keksář marked');
  await tab(page, 'results');
  eq(await active(page), 's-results', 'results');
  eq(new URL(page.url()).hash, '#vysledky', 'hash');
  eq(await current(page), 'results', 'Výsledky marked');
  await tab(page, 'keksar');
  eq([await active(page), new URL(page.url()).hash], ['s-keksar', ''], 'back on the book');
  noErrors(page);
});

test('no tabs during a duel', async url => {
  const { page } = await launch();
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active');
  eq(await visible(page, '#pnav'), false, 'tabs hidden');
  noErrors(page);
});

test('not voted: Výsledky shows the empty state and fetches nothing', async url => {
  const { page, state } = await launch({ state: { rows: [] } });
  await page.goto(url); await page.click('#popX'); await page.waitForTimeout(300);
  const before = state.gets || 0;
  await tab(page, 'results'); await page.waitForTimeout(600);
  eq((state.gets || 0) - before, 0, 'nothing fetched');
  eq(await visible(page, '#resEmpty'), true, 'empty state');
  const t = await text(page, '#resEmpty');
  assert(t.includes('Tvoje pořadí se ukáže, až odhlasuješ.'), 'first line: ' + t);
  assert(t.includes('Celkové pořadí vidí jen ti, kdo hlasovali.'), 'second line: ' + t);
  eq(await text(page, '#resEmpty h1'), 'Výsledky', 'heading');
  eq(await page.$eval('#podium', e => e.innerHTML), '', 'no podium');
  eq(await page.$$eval('#rank li', l => l.length), 0, 'no list');
  for (const sel of ['.tabs', '#voters', '#twin', '#opp', '#moreHead'])
    eq(await visible(page, sel), false, sel + ' hidden');
  eq(await text(page, '#resEmptyBtn'), 'Zapojit se', 'button');
  await page.click('#resEmptyBtn');
  eq(await visible(page, '#pop'), true, 'popup opens');
  noErrors(page);
});

test('returning voter lands on the book; Výsledky has no Hotovo', async url => {
  const { page } = await launch({ state: { rows: [] } });
  await withBallot(page, url);
  eq(await active(page), 's-keksar', 'book');
  eq(await visible(page, '#pop'), false, 'no popup');
  eq(await page.$$eval('.snow', f => f.length), 0, 'no falling stars');
  await tab(page, 'results');
  eq(await page.$$eval('#podium .pod', p => p.length), 3, 'podium');
  eq(await visible(page, '#doneHead'), false, 'no Hotovo');
  eq(await visible(page, '#thanks'), false, 'no thanks');
  eq(await visible(page, '#resEmpty'), false, 'no empty state');
  noErrors(page);
});

test('Hotovo and falling stars only right after voting', async url => {
  const { page } = await launch({ state: { rows: [] } });
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  await voteAll(page);
  eq(await text(page, '#doneHead'), 'Hotovo!', 'Hotovo');
  assert(await page.$$eval('.snow', f => f.length) > 0, 'stars fall');
  await tab(page, 'keksar'); await tab(page, 'results');
  eq(await visible(page, '#doneHead'), true, 'Hotovo stays during this visit (the page doesn\'t jump)');
  eq(await page.$$eval('.snow', f => f.length), 0, 'no new stars');
  await page.reload(); await page.waitForTimeout(300);
  if (await active(page) !== 's-results') await tab(page, 'results');
  eq(await visible(page, '#doneHead'), false, 'no Hotovo on a later visit');
  noErrors(page);
});

test('phone back from Výsledky returns to the book', async url => {
  const { page } = await launch();
  await withBallot(page, url);
  await tab(page, 'results');
  await page.goBack(); await page.waitForTimeout(200);
  eq(await active(page), 's-keksar', 'book');
  assert(page.url().startsWith(url), 'still in the app: ' + page.url());
  eq(await current(page), 'keksar', 'Keksář marked');
  noErrors(page);
});

test('no Listovat Keksářem button under the results', async url => {
  const { page } = await launch();
  await withBallot(page, url);
  eq(await page.$$eval('#toKeksar', e => e.length), 0, 'gone');
  noErrors(page);
});


// ---- Task 3: the top banner (join / continue / unsent) ----

const UNSENT = 'Hlasování se nepodařilo odeslat, zkontroluj připojení a zkus to znovu.';
async function until(fn, ms = 8000, what = 'condition') {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise(r => setTimeout(r, 100))) if (await fn()) return;
  throw new Error('timed out waiting for ' + what);
}
async function startAndVote(page, url, n) {
  await page.goto(url);
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  if (n === 'all') await voteAll(page); else for (let i = 0; i < n; i++) await tapTop(page);
}

test('banner for someone who hasn\'t voted', async url => {
  const { page } = await launch();
  await page.goto(url); await page.click('#popX');
  eq(await visible(page, '#topban'), true, 'banner on the book');
  const t = await text(page, '#topban');
  assert(t.includes('Souboj cukroví 2026') && t.includes('Hlasování je otevřené!'), 'texts: ' + t);
  eq(await text(page, '#banBtn'), 'Zapojit se', 'button');
  await tab(page, 'results');
  eq(await visible(page, '#topban'), true, 'banner on the empty results too');
  await page.click('#banBtn');
  eq(await visible(page, '#pop'), true, 'popup opens');
  await page.fill('#name', 'Ondra'); await page.click('#start');
  await page.waitForSelector('#s-duel.active');
  eq(await visible(page, '#topban'), false, 'no banner during the duels');
  noErrors(page);
});

test('no banner after voting (sent)', async url => {
  const { page, state } = await launch({ state: { rows: [] } });
  await startAndVote(page, url, 'all');
  await until(() => state.posts.length === 1, 6000, 'sent');
  await page.waitForTimeout(300);
  eq(await visible(page, '#topban'), false, 'none on the results');
  await tab(page, 'keksar');
  eq(await visible(page, '#topban'), false, 'none on the book');
  noErrors(page);
});

test('unsent vote: banner with Zkusit znovu, gone once sent', async url => {
  const { page, state } = await launch({ state: { rows: [], down: true } });
  await startAndVote(page, url, 'all');
  await until(() => visible(page, '#topban'), 9000, 'banner');
  assert((await text(page, '#topban')).includes(UNSENT), 'unsent text');
  eq(await text(page, '#banRetry'), 'Zkusit znovu', 'retry');
  eq(await visible(page, '#banBtn'), false, 'no red button');
  eq(await visible(page, '#unsent'), false, 'no second copy of the message');
  eq(await visible(page, '#another'), false, 'next voter hidden while unsent');
  state.down = false;
  await page.click('#banRetry');
  eq(await text(page, '#banRetry'), 'Odesílá se…', 'busy label');
  await page.waitForTimeout(600);
  eq(await text(page, '#banRetry'), 'Odesílá se…', 'busy label stays a moment');
  await until(async () => !(await visible(page, '#topban')), 4000, 'banner gone');
  eq(state.posts.filter(p => p.votes).length >= 1, true, 'posted');
  await until(() => visible(page, '#another'), 4000, 'next voter shown');
  noErrors(page);
});

test('unsent vote is retried when the app opens', async url => {
  const { page, state } = await launch({ state: { rows: [] } });
  await withBallot(page, url, { sent: false });
  await until(() => state.posts.length === 1, 6000, 'sent at start, without opening Výsledky');
  eq(await active(page), 's-keksar', 'still on the book');
  await until(async () => !(await visible(page, '#topban')), 3000, 'banner gone');
  noErrors(page);
});

test('half-finished ballot via a #keksar link says Pokračovat and resumes', async url => {
  const { page } = await launch();
  await startAndVote(page, url, 5);
  await page.goto('about:blank'); await page.goto(url + '#keksar'); await page.waitForSelector('#s-keksar.active');
  eq(await visible(page, '#pop'), false, 'no popup');
  const t = await text(page, '#topban');
  assert(t.includes('Hlasování máš rozdělané.'), 'banner text: ' + t);
  eq(await text(page, '#banBtn'), 'Pokračovat', 'button');
  await tab(page, 'results');
  eq(await text(page, '#resEmptyBtn'), 'Pokračovat', 'empty-state button');
  await page.click('#resEmptyBtn');
  await page.waitForSelector('#s-duel.active');
  eq(await page.textContent('#count'), 'Souboj 6 z 21', 'same duel');
  eq((await local(page, 'cd.progress')).step, 5, 'progress kept');
  noErrors(page);
});

test('shared phone: second person mid-vote', async url => {
  const { page } = await launch({ state: { rows: [] } });
  await withBallot(page, url, { name: 'Jana' });
  await tab(page, 'results');
  await until(() => visible(page, '#another'), 6000, 'next-voter link');
  await page.click('#another');
  await page.fill('#name', 'Druhý'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  for (let i = 0; i < 3; i++) await tapTop(page);
  await page.goto('about:blank'); await page.goto(url + '#keksar'); await page.waitForSelector('#s-keksar.active');
  eq(await text(page, '#banBtn'), 'Pokračovat', 'banner resumes the second person');
  await tab(page, 'results');
  eq(await visible(page, '#resEmpty'), false, 'not the empty state');
  eq(await page.$$eval('#podium .pod', p => p.length), 3, "Jana's podium");
  await page.click('#banBtn');
  await page.waitForSelector('#s-duel.active');
  eq(await page.textContent('#count'), 'Souboj 4 z 21', 'second person continues');
  noErrors(page);
});

// ---- Task 4: Celkové pořadí, Kompletní pořadí, retry when the ranking can't load ----

test('renamed texts', async url => {
  const { page, state } = await launch({ state: { rows: [], delay: 3000 } });
  await withBallot(page, url);
  await tab(page, 'results');
  eq(await text(page, '[data-tab=family]'), 'Celkové pořadí', 'switch');
  eq(await text(page, '#moreHead'), 'Kompletní pořadí', 'list heading');
  await page.click('[data-tab=family]');
  eq(await text(page, '#voters'), 'Načítá se celkové pořadí…', 'loading');
  await page.evaluate(() => { delete COOKIES.find(c => c.id === 'vanil').about; renderKeksar(); });
  assert((await text(page, '#k-vanil')).includes('Popis bude brzy doplněn.'), 'missing description');
  const src = await (await fetch(url)).text();
  eq(src.match(/[Rr]odinn\S*/g), null, 'no "rodinné" left anywhere in the page');
  noErrors(page);
});

test('ranking load failure has Zkusit znovu', async url => {
  const { page, state } = await launch({ state: { rows: [] } });
  await withBallot(page, url);
  state.getDown = true;
  await tab(page, 'results'); await page.click('[data-tab=family]');
  await until(async () => (await text(page, '#voters')).startsWith('Celkové pořadí se'), 9000, 'failure note');
  eq(await text(page, '#voters'), 'Celkové pořadí se nepodařilo načíst, zkontroluj připojení a zkus to znovu.', 'failure text');
  eq(await visible(page, '#famRetry'), true, 'retry shown');
  eq(await text(page, '#famRetry'), 'Zkusit znovu', 'retry label');
  state.getDown = false;
  await page.click('#famRetry');
  eq(await text(page, '#famRetry'), 'Načítá se…', 'busy label');
  await page.waitForTimeout(600);
  eq(await text(page, '#famRetry'), 'Načítá se…', 'busy label stays a moment');
  await until(async () => /^Počet hlasujících: \d+$/.test(await text(page, '#voters')), 6000, 'loaded');
  eq(await visible(page, '#famRetry'), false, 'retry gone');
  noErrors(page);
});

// ---- Final review fixes ----

test('the next-voter link never wipes a half-finished ballot', async url => {
  const { page } = await launch({ state: { rows: [] } });
  await withBallot(page, url, { name: 'Jana' });
  await tab(page, 'results');
  await until(() => visible(page, '#another'), 6000, 'next-voter link');
  await page.click('#another');
  await page.fill('#name', 'Druhý'); await page.click('#start');
  await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
  for (let i = 0; i < 3; i++) await tapTop(page);
  await page.goto('about:blank'); await page.goto(url + '#keksar'); await page.waitForSelector('#s-keksar.active');
  await tab(page, 'results'); await page.waitForTimeout(800);
  eq(await visible(page, '#another'), false, 'no "Hlasuje někdo další?" while someone is mid-vote');
  await page.evaluate(() => openPop()); // any other way into the popup
  await page.waitForTimeout(200);
  eq([await active(page), await visible(page, '#pop')], ['s-duel', false], 'resumes the duel instead of the name box');
  eq(await page.textContent('#count'), 'Souboj 4 z 21', 'same duel');
  eq((await local(page, 'cd.progress')).name, 'Druhý', 'half-finished ballot kept');
  noErrors(page);
});

test('after voting, back goes to the book and then off the site (no dead presses)', async url => {
  for (const via of ['popup', 'empty results', 'already voted']) {
    const { page, state } = await launch({ state: { rows: [] } });
    await page.goto(url);
    if (via === 'empty results') { await page.click('#popX'); await tab(page, 'results'); await page.click('#resEmptyBtn'); }
    if (via === 'already voted') {
      state.rows = [await page.evaluate(() => ({ client_id: crypto.randomUUID(), name: 'Jana',
        votes: makeSchedule().map(([a, b]) => [COOKIES[a].id, COOKIES[b].id]) }))];
      await page.fill('#name', 'Jana'); await page.click('#start');
      await until(() => visible(page, '#votedYes'), 6000, 'already-voted question');
      await page.click('#votedYes');
    } else {
      await page.fill('#name', 'Ondra'); await page.click('#start');
      await page.waitForSelector('#s-duel.active'); await page.waitForTimeout(280);
      await voteAll(page);
    }
    await page.waitForSelector('#s-results.active'); await page.waitForTimeout(300);
    await page.goBack(); await page.waitForTimeout(300);
    eq(await active(page), 's-keksar', via + ': one back press → the book');
    await page.goBack(); await page.waitForTimeout(300);
    assert(!page.url().startsWith(url), via + ': second back press leaves the site, got ' + page.url());
    noErrors(page);
  }
});

test("an old send finishing late never marks a newer ballot as sent", async url => {
  const { page, state } = await launch({ state: { rows: [], delay: 800 } });
  await page.goto(url);
  await page.evaluate(() => {
    const mk = n => ({ client_id: crypto.randomUUID(), name: n, sent: false, votes: makeSchedule().map(([a, b]) => [COOKIES[a].id, COOKIES[b].id]) });
    myBallot = mk('A'); flushPending();           // A is on its way…
    myBallot = mk('B'); store.set('cd.ballot', myBallot); // …when B is finished on this phone
  });
  await until(() => state.posts.length >= 1, 4000, "A's send");
  await page.waitForTimeout(1500);
  eq(await page.evaluate(() => [myBallot.name, myBallot.sent]), ['B', false], "B isn't marked sent by A's reply");
  noErrors(page);
});

run();
