# Mega Pizza Tamanghasset — Design System

## Brand constraints

Only **4 colors** are allowed (user requirement): **white, black, red, yellow**
(+ functional grays derived from black/white for text and borders).

## Palette (tokens)

| Token          | Value      | Usage |
|----------------|------------|-------|
| `--white`      | `#FFFFFF`  | page bg, cards, text on dark |
| `--black`      | `#0E0E0E`  | body text, header, footer, splash bg |
| `--red`        | `#D62828`  | primary brand, prices emphasis, active chips, call FAB |
| `--red-dark`   | `#A81E22`  | hover/pressed red (shade of red, still "red") |
| `--yellow`     | `#FFC529`  | accent: badges, splash icon, highlights, focus rings |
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
- Menu = single scroll page: sticky header → sticky category rail (scroll-spy)
  → 5 sections (63 items) → map/reservation → contact & hours → social → footer.
- **One presentation only** — no view switch, no `?view=` parameter. The splash
  has a single entry card ("Browse the menu").
- Splash = fixed full-screen overlay on first visit (welcome text + language
  buttons + one entry card), dismissed into the page, choice persisted in
  `sessionStorage`. It is a flex column that starts at the top with
  `margin: auto` on the inner block, so on a short viewport the card scrolls
  instead of clipping.
- **Ordering = a phone call.** No cart, no checkout, no WhatsApp, no photos.

## Components

1. **Splash** — black/red gradient panel, logo, welcome line, 4 language pills
   (EN/FR/ES/AR) and **one entry card** `#splashMenu` (icon + title + one-line
   subtitle). `@media (max-height:780px)` tightens logo/type/padding.
2. **Call FAB** (`.call-fab#callFab`) — the single ordering control: a fixed
   red pill (phone icon + `callBtn` label) bottom-right on every screen.
   `bottom: 76px` ≤1023 px (clears the quick-jump bar), `24px` ≥1024 px.
   Yellow focus ring, soft red glow shadow.
3. **Call sheet** (`.call-sheet#callSheet`) — bottom sheet dialog opened by the
   FAB: title (`callSheetTitle`), subtitle, close button, then the three
   restaurant numbers as `tel:` rows — alternating black/red icon circles,
   formatted label (`+213 657 580 460`, `dir="ltr"` so RTL never reverses the
   digit groups), chevron that flips in RTL. Driven by `visibility` (not
   `display`) so it slides both ways; `#overlay` dims the page, Escape closes,
   body scroll locks, focus moves to the close button.
4. **Header** — logo + name at every width (name 14 px and allowed two lines
   below 500 px, 12 px below 360 px; logo 42 → 36 → 32 px), **⋮ More** menu
   (Search · Location · Contact us · Opening hours), language switcher.
   **Auto-hides on scroll down, returns on scroll up**, together with the
   category rail. Deliberately holds no cart/order button — the FAB owns that.
5. **Search** — always-visible text bar in the hero, directly under the CTA;
   filters all items live, indexes name + description + note + category +
   section, force-opens categories with hits.
6. **Category rail** — horizontal chips, active = red pill, scroll-spy centers
   chip *inside the rail only*. Leaves and returns with the header.
7. **Item card** — name, badges (new/spicy), description, optional note, then
   the price: a single red price tag, or the full **read-only** size table
   (`L / XL / XXL / XXXL` pills — spans, not buttons; ordering is by phone).
8. **Quick-jump bar** — fixed bottom strip (≤1023 px only): Menu · Map ·
   Contact · Top (four pills); the call FAB sits above it via its own
   `bottom` offset.
9. **Map card** — OpenStreetMap embed for Tamanrasset + "Get directions".
10. **Hours table** — Mon–Sun, today highlighted with yellow marker; has its
    own `#hours` anchor for the ⋮ menu. Row and grid track both pin their
    width (`minmax(0,1fr)` + `flex-wrap`) so a long French day name can't
    widen the page.
11. **Contact cards** — 3 phones (tel: links), email, FB/IG buttons (red/black).
12. **Footer** — © line + price note, category links, contact list, and a
    plain "Created by" credit label (no link).

## Voice

Short, appetizing, direct. Prices in **DA** (Algerian dinar), always visible
without interaction. Ordering is framed as a phone call ("Call to order"),
never as a cart.

## Accessibility

- Contrast ≥ 4.5:1 (yellow only on black/red or as large text), focus rings yellow,
  touch targets ≥ 44px, semantic landmarks, `lang`/`dir` correct per page (ar = RTL).
- The call sheet is a real dialog: `role="dialog"`, `aria-modal`,
  `aria-expanded` on the FAB, Escape + overlay close, focus management.
- Phone numbers are isolated with `dir="ltr"` inside RTL text so the digits
  dial correctly and read in order.
