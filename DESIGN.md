---
name: Souboj cukroví
description: A family cookie-duel vote dressed as the owner's own Christmas tree; eucalyptus, red berries, gloss chrome.
colors:
  eucalyptus-ground: "#e5ece7"
  porcelain-white: "#ffffff"
  eucalyptus-ink: "#24392f"
  sage-muted: "#46604f"
  berry-red: "#c41f2e"
  berry-red-deep: "#9c1623"
  eucalyptus-leaf: "#8fae9c"
  twig-brown: "#7b6a4f"
  glassor-mint: "#cfe6df"
  frost-line: "#d0dcd3"
typography:
  display:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.01em"
    fontFeature: "lnum, tnum"
  headline:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "27px"
    fontWeight: 700
    lineHeight: 1.15
    fontFeature: "lnum, tnum"
  name-display:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.15
  title:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "24px"
    fontWeight: 700
  card-name:
    fontFamily: "Atkinson Hyperlegible Next, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Atkinson Hyperlegible Next, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Atkinson Hyperlegible Next, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.2
  nebo:
    fontFamily: "Brygada 1918, Georgia, serif"
    fontSize: "23px"
    fontWeight: 700
    fontStyle: italic
    lineHeight: 1.1
rounded:
  thumb: "5px"
  scrap: "6px"
  list: "14px"
  field: "16px"
  button: "18px"
  card: "20px"
  pill: "99px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "12px"
  page-x: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.berry-red}"
    textColor: "{colors.porcelain-white}"
    typography: "{typography.card-name}"
    rounded: "{rounded.button}"
    padding: "18px"
    width: "100%"
  button-primary-hover:
    backgroundColor: "{colors.berry-red-deep}"
  button-secondary:
    backgroundColor: "{colors.porcelain-white}"
    textColor: "{colors.eucalyptus-ink}"
    rounded: "{rounded.button}"
    padding: "18px"
  input-name:
    backgroundColor: "{colors.porcelain-white}"
    textColor: "{colors.eucalyptus-ink}"
    rounded: "{rounded.field}"
    padding: "16px 18px"
  duel-card:
    backgroundColor: "hsl(cookie-hue, ≤55%, 90%)"
    textColor: "{colors.eucalyptus-ink}"
    typography: "{typography.card-name}"
    rounded: "{rounded.scrap}"
    padding: "16px 14px 12px"
  toggle:
    backgroundColor: "{colors.frost-line}"
    textColor: "{colors.sage-muted}"
    rounded: "{rounded.list}"
    height: "48px"
  twin-card:
    backgroundColor: "{colors.glassor-mint}"
    textColor: "{colors.eucalyptus-ink}"
    rounded: "{rounded.card}"
    padding: "18px 20px"
  novinka-pill:
    backgroundColor: "{colors.glassor-mint}"
    textColor: "{colors.eucalyptus-ink}"
    rounded: "{rounded.pill}"
    padding: "5px 11px"
---

# Design System: Souboj cukroví

## Overview

