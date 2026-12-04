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
| `--yellow`     | `#FFC529`  | accent: badges, enter button, highlights |
| `--yellow-dk`  | `#E8A400`  | yellow hover, borders on light bg |
| `--g50` … `--g700` | neutral scale from black/white | borders, muted text, section bg `#F7F7F8` |

Semantic: success = red is brand so success reuses `--yellow` chips; sold-out = black chip.

## Typography

- Headings: **Fredoka** (600/700) — rounded, friendly, matches the cartoon logo.
- Body: **Inter** (400/500/600).
- Arabic (whole site in `ar.html`): **Cairo** for headings + body (Google Fonts, full Arabic).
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
- Splash = fixed full-screen overlay on first visit (welcome text + language
  buttons + "Enter menu" button), dismissed into the page, choice persisted.

## Components

1. **Splash** — black/red gradient panel, logo, welcome line, 4 language pills (EN/FR/ES/AR), big yellow "Enter the Menu" button.
2. **Header** — logo + name at every width (name 14 px and allowed two lines below 500 px, 12 px below 360 px; logo 42 → 36 → 32 px), **⋮ More** menu (Search · Location · Contact us · Opening hours), language switcher, cart button with count. **Auto-hides on scroll down, returns on scroll up**, together with the category rail.
3. **Search** — always-visible text bar in the hero, directly under the two CTAs; filters all items live. Also reachable from ⋮, which scrolls back to it and focuses it.
4. **Category rail** — horizontal chips, active = red pill, scroll-spy centers chip *inside the rail only*. Leaves and returns with the header.
5. **Item card** — name, description/ingredients, price tag (red), badges (new/spicy), sold-out state.
6. **Size selector** — L / XL / XXL / XXXL pills for pizzas & extra toppings (unavailable sizes disabled).
7. **Cart bar** — floating bottom bar (count + total, yellow), opens cart drawer.
8. **Cart drawer** — qty ±, remove, special instructions, name/phone, WhatsApp checkout.
9. **Quick-jump bar** — fixed bottom strip (≤1023 px only): Menu · Location · Contact · Top; sits above the cart bar.
10. **Map card** — OpenStreetMap embed for Tamanrasset + "Get directions".
11. **Hours table** — Mon–Sun, today highlighted with yellow marker; has its own `#hours` anchor for the ⋮ menu.
12. **Contact cards** — 3 phones (tel: links), email, FB/IG buttons (red/black).
13. **Footer credit** — centered "Created by" + yellow WhatsApp button to the site owner (`wa.me/213781673388`), below a dashed rule; footer padding keeps the fixed bars off it.

## Voice

Short, appetizing, direct. Prices in **DA** (Algerian dinar), always visible without interaction.

## Accessibility

- Contrast ≥ 4.5:1 (yellow only on black/red or as large text), focus rings yellow,
  touch targets ≥ 44px, semantic landmarks, `lang`/`dir` correct per page (ar = RTL).
