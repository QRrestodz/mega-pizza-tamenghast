# Mega Pizza Tamanghasset — menu site

Static electronic menu + WhatsApp ordering. **4 fully separate languages**
(English, French, Spanish, Arabic) — no runtime translation, no shared strings:
each `js/data.<lang>.js` is an independently authored pack.

## Preview

Open `index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server 8080
# → http://localhost:8080
```

The splash (welcome + language buttons + **two entry choices**) shows on every
fresh tab. Add `?splash=0` to skip it, `?lang=fr` to force a language,
`?view=menu` / `?view=order` to force a presentation (see below).

## Files to edit

| What | File |
|---|---|
| **Prices, item names, descriptions** (any language) | `tools/pack_<en\|fr\|es\|ar>.json` → run `python tools/build.py` |
| **Hours, phones, email, social links, map, WhatsApp number** | `tools/skeleton.json` (`restaurant` block) → run `python tools/build.py` |
| **UI wording** (buttons, section titles…) | `tools/pack_<lang>.json` → `build.py` |
| Colors / layout / fonts | `css/styles.css` (tokens at the top) |
| Page structure (splash text markup, sections) | `index.html` |
| Cart, checkout, search, scroll-spy, view switch | `js/app.js` |
| Food illustrations in the picture menu | `js/art.js` (pure code, 4 brand colors) |
| Bottom quick-jump bar (labels) | `tools/pack_<lang>.json` → `jumpLoc`, `jumpTop` → `build.py` |
| Footer "Created by" label | `tools/pack_<lang>.json` → `footCredit` → `build.py` (the number itself is hard-coded in `index.html`) |

`build.py` validates every pack (nothing empty, ids intact) and only then
rewrites the four `js/data.*.js` files. Exit code 0 = safe to ship.

## Pipeline (tools/)

```
tools/menu_list.xlsx        ← source of truth for the menu
tools/source_items.json     ← make_skeleton.py   (extract)
tools/skeleton.json         ← ids, sections, prices, restaurant block
tools/pack_<lang>.json      ← hand-authored language packs (EDIT THESE)
tools/build.py              ← validates + emits js/data.<lang>.js
```

- `make_templates.py` — re-creates pack templates (**merge-safe**: never wipes
  filled values; use after adding new UI keys to `make_skeleton.py`).
- `add_extra_ui.py` — fills late-added UI keys per language.

## Restaurant block (skeleton.json)

- WhatsApp orders: `+213 657 580 460` (`whatsapp`, no `+`)
- Phones: `+213657580460`, `+213657588960`, `+213657587760`
- Email: `megapizza.tamanghasset@gmail.com`
- Hours: Mon–Thu, Sat, Sun 07:30–23:30 · **Fri 16:00–23:30**
- Facebook / Instagram links as provided.

## Header nav + search

The header row is **brand · ⋮ More · Language · Cart**. The two link tags that
used to sit here are gone — everything they pointed at now lives behind one
three-dot button.

**⋮ More** (`#moreToggle` / `#moreMenu`) opens a dropdown whose **first entry
is the view switch** (`#moreView` — it always shows the view you would switch
*to*), followed by four entries:

| Entry | goes to | label key |
|---|---|---|
| 🖼 / 🛒 switch view | `setView(targetView())` | `viewToMenu` / `viewToOrder` |
| 🔍 Search | scrolls to + focuses `#searchInput` | `navSearchLabel` |
| 📍 Location | `#location` | `mapEyebrow` |
| ✉ Contact us | `#contact` | `navContact` |
| 🕐 Opening hours | `#hours` (the block inside the location panel) | `hoursEyebrow` |

The button is icon-only below 768 px and labeled from 768 px up, exactly like
Language/Cart. **The wordmark shows at every width.** The row now holds three
44 px buttons instead of five, so there is room for it: below 500 px the logo
drops to 36 px (32 px below 360 px), the name drops to 14 px (12 px below
360 px) and may wrap to two lines, and the tagline is dropped — the header
still measures 67 px. The narrow-screen rules for `.icon-btn` are declared
*after* the base `.icon-btn` rule, otherwise the base `min-width: 44px` wins
and the name loses its room. `navMore` is the only new UI key
(`More` / `Plus` / `Más` / `المزيد`).

