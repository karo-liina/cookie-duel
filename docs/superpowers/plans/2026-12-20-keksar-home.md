# Keksář as the home page — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The app opens on the Keksář book; Souboj cukroví becomes a popup over it, with a top banner, two page tabs (Keksář · Výsledky), an empty results state for non-voters, and the agreed copy changes.

**Architecture:** Everything stays in the single `index.html` (no build, no dependencies). `#s-keksar` becomes the home screen; the welcome markup (same element ids) moves into a popup `#pop` over it; a page-tab nav `#pnav` and a top banner `#topban` sit outside the screens and are shown only on Keksář/Výsledky. Page ↔ URL: Keksář = no hash, Výsledky = `#vysledky`, popup = one pushed history entry (`{pop:1}`), so the phone's back button closes the popup and moves between pages. Saved data (`cd.progress`, `cd.ballot`, the `ballots` table, the wire format) is untouched.

**Tech Stack:** HTML/CSS/vanilla JS; Playwright tests via `tests/harness.mjs` (fake Supabase, never the real DB).

**Spec:** `docs/superpowers/specs/2026-12-20-keksar-home-design.md` (read it first). Copy: `docs/copy.md` (items marked *settled*).

## Global Constraints

- Czech only; **neutral voice: the app never speaks as "I"** (no -ám/-ím first-person verbs: "Načítá se…", "Odesílá se…"). Address the visitor as "ty". Never put a typed name inside a sentence.
- Berry red `#c41f2e` only for the action/choice (Zapojit se, Pokračovat, Jdeme na to!, current-tab underline).
- Never touch `COOKIES` order, `cd.progress` / `cd.ballot` formats, `toWire`/`fromWire`, Supabase calls.
- Tap targets ≥ 44px; no sideways scroll at 375px with 130% text.
- No emoji as icons; ✕ is a drawn SVG.
- Run tests with a free port: `TEST_PORT=8791 node tests/<file>.test.mjs` (another session may use 8790). Stage files by name, never `git add -A`.
- Do **not** push to `main` until the owner has seen screenshots and said it's settled (Task 5).

### Exact copy (verbatim)

| Where | Text |
|---|---|
| `<title>` | `Keksář · Souboj cukroví 2026` |
| Popup heading | `Souboj cukroví 2026` |
| Popup intro (main, `p.lead`) | `Které cukroví vzejde ze série duelů jako vítěz?` |
| Popup intro (smaller, muted line under it) | `Žádné „obě jsou dobré“ – musíš si vybrat!` |
| Popup quiet link `#welcomeKeksar` | `Zatím jen listovat Keksářem` |
| Popup ✕ `aria-label` | `Zavřít` |
| Banner event line | `Souboj cukroví 2026` |
| Banner, not voted | `Hlasování je otevřené!` + button `Zapojit se` |
| Banner, unfinished | `Hlasování máš rozdělané.` + button `Pokračovat` |
| Banner, unsent | `Hlasování se nepodařilo odeslat, zkontroluj připojení a zkus to znovu.` + quiet button `Zkusit znovu` (busy: `Odesílá se…`) |
| Tabs | `Keksář` · `Výsledky` |
| Empty results heading | `Výsledky` |
| Empty results lines | `Tvoje pořadí se ukáže, až odhlasuješ.` / `Celkové pořadí vidí jen ti, kdo hlasovali.` |
| Empty results button | `Zapojit se` (unfinished: `Pokračovat`) |
| Results switch | `Moje pořadí` / `Celkové pořadí` |
| List heading `#moreHead` | `Kompletní pořadí` |
| Loading | `Načítá se celkové pořadí…` |
| Load failure + quiet button | `Celkové pořadí se nepodařilo načíst, zkontroluj připojení a zkus to znovu.` + `Zkusit znovu` (busy: `Načítá se…`) |
| Missing description | `Popis bude brzy doplněn.` |

### Look (from the approved sketches)