**Creative North Star: "Eukalyptus a jeřabiny" (the owner's own Christmas tree)**

The app is dressed like the owner's Christmas tree: a pale eucalyptus-grey room, sprigs of eucalyptus, red berries, a few pieces of gloss chrome and matte mint glass. Taken from the owner's own moodboard, it replaces both the earlier cream-and-Georgia look and the cibulák look.

The cookies stay the heroes. Since 2026-12-18 they are real photo cut-outs (transparent PNGs) stuck into a little collage: each cookie lies on its own scrap of paper tinted from its colour, held down by a strip of red-and-white striped washi tape and set slightly crooked, with its name written on the paper underneath. "nebo" is simply written in italic serif between the two scraps. The other decoration is a small set of drawn objects that each carry meaning: the berry twig shows progress, the hand-drawn podium with gold, silver and bronze washes crowns the winners. Everything is light, calm and legible for a grandmother on a phone in a chat app's browser. The owner rejected kitsch, dark and moody screens, and Santa, reindeer and candy canes.

**Key Characteristics:**
- Pale eucalyptus ground, deep eucalyptus ink, berry red used rarely and always meaningfully.
- Ripening berry twig: 21 berries, one turns red with each vote.
- Cut-out cookies on taped, slightly crooked paper scraps, with soft eucalyptus-tinted shadows (the collage).
- Gloss on berries and chrome only, never glitter; mint is matte.
- Brygada 1918 serif headings over Atkinson Hyperlegible Next text, large sizes throughout.

## Colors

Cool eucalyptus neutrals with one warm voice (berry red) and two quiet ornaments (chrome and mint).

### Primary
- **Berry Red** (berry-red): the only call to action and the only "you chose this" signal: the main button, the picked card's outline, ripe berries on the twig, falling berries in the celebration. Also the text caret.
- **Deep Berry** (berry-red-deep): button hover, berry outlines.

### Secondary
- **Eucalyptus Leaf** (eucalyptus-leaf): twig leaves.
- **Twig Brown** (twig-brown): the twig stem only.

### Tertiary
- **Glassor Mint** (glassor-mint): matte. Taste-twin card, "Letošní novinka" pill.
- **Gloss Chrome** (gradient, see sidecar): the 6-point stars in the celebration and the Finále berries. A light silver gradient with a highlight band, never a flat grey.

### Neutral
- **Eucalyptus Ground** (eucalyptus-ground): the page.
- **Porcelain White** (porcelain-white): input, list rows, opposite card, active toggle half, the white stripes of the tape.
- **Paper scraps** (per cookie, `hsl(hue ≤55% 90%)` from the cookie's `tone`): duel cards and list thumbnails (the podium uses white card tiers instead). Soft tints (peach, biscuit, blush, a cool grey for poppy seed) that ink text reads on at 9:1 or better.
- **Eucalyptus Ink** (eucalyptus-ink): all main text and the focus outline.
- **Sage Muted** (sage-muted): secondary text, undo link, list positions; at least 5:1 on ground, white and the toggle track.
- **Frost Line** (frost-line): the toggle track.

### Named Rules
**The One Berry Rule.** Red means "choice or action" (or a ripe berry, which is a choice made). Nothing decorative or informational turns solid red. The one exception is the owner's red-and-white stripe accent (washi tape): always striped with white, always small.

**The Gloss Not Glitter Rule.** Shine is a smooth highlight (a gradient or an inset light), as on a glass bauble or a polished berry. No sparkle textures, no glitter, no shimmer animation.

## Typography

**Display Font:** Brygada 1918 (with Georgia), weights 500–700, self-hosted
**Body Font:** Atkinson Hyperlegible Next (with the system sans), weights 400–700, self-hosted

**Character:** a warm, slightly old-fashioned Czech-friendly serif for the few big words, and a very legible sans built for low vision for everything people read or tap. Both are loaded with Czech accents (latin-ext).

### Hierarchy
- **Display** (700, 36px, 1.08): screen titles ("Souboj cukroví 2026", "Hotovo!"), centred and balanced.
- **Headline** (700, 27px, 1.15): the duel question.
- **Name display** (700, 32px, 1.15): a person's name on the twin and opposite cards, standing alone on its own line.
- **Title** (700, 24px): section heading ("Celkové pořadí").
- **Card name** (700, 21px, 1.2, sans): cookie names written on the paper under each cookie, and button labels.
- **Nebo** (700 italic, 23px, 1.1, serif): the word "nebo" between the duel cards, in ink. The only italic in the app (a self-hosted latin-only italic file).
- **Body** (400, 19px, 1.5): intro text. Fields use 20px; secondary notes 15–17px. Nothing below 15px.
- **Label** (700, 17px): duel count, toggle, card labels.

### Named Rules
**The Lining Figures Rule.** Numbers are always regular lining and equal-width (counts, medals, places, percentages). Brygada defaults to old-style figures, so this setting has to come after any font shorthand that would reset it.

**The Names Stand Alone Rule.** A person's name always gets its own line, never sits inside a sentence (Czech grammar would change its ending).

## Layout

One column, at most 520px wide on phones, padded 16px at the sides (14px at the top), with the safe area added at the bottom. Every screen is a single vertical stack, with no navigation.

- **Duel:** count, full-width twig, question, then two paper-scrap cards that split the remaining height (cut-out on top, name below). A card is never flatter than about 1.8:1 (2:1 on short screens). "nebo" is written in the gap between the cards; the question keeps 16px below it so the first card's tape never touches it. The undo link sits below the cards, where the thumb reaches.
- **Results:** ripe twig, title, toggle, podium (a real three-tier podium, 2 | 1 | 3, max 440px wide: tiers 100/74/54px tall on one floor, drawn as a quick ink sketch (see Podium sketch), each cookie cut-out standing on its tier, sized by its visible area (not its box) so 1st always looks biggest: 2nd at 80 %, 3rd at 72 % of the winner's size, shared places the same size (owner 2026-12-22); names under the podium, 18px for #1, 15px for the others), 24px of air, then twin card and opposite card (12px apart; **Moje pořadí only**: they compare *your* ranking, owner 2026-12-22), then "Celkové pořadí": all 14 cookies (the podium three included, their numbers on small gold #ecd593, silver #cfd7dc and bronze #e8bf9e circles) on one white sheet (16px radius, soft shadow) with 1px hairlines between the rows: a list, not a stack of buttons. Rows: number, 42px paper thumbnail, name 18px semi-bold. Family view only: a "Srovnání s loňskem" switch (right-aligned under the heading, 46×28px, dark ink when on, off by default) reveals a second line per row with chart marks against last year: drawn triangle + number, green #2d6a45 "▲ +2", red #a3202c "▼ −1", muted "=" or "novinka" (direction and sign carry the meaning, not only the colour). The last place is always marked: row tinted #f8eeee, "Hrozí vyřazení" in deep berry #9c1623 with a small bitten-cookie icon (a warning sign read as an error); on the last row the tint runs to the sheet's rounded bottom edge. When the family ranking can't load, no empty sheet is drawn. The tiers carry the drawn place numbers and never move; switching Moje/Rodinné slides only the cookies onto their new tier.
- **Keksář:** "Zpět" link at top left, title, lead, gluten line, the filter chips (wrapping, centred), then one compact entry per cookie in Czech alphabetical order, separated by a hairline: the name in 22px Brygada and the mint marks across the full width; then a small square tilted paper scrap (112px, 150px on wide screens) with a short strip of tape, and the description (17px) in its own column beside it, never wrapping under the photo (owner, 2026-12-19: a few words wrapping under the photo looked broken; with the name on top, photo and description come out about the same height). About two entries per phone screen (owner, 2026-12-19: scrolling and the filters are the only navigation, so keep it short). Lead: "Všech 14 druhů cukroví napečených na Vánoce 2026" (room for older years later). A white "Zpět" slab closes the page. The column stays 560px wide on wide screens.
- **Short screens** (height up to 620px): smaller question and "nebo", slimmer tape, tighter padding, so the cards keep their space without scrolling.
- **Wide screens** (from 700px): the column widens to 860px, the cards sit side by side at 4:3, and the count and twig are centred at 560px. The Keksář and the results stay a 560px column.

## Elevation & Depth

Light and physical: objects sit on a table. Shadows are soft, double-layered and tinted eucalyptus (never black), and red objects get a red-tinted shadow. Depth only ever says "this is a thing you can hold or tap".

### Shadow Vocabulary
- **Paper scrap** (`0 2px 3px rgba(30,52,40,.14), 0 10px 20px rgba(30,52,40,.12)`): duel cards; the podium tiers use a softer version.
- **Cut-out** (`drop-shadow(0 6px 7px rgba(70,40,15,.28))`, warm brown): the cookie photo lying on its paper; smaller on thumbnails.
- **Berry lift** (`0 2px 3px rgba(110,15,25,.25), 0 8px 18px rgba(196,31,46,.22)`): the main button; the picked card gets a 4px berry outline plus a red-tinted lift.
- **Small object** (`0 2px 5px rgba(30,52,40,.2–.28)`): medals, novinka pill.
- **Dropdown** (`0 2px 4px rgba(30,52,40,.1), 0 10px 26px rgba(30,52,40,.16)`): name suggestions.

### Named Rules
**The Tinted Shadow Rule.** Shadows take the colour of what casts them (eucalyptus or berry), never neutral black or grey.

## Shapes

Two families. Interface parts are soft and rounded (20px for the twin cards, 18px for buttons, 16px for the field, 14px for list rows and the toggle). Collage parts are paper: barely rounded (6px scraps, 5px thumbnails), set slightly crooked (duel cards −1.3° and +1.1°; the podium tiers stand straight) with the CSS `rotate` property so `transform` stays free for tap feedback and sliding. Washi tape is a straight-edged 86×24px strip, rotated a few degrees, overlapping the top edge by 11px (centred on the first card, near the right corner on the second). Berries and medals are perfect circles; leaves are small ellipses. The novinka pill is fully round.

## Components

### Buttons
- **Primary:** full-width berry-red slab, white 21px bold label, 18px padding, berry lift shadow. Hover darkens to deep berry; press shrinks to 98%. Disabled: frost green-grey with muted text, no shadow.
- **Secondary:** white with a 2px ink inset outline; hover goes faintly green.
- **Already voted:** when a typed name has voted before, "Jdeme na to!" steps aside for a bold 19px question "Tohle jméno už hlasovalo. Jsi to ty?" with a primary "Ano, ukaž výsledky" and a secondary "Ne, jsem někdo jiný"; the keyboard closes and both answers scroll into view.
- **Next voter link:** "Hlasuje někdo další?" at the very end of the results, styled exactly like the undo link (quiet, never a slab); shown only once this phone's vote is safely sent.
- **Undo link:** muted bold text with a soft underline and a drawn back-arrow, at least 44px tall, hidden (keeps its space) when there is nothing to undo.

### Inputs / Fields
- **Name field:** white, 16px radius, 2px sage border `#789482` (3.3:1 on white, enough for a field outline), 20px text, red caret. Focus turns the border ink. Suggestions open in a white floating list with 19px rows.

### Toggle
A two-way switch on a frost-line track; the active half is a raised white pill with ink text, the other half muted.

### Cards / Containers
- **Duel card:** a tinted paper scrap with a strip of striped tape; the cut-out photo fills the upper part (`object-fit: contain`, never cropped) and the name is written below it in ink, centred. A cookie without a photo yet shows a drawn star cookie in the same place. "Letošní novinka" is a mint pill in the top-left corner. Picked: straightens up, grows to 102%, gets a 4px berry-red outline. The other card fades to 40%.
- **Twin card:** matte mint, centred: label, big serif name, "shoda X %". **Opposite card:** the same in white.
- **Family score:** under each name in Celkové pořadí, an 8px rounded bar (#5f8a72 on the hairline colour, never berry red) and a bold whole percentage on the right.
- **Unfolding text button:** the underlined text button plus a chevron that flips when open ("Zobrazit kompletní srovnání", "Jak se to počítá?"). The chevron means "opens here"; links that leave the page have none.
- **Rank row:** white, 54px minimum, position number in serif, 46px paper-scrap thumbnail with the cut-out, bold name.

### Ripening Twig (signature)
A drawn eucalyptus twig with one berry per duel: unripe berries are white with a sage outline, ripe ones berry red with a white highlight. Each vote pops the next berry (scales up and settles, 0.5s). The twig is as wide as its berry count. Welcome shows a short fully ripe sprig (9 berries); results are crowned by the full ripe twig of 21.

### "Nebo"
Just the word, written in italic Brygada in ink between the two scraps, with no badge or ornament. The owner chose it over a red berry (read as a "no entry" sign), a label, a gift tag and sprigs (which competed with the twig and the tape): the written word says plainly what to do.

### Photos
Cut-out PNGs with transparent backgrounds in `photos/`, ideally about 800px on the long side with the cookie filling the frame. They are shown whole (`contain`) on the paper with a warm drop shadow, and preloaded on start.

### Podium sketch
The podium is drawn by hand, like a quick sketch in a scrapbook (owner 2026-12-19, from a doodle reference; similar, not identical). Ink lines in eucalyptus ink #24392f, 2.4px, round caps, slightly wobbly and overshooting the corners; the floor is one long wobbly line a little wider than the podium. Tiers 2 and 3 have a small receding lid (pale #f3f7f4) the cookie stands on; tier 1 is a plain front. Each tier is washed a little off its outline in soft gold #ecd593, silver #cfd7dc or bronze #e8bf9e (by place, so a shared 1st is two gold tiers), with its number drawn in ink (no font, no medal discs, no bow). Three small ta-da strokes sit right above the winning cookie, whatever its height. No other strokes or sparkles. Paths are fixed, so nothing jitters when the results re-render.

### Celebration
On reaching results, about 32 small gloss-chrome six-point stars and red berries drift down behind the content (never over it), then remove themselves.

### Motion
Calm and quick, easing `cubic-bezier(.2,.8,.2,1)`: screens fade up 6px, each new duel pair fades in from 6px below (0.2s), the berry pops, cards press and grow, and switching "Moje / Rodinné" slides each cookie to its new place. With reduced motion turned on, the celebration, screen fade, card fade-in, berry pop and reranking slide are all switched off.

### Keksář (cookie book)
A 4th screen, also reachable as `#keksar`. Reached from a quiet "Listovat Keksářem" link under "Jdeme na to!" (styled like the undo link, so Start stays the only slab on the welcome screen), a white secondary "Listovat Keksářem" slab after the results list, and by tapping any cookie on the podium or in the list (jumps to its entry; smooth scroll, instant with reduced motion). The phone's back button and "Zpět" return to the screen you came from, results at the same scroll.
- **Filter chips:** white pills with a 2px ink outline, 17px bold, at least 44px tall. Four: "S alkoholem", "Bez mouky", "S čokoládou", "Novinky" (from `isNew`; two rows of two on a phone). One at a time; the active chip is berry red with white text (red = your choice), tap it again to show all. A muted count line follows: "S alkoholem: 3 ze 14". Chips stay hidden until every cookie has been checked for marks.
- **Marks:** matte mint pills, 14px bold ink ("Letošní novinka", "obsahuje alkohol", "bez mouky", "s čokoládou"), right under the name, so a parent sees them without filtering. No nuts mark: every cookie has nuts, which the line at the top says once.
- **Ingredients:** plain text, 16px, in muted #46604f (secondary information, quieter than name and description, ≈5:1; owner 2026-12-19), always its own paragraph under photo and description, starting with a bold muted "Složení:". Never pills: pills there looked like the tappable filters (owner). Missing description reads "Popis brzy doplním."

### Quiet notes
Calm muted 16px centred lines carry every waiting or failure state, never an alarm colour: "Tvůj hlas se zatím neodeslal – zkusím to znovu, až bude signál." under the thanks, "Rodinné pořadí se teď nepodařilo načíst." in the family view. The twin and opposite cards never shrink to a line: with too few voters they keep their full size and show a muted "?" for the name and when it will appear.

## Do's and Don'ts

### Do:
- **Do** keep berry red for choice and action only (One Berry Rule).
- **Do** show every cookie as a whole cut-out on its own tinted paper scrap, taped down and a little crooked.
- **Do** show progress and completion with the berry twig, not bars or percentages.
- **Do** use chrome as a smooth silver gradient with a highlight band, and mint as a flat matte fill.
- **Do** keep text at 15px or larger (most 17–21px), tap targets at 44px or larger, and figures lining.
- **Do** keep decorations behind content and out of the photos' way.

### Don't:
- **Don't** use glitter, sparkle textures or shimmer; gloss only.
- **Don't** use Santa, reindeer or candy canes; red-and-white stripes stay a small accent (like the washi tape), never a large fill or a cane.
- **Don't** go dark or moody, or childish and kitsch.
- **Don't** use neutral black or grey shadows.
- **Don't** put a badge, berry or other ornament behind "nebo"; it stays a written word.
- **Don't** put a person's name inside a sentence.
