# Bugfix — sideways shift when switching Arabic ↔ other languages

**Date:** 2026-12-02
**File:** `css/styles.css`
**Status:** fixed · `check_code.py` → 7 files, 0 issues

---

## Symptom

Switching the language **to or from Arabic** pushed the whole layout sideways:
a large blank area appeared next to the content, and the page could be scrolled
horizontally. Latin languages (EN/FR/ES) looked fine on their own, which made it
look like a per-language bug.

## Root cause

The skip-to-menu accessibility link hid itself with a large negative offset:

```css
/* BEFORE — css/styles.css */
.skip-link {
  position: absolute; left: -9999px; top: 0; z-index: 200;
  background: var(--black); color: var(--white); padding: 10px 16px;
  border-radius: 0 0 var(--r-sm) 0;
}
.skip-link:focus { left: 0; }
```

* **In LTR**, content left of the viewport origin is *not* scrollable, so the
  browser ignores it. Document width stayed correct.
* **In RTL** the inline axis is reversed, so content to the *left* of the origin
  **is** scrollable overflow. The browser widened the document to contain it.

Measured in Chrome (`document.documentElement.scrollWidth`):

```
RTL before fix : 10784 px   (= 9999 + 785 viewport)
LTR before fix :   785 px   (correct)
RTL after  fix :   785 px   (correct)
```

So on an ~800px viewport the document became ~11,000px wide. That extra width
is the blank area, and it only existed while `dir="rtl"` — hence the appearance
that the bug was tied to the Arabic language switch.

Confirmed the `.skip-link` was the sole cause by removing it at runtime:

```
hide .skip-link  →  scrollWidth drops 10784 → 785
```

## Fix

Replaced the negative offset with the **clip technique** — already used by
`.sr-only` on this same site — which occupies 1×1px at the document origin and
produces zero overflow in either direction:

```css
/* AFTER — css/styles.css */
/* Visually hidden until focused. Uses the clip technique instead of a big
   negative offset: in RTL, left:-9999px counts as right-side overflow and
   widened the document to ~10,000px, shifting the whole page sideways. */
.skip-link {
  position: absolute;
  width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
  z-index: 200;
}
.skip-link:focus {
  width: auto; height: auto; margin: 0; overflow: visible; clip: auto;
  top: 0; left: 0; padding: 10px 16px;
  background: var(--black); color: var(--white);
  border-radius: 0 0 var(--r-sm) 0;
}
```

Keyboard accessibility is preserved: pressing **Tab** on load still reveals the
link at the top-left corner (verified: 120×44 at `left:0, top:0`).

## Verification

| Check | Before | After |
|---|---|---|
| RTL `scrollWidth` | 10,784 px | 785 px = viewport |
| LTR `scrollWidth` | 785 px | 785 px |
| AR→EN→FR→AR→ES→AR round-trip | broke | all 6 switches: `scrollWidth == innerWidth` |
| Skip link on Tab | visible | visible at 0,0 ✓ |
| Skip link at rest | off-screen | 1×1, `clip: rect(0,0,0,0)` ✓ |
| `check_code.py` | ✓ | 7 files, 0 issues |

## Note on screenshots

Some captures during testing still rendered "Skip to menu" *after* the element
was set to `display:none` (0 `getClientRects()`), so those were stale frames —
the live DOM, `elementFromPoint()` and `getClientRects()` all agreed the link
was hidden. Trust the DOM measurements over the screenshots for this check.

## Regression guard

If horizontal shift ever reappears, first re-run:

```js
document.documentElement.scrollWidth  // should equal innerWidth (minus scrollbar)
```

and scan for off-screen absolute/fixed elements:

```js
[...document.querySelectorAll('body *')]
  .filter(el => { const r = el.getBoundingClientRect();
                  return r.left < -600 || r.right > innerWidth + 600; })
  .map(el => el.className)
```

A last-resort containment guard (only if a real regression appears) would be
`overflow-x: clip` on `html` — not applied by default, since it can mask the
underlying offender.