- **Top banner** `#topban`: full-width white strip, first child of `<body>` (outside `.app`), padding 12px 16px 14px, flex row, gap 12px, `box-shadow: 0 2px 8px rgba(30,52,40,.1)`; along its bottom edge a 5px washi stripe (`repeating-linear-gradient(-45deg, rgba(196,31,46,.92) 0 6px, rgba(255,255,255,.92) 6px 11px)`). Left: event line in Brygada 700 18px, status line 16px 700 `--muted`. Right: `.btn` auto width, padding 12px 16px, 17px, radius 14px. Unsent state: the button is the quiet `.undo`-style link instead of red.
- **Page tabs** `#pnav`: centred, gap 28px, margin-top 18px; links Brygada 700 20px `--muted`, min-height 44px; current one `--ink` with a 3px berry-red underline and `aria-current="page"`.
- **Popup** `#pop`: fixed veil `rgba(28,46,37,.5)`, z-index above `.snow`; sheet aligned to the bottom, `max-width: 520px`, `max-height: 92dvh`, scrolls inside, background `--ground`, radius 26px 26px 0 0, padding 8px 18px 22px, `box-shadow: 0 -8px 30px rgba(0,0,0,.2)`; ✕ at top 10px / right 10px, 44px white circle. Tapping the veil does **nothing**. Body doesn't scroll behind it.

## Review Focus

1. **A half-finished ballot meets the popup** (via a `#keksar` link, then banner/empty-state button): must say Pokračovat and resume the same duel — never open name entry or overwrite `cd.progress`. → test in Task 3.
2. **Shared phone, second person mid-vote, first person's ballot stored**: banner says Pokračovat, Výsledky shows the first person's results (not the empty state). → test in Task 3.
3. **Phone back button** from Výsledky → Keksář, and from an open popup → closes it; never leaves the site from an in-app step. → tests in Tasks 1 and 2.
4. **Closing the popup while "Jdeme na to!" waits for the server** must not start voting behind the book. → test in Task 1.
5. **Storage blocked** (strict private mode): popup still opens and closes, voting works, no errors (it simply reopens next visit). → test in Task 1.

---

### Task 1: Book as home, welcome moves into the popup

**Files:**
- Modify: `index.html` (markup of `#s-welcome` → inside `#pop`; `#s-keksar` becomes the initial `.screen.active`; remove `#kxBack`, `#kxBack2` and its `h1`; welcome copy; `<title>`; boot)
- Test: create `tests/home.test.mjs`; update `tests/votes.test.mjs` (`begin`, "name already voted", "someone else on this phone", "server down at welcome", "already-voted buttons…", "storage blocked") and `tests/keksar.test.mjs` (welcome/Zpět tests: 'welcome link…', 'Zpět returns…', '#keksar link opens it…', 'opening the Keksář while Start waits…', 'two quick taps on Zpět…', 'phone back on a page opened from a #keksar link…')

**Interfaces:**
- Produces: `popOpen(): boolean`; `openPop(): void` (shows `#pop`, pushes history `{pop:1}`, focuses nothing on touch); `closePop(): void` (hides, sets `store.set('cd.popSeen', 1)`, pops the history entry if it pushed one); `phoneState(): 'new' | 'unfinished' | 'unsent' | 'voted'` (from in-memory progress / `myBallot`); localStorage key `cd.popSeen`. Element ids `#pop`, `#popX`. Every existing welcome id (`#name`, `#suggest`, `#hint`, `#voted`, `#votedYes`, `#votedNo`, `#start`, `#welcomeKeksar`, `#hero`) is kept.
- `show(id)` now only knows `s-keksar`, `s-duel`, `s-results`.

- [ ] **Step 1: Write failing tests in `tests/home.test.mjs`** (same style as the other files; `launch`, `test`, `run`, `eq`, `assert` from the harness)
  - `first visit lands on the book with the popup open`: `.screen.active` id is `s-keksar`; `#pop` visible; `#pop h1` text `Souboj cukroví 2026`; `document.title === 'Keksář · Souboj cukroví 2026'`; `#pop p.lead` text `Které cukroví vzejde ze série duelů jako vítěz?`; the muted line text `Žádné „obě jsou dobré“ – musíš si vybrat!`.
  - `✕ closes the popup and it stays closed after reload`: click `#popX` → `#pop` hidden, book visible; reload → `#pop` hidden.
  - `the quiet link closes it too`: click `#welcomeKeksar` (text `Zatím jen listovat Keksářem`) → hidden.
  - `tapping the dimmed book does nothing`: `page.mouse.click(195, 30)` → `#pop` still visible.
  - `phone back closes the popup and stays in the app`: `page.goBack()` → `#pop` hidden, `page.url()` still the app.
  - `a #keksar link opens the book without the popup`: goto `url + '#keksar'` → `#pop` hidden, `s-keksar` active, hash cleared.
  - `closing the popup while Start waits does not start voting` (Review Focus 4): fake state `delay: 1500`; fill name, click `#start`, click `#popX` → after 2s `s-keksar` still active, `cd.progress` null.
  - `storage blocked: popup works, voting works` (Review Focus 5): initScript that makes `localStorage` throw; popup visible, close works, reopen via `openPop()`, vote 1 duel, no page errors.
  - `the book has no Zpět and no big Keksář heading`: `#kxBack`, `#kxBack2` absent; no `h1` inside `#s-keksar`.
