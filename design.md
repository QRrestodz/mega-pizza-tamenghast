# Mega Pizza Tamanghasset — Design System

## Brand constraints

Only **4 colors** are allowed (user requirement): **white, black, red, yellow**
(+ functional grays derived from black/white for text and borders).

## Palette (tokens)

| Token          | Value      | Usage |
|----------------|------------|-------|
| `--white`      | `#FFFFFF`  | page bg, cards, text on dark |
| `--black`      | `#0E0E0E`  | body text, header, footer, splash bg |
| `--red`        | `#D62828`  | primary brand, prices emphasis, active chips, CTA |
| `--red-dark`   | `#A81E22`  | hover/pressed red (shade of red, still "red") |
| `--yellow`     | `#FFC529`  | accent: badges, gallery/order switch, highlights |
| `--yellow-dk`  | `#E8A400`  | yellow hover, borders on light bg |
| `--g50` … `--g700` | neutral scale from black/white | borders, muted text, section bg `#F7F7F8` |

Semantic: success = red is brand so success reuses `--yellow` chips; sold-out = black chip.

## Typography

- Headings: **Fredoka** (600/700) — rounded, friendly, matches the cartoon logo.
- Body: **Inter** (400/500/600).
- Arabic: **Cairo** for headings + body (Google Fonts, full Arabic) — there is
  no separate `ar.html`; one page switches language with `?lang=ar` and flips
  `dir="rtl"` on `<html>`.
- Fallbacks: system stacks; site must stay usable if fonts fail.
- Scale: 12 / 14 / 16 / 18 / 22 / 28 / 40 (h1 `clamp(32px, 6vw, 56px)`).
- Prices: Inter 700, tabular numerals.

## Spacing & shape

- Scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64.
- Radius: 8 (inputs/chips), 14 (cards), 22 (hero panels), 999 (pills).
- Shadows: `0 2px 8px rgba(0,0,0,.08)` cards, `0 10px 30px rgba(0,0,0,.14)` overlays.
- Border: 1px `--g100` / `--g300`.

## Layout

- Mobile-first, breakpoints 480 / 768 / 1024.
- Menu = single scroll page: sticky header → sticky category rail (scroll-spy) →
  sections → map/reservation → contact & hours → social → footer.
- **Two presentations of that one page** (`?view=order` default / `?view=menu`),
  chosen on the splash and switchable from the hero and the ⋮ menu. Same data,
  same anchors, same search: only the card changes.
- Splash = fixed full-screen overlay on first visit (welcome text + language
  buttons + **two entry choices**: picture gallery / ordering list), dismissed
  into the page, choice persisted. It is a flex column that starts at the top
  with `margin: auto` on the inner block, so on a short viewport the chooser
  scrolls instead of clipping.

## Components

1. **Splash** — black/red gradient panel, logo, welcome line, 4 language pills (EN/FR/ES/AR) and **two entry cards**: `#splashMenu` (red, "قائمة الطعام / Gallery" — the picture gallery) above `#splashOrder` ("أطلب / Order" — the ordering list). Each card = icon + title + one-line subtitle. `@media (max-height:780px)` tightens logo/type/padding so both cards fit without scrolling.
2. **View switch** — segmented `.view-switch` in the hero, under the two CTAs and over the search bar; active side is yellow (red when Order is active). Mirrored by `#moreView` (first ⋮ entry) and by the splash cards. Toggling re-renders, persists to `sessionStorage`, and writes `?view=` back to the URL. `body.view-menu` is the only styling hook the gallery needs.
3. **Header** — logo + name at every width (name 14 px and allowed two lines below 500 px, 12 px below 360 px; logo 42 → 36 → 32 px), **⋮ More** menu (Switch view · Search · Location · Contact us · Opening hours), language switcher, cart button with count. **Auto-hides on scroll down, returns on scroll up**, together with the category rail. Deliberately holds no view button — a fourth icon squeezes the wordmark.
4. **Search** — always-visible text bar in the hero, directly under the view switch; filters all items live in both views. Also reachable from ⋮, which scrolls back to it and focuses it.
5. **Category rail** — horizontal chips, active = red pill, scroll-spy centers chip *inside the rail only*. Leaves and returns with the header.
6. **Item card (order view)** — name, description/ingredients, price tag (red), badges (new/spicy), sold-out state.
7. **Gallery card (`.gcard`, menu view)** — black art tile (`aspect-ratio: 4/3`, red bottom rule) with an inline SVG from `js/art.js`, name, badges, 2-line clamped description, then price + `L/XL/XXL/XXXL` as plain text. **No add button — the picture view is browse-only.**
8. **Size selector** — L / XL / XXL / XXXL pills for pizzas & extra toppings (unavailable sizes disabled).
9. **Cart bar** — floating bottom bar (count + total, yellow), opens cart drawer. Hidden entirely in the picture view.
10. **Cart drawer** — qty ±, remove, special instructions, name/phone, WhatsApp checkout.
11. **Quick-jump bar** — fixed bottom strip (≤1023 px only): Menu · Location · Contact · Top; sits above the cart bar.
12. **Map card** — OpenStreetMap embed for Tamanrasset + "Get directions".
13. **Hours table** — Mon–Sun, today highlighted with yellow marker; has its own `#hours` anchor for the ⋮ menu. Row and grid track both pin their width (`minmax(0,1fr)` + `flex-wrap`) so a long French day name can't widen the page.
14. **Contact cards** — 3 phones (tel: links), email, FB/IG buttons (red/black).
15. **Footer credit** — centered "Created by" + yellow WhatsApp button to the site owner (`wa.me/213781673388`), below a dashed rule; footer padding keeps the fixed bars off it.

## Voice

Short, appetizing, direct. Prices in **DA** (Algerian dinar), always visible without interaction.

## Accessibility

- Contrast ≥ 4.5:1 (yellow only on black/red or as large text), focus rings yellow,
  touch targets ≥ 44px, semantic landmarks, `lang`/`dir` correct per page (ar = RTL).
