# Texty v aplikaci (copy sheet)

All the text a visitor can see in the app, ordered the way they meet it.
Each line has a number, so feedback can be as short as "#12 → Nová verze".

**How to suggest changes:** write your version on the `→` line under a text
(leave it empty if the text is fine), or just send the numbers in chat.

**Voice (owner, 2026-12-20):** neutral. The app never speaks as "I"
(no "ukážu", "zkusím", "doplním"); it still addresses the visitor as "ty".
Items 3, 22 and 47 had an "I", so they already have a proposal.

Cookie names and the Keksář descriptions/ingredients are not listed here: they
are your own texts, so change them only if you want to.

---

## 1. Úvodní obrazovka (welcome)

1. **Page title** (browser tab, link preview in chats): Souboj cukroví 2026
   →
2. **Heading:** Souboj cukroví 2026
   →
3. **Intro:** Ukážu ti vždy dvě cukroví a ty klepneš na to, které ti chutná víc.
   **Žádné „obě jsou dobré“** – musíš si vybrat!
   → *Owner (2026-12-20, settled):* Které cukroví vzejde ze série duelů jako vítěz?
     *(smaller, quieter line under it)* Žádné „obě jsou dobré“ – musíš si vybrat!
4. **Label above the name box:** Jak ti říkají?
   →
5. **Grey text inside the empty name box:** Tvoje jméno
   →
6. **Small greeting** under the box, when the typed name is on the family list: Ahoj!
   →
7. **Main button:** Jdeme na to!
   →
8. **Main button while checking the name** (a split second): Moment…
   →
9. **Quiet link at the bottom:** Listovat Keksářem
   →

### When the name has already voted

10. **Question:** Tohle jméno už hlasovalo. Jsi to ty?
    →
11. **Button (yes):** Ano, ukaž výsledky
    →
12. **Button (no):** Ne, jsem někdo jiný
    →
13. **Hint after tapping "no"** (under the name box): Přidej ke jménu něco navíc, třeba příjmení.
    →

## 2. Souboj (duels)

14. **Counter above the twig:** Souboj 1 z 21 (… up to 21 z 21)
    →
15. **Question above the cards:** Které ti chutná víc?
    →
16. **Word between the two cards:** nebo
    →
17. **Badge on a new cookie's card:** Letošní novinka
    →
18. **Link under the cards:** Vrátit poslední volbu
    →
19. **Counter during the Finále** (surprise extra duels): Finále · o stupně vítězů
    →

## 3. Výsledky (results)

20. **Heading:** Hotovo!
    →
21. **Under the heading:** Díky za hlasování!
    →
22. **Note when the vote couldn't be sent** (no signal): Tvůj hlas se zatím neodeslal – zkusím to znovu, až bude signál.
    → *Owner (2026-12-20, settled):* Hlasování se nepodařilo odeslat, zkontroluj připojení a zkus to znovu.
      \+ a quiet **"Zkusit znovu"** button under it (shows "Odesílá se…" while sending; auto-retry stays)
23. **Switch, left:** Moje pořadí
    →
24. **Switch, right:** Rodinné pořadí
    → *Owner (2026-12-20, settled):* Celkové pořadí (not everyone voting is family)

### Family view only

25. **Number of voters:** Počet hlasujících: 5
    →
26. **While loading:** Načítám rodinné pořadí…
    → *Claude's proposal (neutral voice + rename):* Načítá se celkové pořadí…
27. **When it can't load** (no internet / database asleep): Rodinné pořadí se teď nepodařilo načíst.
    → *Owner (2026-12-20, settled):* Celkové pořadí se nepodařilo načíst, zkontroluj připojení a zkus to znovu.
      \+ the same quiet **"Zkusit znovu"** button as #22 (shows "Načítá se…" while loading)

### Taste twin and opposite

28. **Twin card label:** Tvoje chuťové dvojče
    *(then the person's name on its own line)*
    →
29. **Twin match:** shoda 87 %
    →
30. **Opposite card label:** Tvůj chuťový protipól
    →
31. **Opposite match:** shoda jen 23 %
    →
32. **Waiting cards** (too few voters: the same card with a **?** for the name)
    → *Owner (2026-12-22, settled):* twin card: Ukáže se, až bude hlasovat někdo další.
      opposite card: Ukáže se, až bude hlasovat víc lidí.

### The full list

33. **Heading above the list:** Celkové pořadí
    → *Owner (2026-12-20, settled):* Kompletní pořadí (under both tabs)
34. **Switch (family view only):** Srovnání s loňskem
    →
35. **Mark for a cookie that is new this year** (when the switch is on): novinka
    →
36. **Mark for the last place** (family view): Hrozí vyřazení
    →
37. **Button under the list:** Listovat Keksářem
    →
38. **Link at the very bottom** (shared phone): Hlasuje někdo další?
    →

## 4. Keksář (cookie book)

39. **Back link at the top:** Zpět
    →
40. **Heading:** Keksář
    →
41. **Intro:** Všech 14 druhů cukroví napečených na Vánoce 2026
    →
42. **Two lines in a note:** Všechno je pečené z bezlepkové mouky. / Všechno cukroví obsahuje ořechy.
    →
43. **Filter buttons:** S alkoholem · Bez mouky · S čokoládou · Novinky
    →
44. **Count after picking a filter:** S alkoholem: 8 ze 14
    →
45. **Marks under a cookie's name:** obsahuje alkohol · bez mouky · s čokoládou · Letošní novinka
    →
46. **Label before ingredients:** Složení:
    →
47. **If a cookie had no description** (none left now, just in case): Popis brzy doplním.
    → *Owner (2026-12-20, settled):* Popis bude brzy doplněn.
48. **Button at the bottom:** Zpět
    →

## Only for screen readers (read aloud for blind users, never shown)

49. **Before each podium cookie:** 1. místo: / 2. místo: / 3. místo:
    →
50. **Name of the filter group:** Ukázat jen cukroví
    →

## 5. New texts: Keksář as the home page (sketched 2026-12-20)

51. **Top banner** (very top of the page, only for people who haven't voted): Souboj cukroví 2026 / Hlasování je otevřené! + button **Zapojit se**
    →
52. **Top banner for someone who stopped halfway:** Souboj cukroví 2026 / Hlasování máš rozdělané. + button **Pokračovat**
    →
53. **Two page tabs at the top of the book and the results:** Keksář · Výsledky
    →
54. **Results page, not voted yet:** Tvoje pořadí se ukáže, až odhlasuješ.
    →
55. **Results page, not voted yet (second line):** Celkové pořadí vidí jen ti, kdo hlasovali.
    →
56. **Results page, not voted yet (button):** Zapojit se
    →

## 6. New texts: family score and full comparison (settled 2026-12-26)

57. **Under the twin and opposite cards (Moje pořadí):** Zobrazit kompletní srovnání / Skrýt kompletní srovnání
58. **Above the list (Celkové pořadí):** Procenta ukazují, kolik duelů by cukroví vyhrálo, kdyby se utkalo se všemi ostatními.
59. **Unfolds the explanation:** Jak se to počítá?
60. **Explanation:** Každé cukroví dostalo v duelech jiné soupeře a některé mělo těžší los. Nestačí proto spočítat výhry, záleží i na tom, proti komu byly. Ze všech duelů se vypočítá síla každého cukroví a z ní podíl duelů, které by vyhrálo, kdyby se se všemi ostatními utkalo stejně často. Průměr je vždy 50 %.
61. **Explanation, last line:** Pro fajnšmekry: Bradleyho–Terryho model (anglicky), blízký příbuzný šachového Ela (česky).
