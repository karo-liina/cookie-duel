# Real Votes (Step 6) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Save finished ballots to Supabase and build the family ranking, voter count and taste twin/opposite from real ballots. The phone remembers progress and its voter, and a tap guard stops double votes.

**Architecture:** Everything stays in the single-file `index.html`. The page talks to Supabase's REST endpoint with plain `fetch` (no library). The phone keeps two localStorage records: the unfinished `progress` and the finished `ballot` (with a `sent` flag), so a dropped signal never loses a vote. Tests fake the server with Playwright `page.route`, so no test ever writes to the real database.

**Tech Stack:** Plain HTML/CSS/JS; Supabase (Postgres + PostgREST, free tier); tests are Node scripts driving Playwright Chromium against `python3 -m http.server`.

**Spec:** `docs/superpowers/specs/2026-12-19-real-votes-design.md`

## Global Constraints

- **Czech only. Exact copy:**
  - "Tohle jméno už hlasovalo. Jsi to ty?"
  - buttons "Ano, ukaž výsledky" / "Ne, jsem někdo jiný"
  - hint "Přidej ke jménu něco navíc, třeba příjmení."
  - "Chuťové dvojče se ukáže, až bude hlasovat víc lidí."
  - "Rodinné pořadí se teď nepodařilo načíst."
  - "Tvůj hlas se zatím neodeslal – zkusím to znovu, až bude signál."
  - "Hlasuje někdo další?"
- **Never put a name inside a sentence.**
- **No libraries, no build step.**
  - `SUPA_URL` and `SUPA_KEY` are constants near the top of the script.
  - Send `apikey: SUPA_KEY` on every request. Also send `Authorization: Bearer SUPA_KEY` only when the key starts with `eyJ` (legacy anon key).
  - Until the owner sends real values, `SUPA_URL = 'https://example.supabase.co'`.
- **Wire format:**
  - Ballot row: `{ client_id: uuid, name: string(1–40, trimmed), votes: [[winnerId, loserId] × 21] }`.
  - Ids are `COOKIES[i].id`.
  - In memory, votes stay `{winner, loser}` index objects, because `scores()` uses them.
- **localStorage keys:** `cd.progress` = `{ name, schedule, step, votes }` and `cd.ballot` = `{ client_id, name, votes(wire), sent }`. Every localStorage access goes through a try/catch wrapper; a blocked storage must never break voting.
- **Network:** every request times out after 6 s (`AbortController`). A failure returns `null`/`false`; it never throws to the UI.
- **The "Hlasuje někdo další?" link** is styled like `.undo` (a quiet text link, ≥44px), never a `.btn`.
- **Reduced motion:** no duel transition animation.

## Review Focus

1. **The signal drops when the last duel is tapped.** The results still show, the ballot is kept as unsent, and it is sent exactly once on the next load or when the phone is back `online`.
2. **The save succeeded but the reply was lost, and the phone retries.** The server answers 409. The phone marks the ballot sent, and the family count includes it once.
3. **Undo, then close and reopen.** It resumes at the undone step with the same pair, and the undone vote is gone.
4. **The name typed as "  jana " when "Jana" already voted.** The warning still appears (it uses `sameName`).
5. **Storage blocked** (`setItem` throws, e.g. strict private mode). Voting and results still work, and nothing is remembered.

---

### Task 1: Device memory, tap guard, duel transition

**Files:**
- Create: `tests/harness.mjs`, `tests/votes.test.mjs`, `.vercelignore` (`tests/`, `docs/`, `supabase/`)
- Modify: `index.html` (state/duel script around `startEl` click, `renderDuel`, `pick`, `#undo`; CSS for `.card` entry)

**Interfaces:**
- **Produces:**
  - `store.get(key)` → parsed JSON or `null`; `store.set(key, value)`; `store.del(key)`. All are try/catch-wrapped.
  - `saveProgress()`.
  - `toWire(votes) → [[id,id]…]`; `fromWire(pairs) → [{winner,loser}…]`. `fromWire` skips pairs with unknown ids.
  - `boot()` runs on load. With `cd.progress` it resumes the duel; with `cd.ballot` it calls `showResults()` (stub in this task: the existing `finish()` path); otherwise it shows the welcome screen.
  - `tests/harness.mjs` exports:
    - `startServer(port)` → `{url, stop}`
    - `launch(opts)` → `{browser, page}`; options: viewport, `reducedMotion`, `initScript`
    - `fakeSupabase(page, state)`: routes `**/rest/v1/ballots**`. GET returns `state.rows`. POST appends, or answers 409 on a duplicate `client_id`. With `state.down = true` it aborts.
    - `test(name, fn)` / `run()`: a tiny runner that prints PASS/FAIL and exits non-zero on failure.

