# Mega Pizza Tamanghasset — menu site

Static electronic menu with **call-to-order**: no cart, no WhatsApp, no photos.
**4 fully separate languages** (English, French, Spanish, Arabic) — no runtime
translation, no shared strings: each `js/data.<lang>.js` is an independently
authored pack.

63 items in 5 sections / 10 categories, prices exactly as printed on the
restaurant's PDF menu. The only ordering control is a floating button that
opens a sheet with the restaurant's three phone numbers — tap one to dial.

## Preview

Open `index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server 8080
# → http://localhost:8080
```

The splash (welcome + language buttons + one entry card) shows on every fresh
tab. Add `?splash=0` to skip it, `?lang=fr` to force a language.

## Files to edit

| What | File |
|---|---|
| **Prices, item names, descriptions** (any language) | `tools/pack_<en\|fr\|es\|ar>.json` → run `python tools/build.py` |
| **Hours, phones, email, social links, map** | `tools/skeleton.json` (`restaurant` block) → run `python tools/build.py` |
| **UI wording** (buttons, section titles…) | `tools/pack_<lang>.json` → `build.py` |
| Colors / layout / fonts | `css/styles.css` (tokens at the top) |
| Page structure (splash markup, sections, call sheet) | `index.html` |
| Call sheet, splash, search, scroll-spy, header auto-hide | `js/app.js` |
| Bottom quick-jump bar (labels) | `tools/pack_<lang>.json` → `jumpLoc`, `jumpTop` → `build.py` |

`build.py` validates every pack (nothing empty, ids intact, key parity across
the four languages) and only then rewrites the four `js/data.*.js` files.
Exit code 0 = safe to ship.

## Pipeline (tools/)

```
the PDF menu (Downloads/Mega_Pizza_Tamanrasset_Menu.pdf) ← source of truth
tools/make_skeleton.py    ← structure transcribed from the PDF
tools/skeleton.json       ← ids, sections, prices, restaurant block
tools/pack_<lang>.json    ← hand-authored language packs (EDIT THESE)
tools/build.py            ← validates + emits js/data.<lang>.js
```

- `make_templates.py` — re-creates pack templates (**merge-safe**: never wipes
  filled values; use after adding new ids/UI keys to `make_skeleton.py`).
- Run order after a menu change: `make_skeleton.py` → `make_templates.py` →
  `build.py`.

## Restaurant block (skeleton.json)

- Phones: `+213657580460`, `+213657588960`, `+213657587760` — all three are
  used for `tel:` links (contact cards, footer, call sheet). There is **no
  WhatsApp number anywhere on the site**.
- Email: `megapizza.tamanghasset@gmail.com`
- Hours: Mon–Thu, Sat, Sun **11:30 – 00:00 (midnight)** · **Fri 16:00–23:30**
- Facebook / Instagram links as provided.
- Map: `https://maps.app.goo.gl/Jmvxi15458SwuRvGA` (coords 22.792492, 5.525557).

## Header nav + search

The header row is **brand · ⋮ More · Language** — no cart button, no view
switch. **⋮ More** (`#moreToggle` / `#moreMenu`) opens a dropdown:

| Entry | goes to | label key |
|---|---|---|
| 🔍 Search | scrolls to + focuses `#searchInput` | `navSearchLabel` |
| 📍 Location | `#location` | `mapEyebrow` |
| ✉ Contact us | `#contact` | `navContact` |
| 🕐 Opening hours | `#hours` (the block inside the location panel) | `hoursEyebrow` |

The button is icon-only below 768 px and labeled from 768 px up. **The wordmark
shows at every width.** Below 500 px the logo drops to 36 px (32 px below
360 px), the name drops to 14 px (12 px below 360 px) and may wrap to two
lines, and the tagline is dropped — the header still measures 67 px. The
narrow-screen rules for `.icon-btn` are declared *after* the base `.icon-btn`
rule, otherwise the base `min-width: 44px` wins and the name loses its room.

**Search lives in the hero**, directly under the CTA, always visible — there is
no toggle. It filters all 63 items live and indexes **name + description +
note + category name + section title**, so typing "tacos" or "pizza" finds the
whole group even though the tacos are named "Chicken", "Merguez" … Search
force-opens every category with a hit (`syncCatOpen("open")`) and restores the
responsive default when the query is cleared; a query with no hits shows the
localized `#noResults` block.

## One presentation, one ordering control

There is **a single view**: one list of cards (`.section-block` >
`.cat-block` > `.grid` > `article.card`), one rail, one search. The splash has
**one entry** (`#splashMenu` — "Browse the menu"); there is no `?view=` URL
parameter, no `sessionStorage` view key and no `body.view-menu` class.

**Call to order** is the only ordering affordance:

- `#callFab` — a fixed red pill (phone icon + `callBtn` label) pinned
  bottom-right on every screen. `bottom: 76px` up to 1023 px so it clears the
  quick-jump bar, `24px` from 1024 px up where the jump bar is gone.
- Tapping it opens `#callSheet` — a bottom sheet (`.call-sheet`, animated with
  `visibility` so it slides both ways) listing the three numbers, each a
  `tel:` link with a formatted label (`+213 657 580 460`). Alternating
  black/red icon circles, a chevron that flips in RTL.
- The sheet is a real dialog: `aria-modal`, focus moves to the close button,
  **Escape** or a tap on `#overlay` closes it, and picking a number closes the
  sheet as the dialer opens. Body scroll is locked while it is open.