- [ ] **Step 2: Run** `TEST_PORT=8791 node tests/home.test.mjs` → all FAIL (no `#pop`).
- [ ] **Step 3: Implement** in `index.html`: move the welcome markup into `<div id="pop" class="veil" hidden><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="popHead">…</div></div>` (heading gets `id="popHead"`); add the ✕ button `#popX`; new intro copy (the second line is a `p.sub` with muted 17px style); start screen = `#s-keksar`. Boot: unfinished → duel (unchanged); else show `s-keksar`, and `openPop()` when `phoneState() === 'new'`, `!store.get('cd.popSeen')` and the URL had no `#keksar`. `#start` handler: replace `if (keksarOpen()) return;` with `if (!popOpen()) return;`; `startVoting` closes the popup (without setting `cd.popSeen` as a "dismiss" is fine either way) and replaces the `{pop:1}` history entry. `#votedYes` closes the popup and shows results. Remove the `#kxBack`/`#kxBack2` handlers and the welcome-link `openKeksar` call; leave `openKeksar` for the results' cookie taps and `#toKeksar` until Task 2 replaces them with `goPage`. Body scroll lock while open (`overflow: hidden` on `html`).
- [ ] **Step 4: Update the old tests** listed under Files: `begin()` and every `page.goto(url); page.fill('#name'…)` keep working because the popup opens on a fresh phone; replace `active(page) === 's-welcome'` checks with "`#pop` visible"; drop tests of removed `Zpět` buttons or rewrite them as the popup equivalents above; keep the "Start is the only big button" check scoped to `#pop`.
- [ ] **Step 5: Run** `home`, `votes` and `keksar` suites (three ports, in parallel: 8791/8792/8793) → PASS.
- [ ] **Step 6: Commit** `index.html tests/home.test.mjs tests/votes.test.mjs tests/keksar.test.mjs` — "Home: the Keksář book is the landing page, Souboj cukroví opens as a popup over it".

### Task 2: Page tabs, Výsledky page and its empty state

**Files:**
- Modify: `index.html` (`#pnav` markup + CSS; `#vysledky` routing; results header; empty state `#resEmpty`; remove `#toKeksar`; cookie taps in results; snow)
- Test: `tests/home.test.mjs`; update `tests/keksar.test.mjs` ('#keksar link on a phone that already voted…', 'tapping a result row jumps…', 'phone back from Keksář returns to results…', 'tapping a filtered-out cookie…', 'a #keksar link on a phone that already voted shows no falling stars') and `tests/votes.test.mjs` ('returning phone opens results' → lands on the book)

**Interfaces:**
- Consumes: `phoneState()`, `openPop()` (Task 1).
- Produces: `goPage(page: 'keksar' | 'results', opts?: { push?: boolean = true, cookieId?: string }): void` — shows the screen, sets the tab state, pushes `''` or `'#vysledky'`, remembers/restores the results scroll position; `showResults({ fresh = false } = {})` — `fresh` only from `finish()`. Element ids `#pnav` (links `[data-page="keksar"]`, `[data-page="results"]`), `#resEmpty`, `#resEmptyBtn`.

