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

The splash (welcome + language buttons + “Enter the menu”) shows on every fresh
tab. Add `?splash=0` to skip it, `?lang=fr` to force a language.

## Files to edit

| What | File |
|---|---|
| **Prices, item names, descriptions** (any language) | `tools/pack_<en\|fr\|es\|ar>.json` → run `python tools/build.py` |
| **Hours, phones, email, social links, map, WhatsApp number** | `tools/skeleton.json` (`restaurant` block) → run `python tools/build.py` |
| **UI wording** (buttons, section titles…) | `tools/pack_<lang>.json` → `build.py` |
| Colors / layout / fonts | `css/styles.css` (tokens at the top) |
| Page structure (splash text markup, sections) | `index.html` |
| Cart, checkout, search, scroll-spy | `js/app.js` |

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

## Reviews

Two separate parts — the form never navigates the page (it used to hand off to
`mailto:` directly, which opened a new tab):

1. **The form** (`#reviewForm`) collects the review and shows an inline
   confirmation panel with a *"Send my review by email"* link. The visitor
   clicks it deliberately; their mail app opens with the message pre-filled to
   `megapizza.tamanghasset@gmail.com`. Nothing is posted automatically.

2. **Published reviews** live in [`js/reviews.js`](js/reviews.js) and render as
   comment cards above the form. This is a static site, so nothing arrives by
   itself: when a review comes in by email, approve it and paste it into the
   list, then push.

```js
window.MENU_REVIEWS = [
  { name: "Amine", rating: 5, date: "2026-11-28",
    text: "Best pizza in Tamanrasset, fast delivery!" },
];
```

`rating` is 1–5 (drives the stars), `date` is `YYYY-MM-DD` (shown localised,
optional). Keep the newest first. Set the list back to `[]` to hide them all.

New review wording goes in `tools/pack_<lang>.json` under `rev*` keys
(`revThanks`, `revSend`, `revAgain`…) → run `python tools/build.py`.

## Checks

```sh
python3 check_code.py .
```

Tag balance, broken local links, missing ids, JS syntax, CSS variables,
duplicate data ids — must exit 0.

## Past bugfixes

- [`BUGFIX-rtl-overflow.md`](BUGFIX-rtl-overflow.md) — switching to/from Arabic
  shifted the page sideways. Cause: `.skip-link { left: -9999px }` counted as
  scrollable overflow in RTL, widening the document to ~10,000px. Fixed with the
  clip technique. **Don't reintroduce large negative offsets to hide elements** —
  they break in RTL.

## Deploy

Upload the folder as-is to any static host (Netlify, GitHub Pages, cPanel…).
After deploying, update the URL in `sitemap.xml` and regenerate the QR/OG tags
with the real domain.