- The numbers are rendered `dir="ltr"`: in an RTL paragraph the spaces between
  digit groups resolve to the paragraph direction and would reverse the group
  order ("460 580 657 213+"). `[dir="rtl"] .call-sheet__txt b` re-aligns the
  LTR run to the right edge so it still sits under its label.

There is no cart, no add-to-cart, no size-selection buttons: prices (or the
full `L / XL / XXL / XXXL` table) are printed read-only on each card.

**Auto-hide.** The header *and* the category rail slide away while scrolling
down and return on scrolling up (`.is-hidden`, 280 ms). They move as one unit:
the rail is sticky at `top: var(--header-h)`, so hiding only the header would
strand the rail over a 64 px gap. Three details worth keeping:

- Direction comes from a **150 ms position sampler**, not from scroll events.
  Scroll events can arrive long after the page has already moved, and
  comparing against a stale `lastScrollY` decided the wrong direction — the
  bars stayed hidden after an *upward* scroll.
- Any jump (`jumpTo()`) reveals the bars first, then **owns the chrome until
  the position has been stable for 350 ms** (`watchJumpSettle()`). A fixed
  timeout expired while a long smooth scroll was still in flight, re-hiding
  the bars and stranding the section under a 132 px hole.
- `headerOffset()` still reads `offsetHeight`, which a transform does not
  change, so chip and jump targets keep landing at exactly
  `header + rail + 8` (= 132 px) whether the bars are showing or not.

## Short menu on phones

1. **Collapsible categories.** Every category header is one `<button>`
   (`.cat-toggle` inside the `<h3>`) with `aria-expanded` + `aria-controls`.
   Below `1024px` all 10 categories start **collapsed**; at `≥1024px` they
   start **expanded** and the yellow chevron only appears on hover/focus.
   - `renderSections()` builds the toggle, `setCatOpen()` / `syncCatOpen()`
     own the state, and a `resize` listener re-defaults when the breakpoint is
     crossed (`js/app.js`).
   - **Rail chip jumps** call `setCatOpen(target, true)` *before* measuring
     `getBoundingClientRect()`, otherwise the target would be measured
     collapsed.

2. **Quick-jump bar** (`#jumpBar`, bottom fixed, `z-index: 60`): Menu · Map ·
   Contact · Top — four pills, deliberately unchanged. Shown only `≤1023px`,
   where it replaces `.to-top` (hidden at the same breakpoint). The call FAB
   clears it with its own `bottom` offset rather than by lifting the bar.
   Labels reuse `navMenu` / `jumpLoc` / `navContact` plus the `jumpTop` key.

Section anchors carry `scroll-margin-top` so the sticky header + category
rail never cover the heading a jump lands on.

## Footer

`#footRights` (© line) and the price note come from `footRights` /
`footPrice`. The credit row is a **plain "Created by" label**
(`footCredit`) — no link, no button.

## Checks

```sh
python3 check_code.py .
```

Tag balance, broken local links, missing ids, JS syntax, CSS variables,
duplicate data ids — must exit 0.

`check_code.py` only requires `<meta charset>` in files that actually have an
`<html>` element. `google063aa6cdd70d56b2.html` is a Google site-verification
stub — plain text, one line — and must keep those exact bytes, so it is
skipped rather than rewritten.

## Past bugfixes

- [`BUGFIX-rtl-overflow.md`](BUGFIX-rtl-overflow.md) — switching to/from Arabic
  shifted the page sideways. Cause: `.skip-link { left: -9999px }` counted as
  scrollable overflow in RTL, widening the document to ~10,000px. Fixed with the
  clip technique. **Don't reintroduce large negative offsets to hide elements** —
  they break in RTL.
- **Map panel forced a 19px horizontal scroll in French at 320px.** `.two-col`
  had no explicit columns, so the implicit track floored at the items'
  min-content — and the map `<iframe>` is a replaced element with a ~300px
  intrinsic width. The track measured 308px inside a 273px column. Fixed with
  `grid-template-columns: minmax(0, 1fr)` and `min-width: 0` on the children.
  **Grid/flex children holding an iframe need `min-width: 0`.**
- **Opening hours forced a 2px horizontal scroll in French at 320px.** Same
  class of bug: `.hours` was `display:grid` with no explicit column, so the
  implicit track floored at the "Aujourd'hui / Dimanche / 07:30 – 23:30"
  row's min-content and every row ended 42px past the panel. Fixed with
  `grid-template-columns: minmax(0, 1fr)` on `.hours` plus `flex-wrap: wrap`
  on `.hours__row`, so a long day name drops a line instead of widening the
  page. **Default grid/flex tracks floor at min-content — always pin them.**
- **Phone numbers read backwards in Arabic.** In an RTL paragraph the spaces
  between digit groups are neutral and resolve to the paragraph direction, so
  `+213 657 580 460` rendered as `460 580 657 213+`. Fixed by marking the
  number `dir="ltr"` (isolating the run) and re-aligning it in RTL.
  **Anything with an internal left-to-right order — phone numbers, codes,
  dates — needs `dir="ltr"` in RTL text.**

## Deploy

Upload the folder as-is to any static host (Netlify, GitHub Pages, cPanel…).
After deploying, update the URL in `sitemap.xml` and regenerate the QR/OG tags
with the real domain.