- [ ] **Step 1: Write failing tests** in `tests/home.test.mjs`
  - `tabs on the book and the results, current one marked`: `#pnav` visible on `s-keksar` with `[data-page=keksar][aria-current=page]`; click Výsledky → `s-results` active, hash `#vysledky`, `[data-page=results][aria-current=page]`; `#pnav` hidden during a duel.
  - `not voted: Výsledky shows the empty state and fetches nothing`: count GETs to `ballots` after the page settled (wrap `fakeSupabase` state; reading names at Start is the only allowed GET) → opening Výsledky adds 0; `#resEmpty` text contains both exact lines; no `#podium` content, `#rank` empty, `.tabs` hidden, `#voters` hidden, `#twin`/`#opp` hidden; `#resEmptyBtn` text `Zapojit se` → click opens `#pop`.
  - `returning voter lands on the book; Výsledky has no Hotovo`: with a stored `cd.ballot` → `s-keksar` active, no popup, no `.snow`; click Výsledky → `#podium` filled, `#s-results h1` hidden.
  - `Hotovo and falling stars only right after voting`: vote all → `s-results` active, `h1` text `Hotovo!`, `.snow` present; go to Keksář and back → `h1` hidden, no new `.snow`.
  - `phone back from Výsledky returns to the book` (Review Focus 3): Keksář → Výsledky → `goBack()` → `s-keksar`, still in the app.
  - `tapping a result cookie opens its entry; back returns to the same scroll`: existing test adapted (now `goPage('keksar', {cookieId})`, back → `s-results` at the same `scrollY`).
  - `no Listovat Keksářem button under the results`: `#toKeksar` absent.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `#pnav` (once, inside `.app` before the screens, hidden on `s-duel`), `goPage`, a `popstate` handler covering: `{pop:1}` gone → close popup; hash `#vysledky` ↔ `''` → switch page without pushing. Legacy `#keksar` on load → `replaceState` to no hash (book). Results: wrap `h1` + `#thanks` so they show only when `fresh`; `snow()` only when `fresh`; `#resEmpty` (twig like `#hero`, `h1` `Výsledky`, two `p`, `.btn#resEmptyBtn`) shown when `phoneState()` is `new` or `unfinished` — and then `showResults` is not called at all (nothing fetched). `#resEmptyBtn`: `new` → `openPop()`; `unfinished` → resume the duel (text `Pokračovat`). Remove `#toKeksar`. `#another` ("Hlasuje někdo další?") → go to the book and `openPop()` with a cleared name box.
- [ ] **Step 4: Update the old tests** listed under Files.
- [ ] **Step 5: Run** `home`, `keksar`, `votes`, `podium` in parallel (8791–8794) → PASS.
- [ ] **Step 6: Commit** — "Home: Keksář · Výsledky tabs; results only for people who voted".

### Task 3: Top banner (join / continue / unsent) and retry at start

**Files:**
- Modify: `index.html` (`#topban` markup + CSS; `renderBanner()`; move the automatic send from `showResults()` to boot; remove the `#unsent` paragraph)
- Test: `tests/home.test.mjs`; update `tests/votes.test.mjs` ('signal drops at the end', 'no next voter while unsent')

**Interfaces:**
- Consumes: `phoneState()`, `openPop()`, `goPage()`, `flushPending()`.
- Produces: `renderBanner(): void` — called after boot, after `finish()`, after every `flushPending()` result, on page switches; element ids `#topban`, `#banBtn` (red action) and `#banRetry` (quiet retry).

- [ ] **Step 1: Write failing tests** in `tests/home.test.mjs`
  - `banner for someone who hasn't voted`: fresh phone, close popup → `#topban` visible, texts `Souboj cukroví 2026` / `Hlasování je otevřené!`, `#banBtn` `Zapojit se` → opens `#pop`. Also visible on the empty Výsledky page; hidden during duels.
  - `no banner after voting (sent)`: vote all with the fake DB up → `#topban` hidden on results and book.
  - `unsent vote: banner with Zkusit znovu, gone once sent`: `state.down = true`, vote all → `#topban` text contains the exact #22 sentence, `#banRetry` visible; set `state.down = false`, click `#banRetry` → label `Odesílá se…` for ≥ 900 ms, then banner hidden and `state.posts.length === 1`; `#another` visible afterwards.
  - `unsent vote is retried when the app opens`: store an unsent `cd.ballot`, reload with the DB up → a POST happens without opening Výsledky; banner hidden.
  - `half-finished ballot via a #keksar link says Pokračovat and resumes` (Review Focus 1): vote 5, goto `url + '#keksar'` → banner `Hlasování máš rozdělané.` / `Pokračovat`; no popup; Výsledky empty-state button says `Pokračovat`; click it → `s-duel`, `#count` `Souboj 6 z 21`; `cd.progress.step === 5`.
  - `shared phone: second person mid-vote` (Review Focus 2): stored sent `cd.ballot` for "Jana" + progress for a second voter at step 3, goto `url + '#keksar'` → banner Pokračovat; Výsledky shows Jana's podium (not the empty state).
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `#topban` per "Look"; `renderBanner()` by `phoneState()`: `new` → join, `unfinished` → continue (resume duel), `unsent` → retry, `voted` → hidden; hidden whenever `s-duel` is active. Retry handler: disable, label `Odesílá se…`, `await Promise.all([flushPending(), wait(900)])`, then `renderBanner()` and, if Výsledky is open, `refreshFamily()`. Boot: `flushPending().then(renderBanner)` for any stored ballot; the `online` / `visibilitychange` listeners do the same regardless of page. Remove `#unsent` and its toggles (`#another` still hidden until sent).
- [ ] **Step 4: Update** the two old tests to look for the banner instead of `#unsent`.
- [ ] **Step 5: Run** `home`, `votes` in parallel → PASS.
- [ ] **Step 6: Commit** — "Home: top banner invites, resumes, or retries an unsent vote".