**Search moved into the hero.** The text bar sits directly under the view
switch (which sits under the two CTAs: "Browse the menu" / "Order on
WhatsApp") and is always visible — there is no toggle any more. It filters all
332 items live; ⋮ → Search scrolls back to it and focuses it.

## Two presentations of the same menu

The site is **one page with a view switch**, not two pages: one pack of data
(332 items), one cart, one search, one language system. The splash offers the
choice, and you can change your mind at any time.

| | `view=order` (default) | `view=menu` |
|---|---|---|
| what it is | **أطلب / Order** — the ordering list | **قائمة الطعام / Gallery** — a picture gallery |
| cards | `.card` rows: sizes pills, **+ Add** button | `.gcard`: illustration tile, price + sizes as text |
| cart | yes — cart button, cart bar, drawer | **browse only** — cart button and cart bar are `display:none` |
| categories | collapsible (phone) / expanded (desktop) | **always open** (`.gcat`, `data-open="true"`) |

Both render from the same DOM contract — `.section-block` >
`.cat-block.gcat` (`id="cat-<id>"`, `data-cat`) > `.grid.ggrid` >
`article.card.gcard` (`id="item-<id>"`, `data-search`) — so the rail chips,
the scroll-spy and `runSearch()` work unchanged in either view.

**Where the switch lives (three places, deliberately not the header):**

1. `#splashMenu` / `#splashOrder` — the two big `.splash__choice` cards.
   Splash is `display:flex; align-items:flex-start` + `.splash__inner{margin:auto}`
   so a chooser taller than a short laptop viewport starts at the top and
   scrolls instead of clipping both ends (`@media (max-height:780px)` tightens
   it so both choices fit without scrolling).
2. `.view-switch#viewSwitch` in the hero, between the CTAs and the search bar
   (`#viewMenuBtn` / `#viewOrderBtn`, `aria-pressed`).
3. `#moreView`, first entry of the ⋮ menu.

The header was left alone on purpose — a fourth icon button squeezes the
wordmark, a bug already fixed once. The bottom jump bar was left alone too
(4 pills at 320 px is already tight).

**State:** `?view=` is written back with `history.replaceState`, so a copied
link reopens the same view; the fallback is `sessionStorage["mpizza:view"]`,
then `order`. `detectView()` runs first thing in `boot()`, before the first
render, so the body class `view-menu` is already right when paint happens.

**Art:** `js/art.js` exposes `window.MP_ART.forCategory(catId, secId, i)` and
`forSection(secId, i)` returning an inline `<svg>` string from ~30 primitives
(pizza round/slice, taco, fries, crepe cone, waffles, milkshake, teacup…),
cycled per index so neighbouring cards differ. Tiles are solid `var(--black)`
with a red bottom border — yellow/red/white shapes read at full contrast, and
stroke-only shapes are drawn white for that reason. Nothing is downloaded:
there are no food photos on this site by design (5 images total: logo + 4
info screenshots).

**Gallery is browse-only.** `renderGCard()` never emits an add button, and
`renderCart()` gates both `.cart-bar.is-visible` *and* `body.has-cart` on
`view === "order"` — which is what keeps the jump bar, the toast and the
footer padding resolving correctly without a single `body.view-menu`
override rule.

The 6 new UI keys (`splashMenu`, `splashMenuSub`, `splashOrder`,
`splashOrderSub`, `viewToMenu`, `viewToOrder`) replaced `splashEnter`:
**85 `ui` keys per pack**.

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

The Reviews section was removed entirely (`#reviews`, its form,
`js/reviews.js`, the `.review-*` CSS and the `rev*` / `navReviews` keys).

## Short menu on phones

The full menu (332 items / 40 categories) is ~30,000 px tall on a phone. Two
changes keep the scroll short:

1. **Collapsible categories.** Every category header is one `<button>`
   (`.cat-toggle` inside the `<h3>`) with `aria-expanded` + `aria-controls`.
   Below `1024px` all 40 categories start **collapsed** (page ≈ 7,000 px instead
   of ≈ 30,000 px); at `≥1024px` they start **expanded** and the yellow chevron
   only appears on hover/focus, so the desktop look is unchanged.
   - `renderSections()` builds the toggle, `setCatOpen()` / `syncCatOpen()`
     own the state, and a `resize` listener re-defaults when the breakpoint is
     crossed (`js/app.js`).
   - **Search** force-opens every category with a hit (`syncCatOpen("open")`)
     and restores the responsive default when the query is cleared.
   - **Rail chip jumps** call `setCatOpen(target, true)` *before* measuring
     `getBoundingClientRect()`, otherwise the target would be measured collapsed.
   - **The picture view never collapses** — `syncCatOpen()` returns early when
     `view === "menu"`, so `renderGallery()`'s `data-open="true"` survives.

2. **Quick-jump bar** (`#jumpBar`, bottom fixed, `z-index: 60`): Menu · Location ·
   Contact · Top. Shown only `≤1023px`, where it replaces `.to-top`
   (which is hidden at the same breakpoint). It stacks **above** the cart bar
   via `body.has-cart` + `--cart-bar-h` (a live copy of the cart bar height,
   republished by `syncCartBarHeight()`), so the two never overlap; the toast
   is lifted with the same variable. Labels reuse `navMenu` / `jumpLoc` /
   `navContact` plus the `jumpTop` key.

Section anchors (`.section`, `.menu`) carry `scroll-margin-top` so the sticky
header + category rail never cover the heading a jump lands on.

## Footer credit (Created by)

The last row of the footer is a **"Created by"** label plus a yellow WhatsApp
button that opens a chat with the site owner:

| Piece | Value |
|---|---|
| href | `https://wa.me/213781673388` |
| label key | `footCredit` — Created by / Créé par / Creado por / تم الإنشاء بواسطة |
| markup | `.footer-credit` inside `.site-footer`, after `.footer-bottom` |

The number is **hard-coded in `index.html`**, deliberately: it is the owner's
line, not the restaurant's, so it does not belong in the shared
`pack.restaurant` block (that block is identical in all four packs and holds
the restaurant's own `213657580460`). Only the label is localized — WhatsApp
is a brand name and stays as-is.

`.footer-credit .btn--credit` restates `color: var(--black)` because
`.site-footer a` (0,1,1) outranks `.btn--yellow` (0,1,0) and was painting the
button label light gray on yellow.

Footer padding reserves room for the fixed bars so they never sit on the
credit: `+64px` for the jump bar below 1024 px, `+ var(--cart-bar-h)` for the
cart bar when `body.has-cart` (both together on phones).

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

## Deploy

Upload the folder as-is to any static host (Netlify, GitHub Pages, cPanel…).
After deploying, update the URL in `sitemap.xml` and regenerate the QR/OG tags
with the real domain.
