# Step 6: Real votes (Supabase) — design

**Status:** approved by the owner 2026-12-19 ("let's do it", choosing the
shared-phone link since it is cheap).

## Why

The prototype forgets every vote and shows a made-up family. Before the link
goes to the family (Dec 22–23), votes must be saved, and the family ranking,
taste twin and taste opposite must come from real people. Results must be
visible immediately and keep updating over the holidays as more people vote.

## Goals

- Every **finished** ballot (all 21 duels) is saved online.
- The family ranking, twin and opposite are computed from all saved ballots.
  Reopening the results shows the latest state.
- A phone remembers who voted on it: opening the link again goes straight to
  the results.
- A half-done ballot survives closing the browser, and the voter continues
  where they left off.
- Typing a name that already voted asks softly whether it's the same person.
- A short transition and a tap guard between duels, so a quick double tap
  can't cast two votes.

## Non-goals

- No accounts and no hard protection against voting twice (a second phone
  can always vote again; it's family).
- No owner view or "clear test votes" button yet (that's step 8; until then
  the owner clears rows in the Supabase dashboard).
- No real name list yet (step 7).

## Must not happen

- A finished ballot lost because the signal dropped at the last duel.
- The same ballot saved twice (e.g. a retry after a slow connection).
- A name inside a Czech sentence (grammar rule in CLAUDE.md).
- Grandma stuck on a spinner. If the family data can't load, her own ranking
  still shows.

## Decisions

**Owner's:**
- Shared phone: the "already voted" results get a small text link,
  **"Hlasuje někdo další?"**. It opens a fresh name entry, and the phone then
  remembers the newest voter.
- The taste opposite stays (decided earlier).

**Claude's, shown to the owner without objection:**
- A ballot counts only when all 21 duels are done; it is saved at the end in
  one piece.
- Name that already voted: tapping "Jdeme na to!" shows **"Tohle jméno už
  hlasovalo. Jsi to ty?"** with two buttons:
  - **"Ano, ukaž výsledky"** loads that person's saved ballot and shows the
    results. This also works from a second device.
  - **"Ne, jsem někdo jiný"** adds the hint **"Přidej ke jménu něco navíc,
    třeba příjmení."** and keeps the name box.
- Fewer voters:
  - 0 others: both cards are replaced by one note, **"Chuťové dvojče se
    ukáže, až bude hlasovat víc lidí."**
  - 1 other: only the twin card.
  - 2 or more: both cards.

## Approach

Supabase was decided before step 6 (CLAUDE.md, plan item 4): free tier on
the owner's account, the public key in the page, row-level security allowing
only read and insert. It is called with plain `fetch` against Supabase's REST
endpoint, so `index.html` stays a single file with no libraries.
Alternatives were dropped:
- Vercel storage needs server functions and a build step.
- A Google Sheet is slower and clumsier to read back.

## How it works

- **Table `ballots`:**
  - `id`
  - `client_id` (uuid, unique; made on the phone, so a retried save is
    recognised as a duplicate)
  - `name` (1–40 chars)
  - `votes` (a JSON array of exactly 21 `[winnerId, loserId]` pairs, using
    cookie ids such as `"amar"`, so later reordering of `COOKIES` can't
    corrupt old votes)
  - `created_at`

  Anyone may read and insert; nobody may update or delete through the app.
  The schema lives in `supabase/schema.sql`.
- **On the phone (localStorage):**
  - `progress`: name, schedule, votes so far.
  - `ballot`: this phone's finished ballot, with a `sent` flag.

  A ballot that failed to send is retried on the next load and when the
  phone comes back online. A duplicate answer from the server counts as
  success.
- **Page load:**
  - unfinished progress → straight back to the current duel
  - finished ballot → results
  - otherwise → welcome
- **Results:** show your own ranking at once. Then load all ballots (with a
  timeout) to build the family ranking, the voter count and the
  twin/opposite. Your own ballot is counted once, even if it is unsent or
  already in the list. Reload when the page becomes visible again.
- **Failure states:**
  - Family data won't load: the family tab says **"Rodinné pořadí se teď
    nepodařilo načíst."** and the twin cards are hidden.
  - An unsent ballot shows the quiet line **"Tvůj hlas se zatím neodeslal –
    zkusím to znovu, až bude signál."**
- **Duel transition:** new cards fade/rise in over ~200 ms, with none under
  reduced motion. Taps are ignored until the new pair has been on screen for
  ~250 ms.
- **Removed:** `fakeVoters`, the demo note, and "Zkusit znovu (jen v
  prototypu)".

## Owner setup (one time)

1. Create a Supabase project in the EU region.
2. Paste `supabase/schema.sql` into the SQL editor and run it.
3. Send Claude the Project URL and the publishable (or "anon public") key.
   These are public by design: the page has to contain them.

## Known risk

Free Supabase projects pause after about a week with no visits. Over the
holidays that's unlikely. If it happens, the owner clicks "Restore" in the
dashboard. While paused, voting still works and ballots wait on the phones.

## Left to the builder

- Exact timeouts.
- localStorage key names.
- Copy for loading states that aren't listed above.
- How tests fake the server (no test may write to the real database).
