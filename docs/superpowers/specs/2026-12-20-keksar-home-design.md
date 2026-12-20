# Keksář as the home page — design

Date: 2026-12-20 · Owner-approved direction from three sketch rounds (screenshots in chat).
Deadline: live before voting starts on **Dec 25, 2026**.

## Intent and why

The owner wants to reuse the app every Christmas. Its lasting part is the
**Keksář** (the cookie book); the **Souboj cukroví** vote is a seasonal event
inside it. This round makes the app look and behave that way *while voting is
open*. How it behaves when voting is closed (off-season) is decided in
January, not now.

The owner also dislikes a home page that is only a guidepost, so the home page
is the book itself, with real content.

Not every voter is family, so "Rodinné pořadí" becomes **"Celkové pořadí"**
everywhere.

## Goals

- Opening the link lands on the **Keksář book**.
- First visit of someone who hasn't voted: the **Souboj popup** opens over the
  book by itself. It can be closed (✕ or "Zatím jen listovat Keksářem"); after
  that it only opens from the banner.
- A **top banner** for people who haven't voted, at the very top of the page,
  outside the book's content: "Souboj cukroví 2026 / Hlasování je otevřené!"
  with a red **Zapojit se** button that opens the popup.
- **Two page tabs** "Keksář · Výsledky" at the top of the book and the results
  page, the current one underlined in berry red. They replace the big page
  heading on both pages.
- **Výsledky** is reachable by everyone. Someone who hasn't voted sees an
  empty state and no ranking data at all:
  "Tvoje pořadí se ukáže, až odhlasuješ." / "Celkové pořadí vidí jen ti, kdo
  hlasovali." / **Zapojit se**.
- Copy fixes agreed in `docs/copy.md` ship in the same round.
- **No date lock** (owner): voting works as soon as this is live; the owner
  shares the link on Dec 25 and clears test votes in the Supabase dashboard.
- **Shared phone** (owner): no banner for a phone that has voted. The second
  person's way in stays "Hlasuje někdo další?" at the bottom of Výsledky; it
  only has to exist, it needn't be prominent.

## Non-goals (for now)

- Off-season behaviour (voting closed), multi-year data (a year on ballots,
  year-scoped phone memory, per-year cookie lists). January.
- A new web address (stays cookie-duel.vercel.app).
- Real data privacy for the overall ranking: it is hidden in the app only;
  the votes stay readable through the public key. The owner accepts this.

## Anti-goals

- Anything that risks votes already saved on phones or in the database:
  `cd.progress`, `cd.ballot`, the `ballots` table and the vote format stay
  exactly as they are.
- A banner that pushes into or reshuffles the book's own content.
- Making the duels harder for grandma: from "Jdeme na to!" on, nothing changes.

## Approaches considered

1. **The book screen becomes home, the welcome screen moves into a popup over
   it** (all inside `index.html`). *Picked:* the only one that keeps one file,
   no build step, and today's duel/results code untouched.
2. Separate pages (`/keksar`, `/hlasovani`). Rejected: breaks the one-file
   setup and saved links for no gain.
3. Earlier sketch: keep the welcome screen, retitle it "Keksář", add a banner.
   Rejected by the owner: the home page would still not be the book.

## What the visitor sees (decided with the owner)

### States

| Phone state | Lands on | Top banner | Popup |
|---|---|---|---|
| never voted, first visit | Keksář | Zapojit se | opens by itself |
| never voted, popup closed before | Keksář | Zapojit se | only from the banner |
| unfinished ballot (`cd.progress`) | the same duel (as today) | — | — |
| voted, sent | Keksář | none | — |
| voted, **not sent yet** | Keksář | #22 error + **Zkusit znovu** (Claude's call) | — |

If an unfinished ballot is somehow seen from the book (e.g. via a `#keksar`
link), the banner reads "Hlasování máš rozdělané." with **Pokračovat** (back
to the same duel). *Claude's call:* while a ballot is unfinished, every
"Zapojit se" (banner, empty Výsledky page) becomes **Pokračovat** and the
popup never opens, so starting a new vote can never wipe a half-finished one.

*Claude's call:* the unsent-vote banner reuses the owner's #22 text ("Hlasování
se nepodařilo odeslat, zkontroluj připojení a zkus to znovu.") with the quiet
**Zkusit znovu**; it disappears once the vote is sent. Today the phone opens on
the results, where that note sits; with the book as home, a vote sent without
signal would otherwise go unnoticed. The automatic retry moves from opening the
results to app start (and stays on `online` / returning to the tab).

### Keksář (home)

Top banner (non-voters) → tabs "**Keksář** · Výsledky" → "Všech 14 druhů
cukroví napečených na Vánoce 2026" → note → filters → the 14 cookies. No big
"Keksář" heading, no "Zpět" links (it is home).

### Popup (Souboj cukroví)

*Claude's call:* a shared `#keksar` link opens the book without the popup
(the banner is still there). A sheet sliding up over the book (book dimmed behind it, its top still
visible). Contents = today's welcome screen: berry sprig, "Souboj cukroví
2026", intro (#3: "Které cukroví vzejde ze série duelů jako vítěz?" with a smaller, quieter line under it: "Žádné „obě jsou dobré“ – musíš si vybrat!"), "Jak ti říkají?", name box
with suggestions, the "already voted? Jsi to ty?" check, **Jdeme na to!**,
and the quiet link "Zatím jen listovat Keksářem". A ✕ (44px) in the corner.
Closes only with ✕, that link, or the phone's back button, never by tapping
the dimmed book. "Jdeme na to!" opens the duels full-screen as today.

### Výsledky

- Voted: tabs "Keksář · **Výsledky**", then today's results. "Hotovo! / Díky
  za hlasování!" only right after finishing a ballot, not on later visits.
  The switch reads "Moje pořadí / **Celkové pořadí**"; the list heading is
  "**Kompletní pořadí**". The "Listovat Keksářem" button under the list is
  dropped (the tabs do it). Tapping a cookie still jumps to its book entry.
  "Hlasuje někdo další?" stays and now opens the popup over the book.
- Not voted: tabs, berry sprig, "Výsledky", the two empty-state lines,
  **Zapojit se**. No switch, no podium, no list, no voter count, no twin, and
  the ranking is not even fetched.

### Look

As sketched: top banner = white strip with the red/white washi stripe along
its bottom edge, two-line text left (Brygada event name, muted status line),
red button right. Tabs = two Brygada words, current one underlined berry red.
Popup = ground-coloured sheet, rounded top corners, white round ✕.

## Copy in this round

From `docs/copy.md` (settled items): #22 and #27 errors with a quiet
**Zkusit znovu** button ("Odesílá se…" / "Načítá se…" while busy, auto-retry
stays); #24 Celkové pořadí; #26 "Načítá se celkové pořadí…"; #33 Kompletní
pořadí; #47 "Popis bude brzy doplněn."; #51–56 new texts above. Page title:
"Keksář · Souboj cukroví 2026" (Claude's call). Voice: neutral, never "I".
Any further owner edits to `docs/copy.md` before the build are included.

## Left to the builder

- How the tabs and popup map to the URL and history (`#keksar` links must keep
  working; the phone's back button closes the popup and moves between tabs).
- How "popup already closed once" is remembered (a new localStorage key; old
  keys untouched).
- Updating the Playwright tests to the new start (popup instead of welcome
  screen) and adding tests for: first-visit popup, closing it, banner states,
  empty results state with no ranking fetched, retry buttons, renamed texts.
- Updating CLAUDE.md, DESIGN.md and the copy sheet afterwards.