- [ ] **Step 1: Write the failing tests** in `tests/votes.test.mjs`:
  - `resumes after reload`: vote 5 duels, reload, see "Souboj 6 z 21" with the same two cookie names as before the reload.
  - `undo then reload` (Review Focus 3): vote 3, undo, reload. Expect "Souboj 3 z 21" and `cd.progress.votes.length === 2`.
  - `double tap casts one vote`: two `click()`s on `#cardA` within 50 ms, wait 800 ms. Expect "Souboj 2 z 21". Then tap the new card 100 ms after it renders; the count is unchanged.
  - `storage blocked` (Review Focus 5): an initScript makes `Storage.prototype.setItem` throw. Complete 21 duels; the results screen shows with no page errors.
  - `finishing stores the ballot`: after 21 duels, `cd.ballot` has 21 wire pairs of known ids, a uuid `client_id`, and `sent === false` (the fake server is down). `cd.progress` is gone.
- [ ] **Step 2: Run and confirm they fail.** Run `node tests/votes.test.mjs`. Expected: FAIL on resume, undo, double tap and ballot.
- [ ] **Step 3: Implement** the store wrapper, `saveProgress()` after every pick/undo, `boot()`, and `cd.ballot` written in `finish()` with `crypto.randomUUID()`.
  - **Tap guard:** set `readyAt = performance.now() + 250` in `renderDuel`; `pick` ignores taps before `readyAt` (the existing `busy` stays).
  - **Transition:** class `enter` on both cards (opacity 0 → 1 and translateY(6px) → 0 over 200 ms), dropped under `prefers-reduced-motion`. Use the `translate` property, so `transform` stays free.
- [ ] **Step 4: Run and confirm they pass.** Expected: all PASS, and no page errors are logged.
- [ ] **Step 5: Commit.** "Remember voting progress on the device; tap guard between duels"

### Task 2: Saving ballots and real results

**Files:**
- Create: `supabase/schema.sql`
- Modify: `index.html` (remove `fakeVoters`, `.demo` and `#again`; `finish`/results script)
- Test: `tests/votes.test.mjs`

**Interfaces:**
- **Consumes:** `store`, `toWire`/`fromWire`, `cd.ballot` (Task 1).
- **Produces:**
  - `loadBallots() → Promise<Array<{client_id,name,votes}> | null>`.
  - `sendBallot(b) → Promise<boolean>`: true on 201 or 409.
  - `flushPending()`: sends `cd.ballot` if it is unsent; runs on boot and on the `online` event.
  - `showResults()`: renders your own ranking at once, then calls `refreshFamily()`.
  - `refreshFamily()`: loads ballots, merges your own ballot by `client_id`, computes `family`, the voter count and the twins. It also runs on `visibilitychange` to visible while results are showing.

- [ ] **Step 1: Write `supabase/schema.sql`.** It creates:
  - table `public.ballots`:
    - `id bigint identity pk`
    - `client_id uuid not null unique`
    - `name text not null check (char_length(name) between 1 and 40)`
    - `votes jsonb not null check (jsonb_typeof(votes)='array' and jsonb_array_length(votes)=21)`
    - `created_at timestamptz default now()`
  - RLS enabled.
  - Policies for `anon`: select `using (true)` and insert `with check (true)`.
  - `grant select, insert on public.ballots to anon`.
  - Nothing grants update or delete.