### Task 4: Celkové pořadí, Kompletní pořadí, load-failure retry, #47

**Files:**
- Modify: `index.html` (tab label, `#moreHead`, `renderRank` texts, new `#famRetry`, `about` fallback, CSS comments mentioning Rodinné)
- Test: update `tests/votes.test.mjs` ('signal drops at the end' family note), `tests/podium.test.mjs` (heading `Kompletní pořadí`); add to `tests/home.test.mjs`

**Interfaces:**
- Consumes: `refreshFamily()`, `renderRank()`.
- Produces: element id `#famRetry` (quiet `.undo`-style button right under `#voters`, shown only when the family ranking failed to load).

- [ ] **Step 1: Write/adjust failing tests**
  - `renamed texts`: `[data-tab=family]` text `Celkové pořadí`; `#moreHead` `Kompletní pořadí`; while loading (`delay: 3000`) `#voters` `Načítá se celkové pořadí…`; a cookie with no `about` shows `Popis bude brzy doplněn.`; the page contains no `Rodinné`/`rodinné` text (`document.body.innerText`).
  - `family load failure has Zkusit znovu`: vote all, `state.down = true` for GETs only (keep the POST working: add a `getDown` flag to the fake or set `down` after sending), open Celkové pořadí → `#voters` text `Celkové pořadí se nepodařilo načíst, zkontroluj připojení a zkus to znovu.`, `#famRetry` visible; bring the DB back, click → `Načítá se…` ≥ 900 ms, then `#voters` matches `/^Počet hlasujících: \d+$/` and `#famRetry` hidden.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the texts from "Exact copy"; `#famRetry` handler: label `Načítá se…`, `await Promise.all([refreshFamily(), wait(900)])`, restore the label. If `fakeSupabase` needs a GET-only outage flag, add `state.getDown` to `tests/harness.mjs` (POST unaffected).
- [ ] **Step 4: Run** all five suites in parallel (8791–8795) → PASS.
- [ ] **Step 5: Commit** — "Results: Celkové pořadí, Kompletní pořadí, retry when the ranking can't load".

### Task 5: Owner check, notes, ship

**Files:**
- Modify: `CLAUDE.md` (Current state: home/popup/banner/tabs, voting opens Dec 25 without a lock, "Celkové" naming, voice rule already there; Resume-here section), `DESIGN.md` (banner, tabs, popup; the failure-line quotes on line ~258), `docs/copy.md` (mark the shipped items)

- [ ] **Step 1:** Screenshots at iPhone 14 (390×844) and iPhone SE (375×667): book + popup, book + banner, empty Výsledky, results after voting, unsent banner. Send them to the owner; apply their tweaks in sketch mode (page only) and re-run the affected suites.
- [ ] **Step 2:** After the owner says it's settled: all suites in parallel on separate ports → PASS, no page errors.
- [ ] **Step 3:** Update `CLAUDE.md`, `DESIGN.md`, `docs/copy.md`; commit by name.
- [ ] **Step 4:** `git worktree list` / `git log origin/main..` check for other sessions, then push with the personal-account command from `CLAUDE.md`; after ~1 min check https://cookie-duel.vercel.app shows the book with the popup (fresh private window).
