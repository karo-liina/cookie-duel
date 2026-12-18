# Keksář: design

Date: 2026-12-18 · Status: approved by the owner (2026-12-18)

## Why

People want to know more about the cookies they're tasting. Examples:
- what that interesting flavour in the amaretti is
- which cookies contain alcohol, so a parent knows which are fine for little kids and which to try carefully
- which cookies are naturally made without flour

The Keksář ("keks" + -ář, like herbář or bestiář) is the app's cookie book. Every cookie has a short description of how it's made and what goes into it. There are no recipes.

## Goals

- One scrolling page with all 14 cookies in **alphabetical order**. Each entry has the cut-out photo on its paper scrap, the name, how it's made, and what it contains.
- **Filters** by characteristics the owner assigns to each cookie. The first ones:
  - S alkoholem (with alcohol)
  - Bez mouky (no flour)
  - S ořechy (with nuts)
  - S čokoládou (with chocolate)

  More can be added later.
- Reachable from three places:
  - the **results** screen (after voting)
  - the **welcome** screen (to read up before voting)
  - a **direct link** (`cookie-duel.vercel.app/#keksar`, so a QR code later costs nothing)

## Not doing

- Recipes.
- A search box.
- Combining several filters at once.
- Letting the owner edit texts without Claude.

## Must not happen

- **The welcome screen gets busier**, so grandma no longer sees "Jdeme na to!" first.
- **A cookie with alcohol isn't marked.** A parent will rely on that mark. Every cookie must be checked by the owner before the filters go live.

## Constraints

- Czech only.
- Grandma-simple: big tap targets, no tabs or menus.
- The same look as the rest of the app: eucalyptus and berries, with cookies as taped paper scraps (see DESIGN.md).
- Everything is baked with **gluten-free flour**, so there is no gluten filter. One line at the top says so instead.
- The real votes (step 6) must be ready by Dec 22. The Keksář can go live with placeholder texts and be filled in as the owner's texts arrive.

## Approaches considered

1. **A new screen inside the app** (chosen by the owner). It lives in the same `index.html` as welcome, duels and results. Texts and tags sit next to each cookie in the code. It's simplest, works offline, keeps your results while you browse, and gets its own `#keksar` link. Text changes go through Claude.
2. **A separate page `keksar.html`.** It would have a clean standalone link, but there would be two pages to keep looking the same. Going back to the results would also need them saved first.
3. **Texts in the database (Supabase).** The owner could edit them in a spreadsheet-like table. But it adds work to the step that matters most before Dec 22, and the Keksář would need a connection to load.

The owner picked layout **A, "one long book"**, over a contents-plus-pages layout and a card that slides up over the results.

## How it works

**Getting there**
- **Welcome screen:** a quiet text link under the red "Jdeme na to!" button: "Listovat Keksářem" (browse the Keksář). It's a link, not a second big button, so Start stays the obvious thing to tap.
- **Results screen:**
  - a white secondary button "Listovat Keksářem" after the "Další místa" list
  - every cookie on the podium and in the list can be tapped, and jumps to that cookie's entry
- **Back:** "← Zpět" at the top returns to where you came from. From the results, it puts you back at the same scroll position.

**The page, top to bottom**
1. "← Zpět"
2. Title "Keksář" and one line: "Všech 14 cukroví: jak vznikají a co v nich je."
3. The gluten line: "Všechno je pečené z bezlepkové mouky."
4. Filter chips in a wrapping row, each at least 44px tall:
   - Tapping a chip shows only the cookies that have that mark, plus a count line, e.g. "S alkoholem: 3 ze 14".
   - Tapping it again shows all of them.
   - Only one chip is on at a time. The active chip is filled with berry red, because choosing is what red means.
5. The entries, alphabetical by Czech rules (so Č comes after C). Each entry has:
   - the paper scrap with tape and the cut-out (or the drawn star until the photo exists)
   - the name as a heading, plus the "Letošní novinka" pill for the 3 new cookies
   - **Jak se dělají** (how they're made): 2–4 sentences from the owner. For alcohol, say how much, e.g. "a few drops of rum in the cream" versus "soaked in rum".
   - **Co v nich je** (what's in them): the ingredients as small white pills
   - the cookie's marks (e.g. "obsahuje alkohol", contains alcohol) shown as a small label, so a parent scrolling without a filter still sees it
   - until the owner's text arrives: "Popis brzy doplním." ("I'll add the description soon.")

**What the owner provides per cookie**
- how it's made (rough notes are fine; Claude tidies the Czech and the owner approves)
- the ingredient list
- which marks apply (alcohol, no flour, nuts, chocolate, and any new ones)

## Claude's own calls (to check)

- The welcome link is a quiet text link, not a button.
- One filter at a time, and the filter shows matching cookies rather than hiding them.
- The chips scroll away with the page instead of staying pinned at the top. With a filter on, the list is short anyway.
- The marks also appear on each entry, not only in the filters.
- Placeholder wording for missing texts: "Popis brzy doplním."
- The Keksář doesn't show anyone's ranking. It's about the cookies, not the votes.

## Left to the builder

- Exact sizes and spacing within the existing design system.
- Smooth scrolling to an entry. It's turned off for people who ask their phone for reduced motion.
- How the `#keksar` link and the back button behave in the browser history. Phone back should also work as expected.