- [ ] **Step 2: Write the failing tests:**
  - `sends the finished ballot`: the fake server is up. After 21 duels, exactly one POST arrives, its body has 21 pairs, and `cd.ballot.sent === true`.
  - `family uses real ballots`: the fake server has 2 rows. Rodinné shows "Počet hlasujících: 3", and the page source no longer contains `fakeVoters`.
  - `twin cards by voter count`:
    - 0 rows: only the note "Chuťové dvojče se ukáže, až bude hlasovat víc lidí."
    - 1 row: only `#twin`, containing that row's name.
    - 2 rows: both `#twin` and `#opp`.
  - `signal drops at the end` (Review Focus 1): the fake server is down at the finish. The results show the unsent line, and the family tab shows "Rodinné pořadí se teď nepodařilo načíst.". Then set `state.down = false` and reload: exactly one POST, and the unsent line is gone.
  - `lost reply is not a double` (Review Focus 2): the row with the same `client_id` already exists and the phone says unsent. Reload: the POST gets 409, `sent` becomes true, and the count is 1 (not 2).
  - `unknown cookie id is skipped`: a row containing `["zmizele","amar"]` does not crash the family ranking.
- [ ] **Step 3: Run and confirm they fail.** Run `node tests/votes.test.mjs`. Expected: the new tests FAIL.
- [ ] **Step 4: Implement it.** The sorting and Spearman code stay as they are. "Others" for the twins means fetched ballots whose `client_id` ≠ yours. The unsent line is a `.note` under the lead.
- [ ] **Step 5: Run and confirm everything passes**, Task 1's tests included.
- [ ] **Step 6: Commit.** "Save ballots to Supabase; family ranking and taste twin from real votes"

### Task 3: Already-voted name, returning phone, "Hlasuje někdo další?"

**Files:**
- Modify: `index.html` (welcome markup and the `startEl` handler; results markup)
- Test: `tests/votes.test.mjs`

**Interfaces:**
- **Consumes:** `loadBallots`, `showResults`, `store`, `fromWire` (Task 2).
- **Produces:** `#voted` (a hidden block under the name box holding the question and the two buttons), `#another` (the results link).

- [ ] **Step 1: Write the failing tests:**
  - `returning phone opens results`: `cd.ballot` is preset. Load the page and `#s-results` is active.
  - `name already voted` (Review Focus 4): a row named "Jana" exists. Type "  jana " and tap start. The question shows, and no duel starts.
    - "Ano, ukaž výsledky" shows the results built from that row, and stores it as `cd.ballot` with `sent: true`.
    - "Ne, jsem někdo jiný" shows the hint and puts the focus back in the name box.
  - `someone else on this phone`: on the results, tap "Hlasuje někdo další?". The welcome screen shows with an empty name box, and `cd.ballot` is still there until the new voter finishes (then it is replaced).
  - `server down at welcome`: the name check is skipped and voting starts normally.
  - `no next voter while unsent`: while `cd.ballot.sent === false`, `#another` is hidden. This way an unsent ballot can't be overwritten by the next voter.
- [ ] **Step 2: Run and confirm they fail.**
- [ ] **Step 3: Implement it.** Welcome calls `loadBallots()` when tapped. While it waits, the start button shows "Moment…" (6 s timeout). If the result is null, voting starts anyway.
- [ ] **Step 4: Run and confirm everything passes.**
- [ ] **Step 5: Commit.** "Soft already-voted check and a link for the next voter on the same phone"

### Task 4: Connect the real database, check every screen, ship

**Files:**
- Modify: `index.html` (`SUPA_URL`/`SUPA_KEY` from the owner), `CLAUDE.md`, `DESIGN.md` (the link and the notes)

- [ ] **Step 1: Owner setup.** The owner runs `supabase/schema.sql` in the SQL editor and sends the URL and key. Then set the constants.
- [ ] **Step 2: Real-database smoke test** (one row, named "TEST – smazat", meaning "delete"):
  - POST it with curl, and GET it back.
  - Check that a PATCH and a DELETE with the same key are refused (the row is unchanged).
  - Tell the owner how to delete that row in the Table Editor.
- [ ] **Step 3: Visual check.** Screenshot the welcome question, the results with 0/1/2+ others, and the unsent note. Use the 375×548 and 390×664 viewports, plus 130% text.
- [ ] **Step 4: Ship it.** Run `node tests/votes.test.mjs`: all PASS. Then:
  - Update CLAUDE.md (step 6 ✅, how to clear test votes, the Supabase project name) and DESIGN.md.
  - Commit, push, and confirm the live `index.html` matches.
  - Check that `/tests/harness.mjs` and `/supabase/schema.sql` return 404 on the live site.
