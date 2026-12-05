# Molecule Batch 3B — Motion Notes

Navigation & Overlays. All constants live in `src/tokens/motion-3b.ts`; nothing
in the shared Tier 0 tokens (`motion.ts`, `audio.ts`) was changed.

The three references in this folder (`accordion.exode`, `dd-accordion.exode`,
`pagination.exode`) ship **no baked animation layers** — they expose widget
presets and spring inputs only. Every value below is therefore either read
directly from a state-machine input, lifted verbatim from a keyframe table, or
explicitly extrapolated from that physics (and marked as such).

---

## 1. `SPATIAL_SPRING` — accordion / dialog / drawer

Source: `accordion.exode` state-machine inputs.

| Input | Reference value |
| --- | --- |
| Spring stiffness | `170` |
| Spring damping | `22` |
| Mass | `1` (default) |

**Derivation of the settle.** For k = 170, c = 22, m = 1:

- ω = √(k/m) = 13.038 rad/s
- ζ = c / (2√(km)) = 22 / 26.077 = **0.844** (well under-damped → calm)
- ω_d = ω√(1 − ζ²) = 6.998 rad/s
- half-period (first peak) = π / ω_d = **0.449s → rounded to 0.46s**

We encode `duration: 0.46` with `ease: power4.out` (`EASES.outQuart`) for the
calm layout settle, plus `springEase: elastic.out(1, 0.72)` for drag spring-backs
where the overshoot should read. The reference's collapse is deliberately
crisper than its expand, so a paired **`0.24s` `power2.inOut`** collapse is used
for accordion items.

Consumers:

- `<fx-accordion-item>` — measured-height expand (0.46s) / collapse (0.24s).
- `<fx-dialog>` — panel `scale 0.96 → 1`, `y 10 → 0`, opacity.
- `<fx-drawer>` — slide from anchored edge; drag release springs back on
  `elastic.out(1, 0.72)`.

---

## 2. `PAGINATION_MOTION` — dots dash-stretch

Source: `pagination.exode`. The artboard is 160×40: inactive dots are 8px at
x = 44, 68, 92, 116 (pitch **24px**); the active pill is **20×8**, radius 4.

Every `Move a → b` animation runs **0.44s** with two keyframes:

```
t = 0.00  x = start centre,  width = 20
t = 0.16  x = travel midpoint, width = 20 + 24 * distance   ← overshoot / stretch
t = 0.44  x = end centre,    width = 20                     ← snap back
```

Verified against the reference tracks:

| Move | x @ 0.16 | width @ 0.16 | formula |
| --- | --- | --- | --- |
| 0→1 | 56 | 44 | `20 + 24·1` |
| 0→2 | 68 | 68 | `20 + 24·2` |
| 0→3 | 80 | 92 | `20 + 24·3` |

So the pill is centred on the dot (translate −50%), stretches symmetrically to
bridge the travel, then contracts on the destination dot. GSAP realises the
three keyframes as a two-segment timeline: the first 0.16s uses an overshoot
`back.out(1.35)` (GSAP-safe equivalent of the CSS `EASES.spring` bezier), the
remaining 0.28s uses `power4.out` (`EASES.outQuart`). `paginationMidWidth()`
exposes `20 + 24·distance` for tests and consumers.

`variant="numbered"` reuses the same **0.44s / power4.out** envelope to glide the
active highlight pill between measured page buttons, matching the dots' cadence.

---

## 3. `MENU_MOTION` — extrapolated from `SPRINGS.drop`

Source: `dd-accordion.exode` ships stiffness **320** / damping **26** — identical
to `dd-spring.exode`, which `SPRINGS.drop` already encodes (`elastic.out(1, 0.62)`).
The menu therefore reuses `SPRINGS.drop` rather than defining new physics:

- open: `SPRINGS.drop` (320/26), `scaleY 0.94 → 1`, `y 8 → 0`, staggered items
  (`0.028s` per item, lifted from `MOTION.dropStagger`).
- close: **0.18s**, `power2.in` (`DURATIONS.dropClose`).
- `playTick()` on open and on select.

---

## 4. `DIALOG_MOTION` / `DRAWER_MOTION` — fast exits

Both overlays enter on `SPATIAL_SPRING` and follow the system's fast-exit cadence
(`DURATIONS.toastExit = 0.22s`):

| | Enter | Exit |
| --- | --- | --- |
| Dialog | `SPATIAL_SPRING` 0.46s, scale 0.96→1, y 10→0 | **0.20s** `power2.in` |
| Drawer | `SPATIAL_SPRING` 0.46s, slide from edge | **0.22s** `power2.in` |

The dialog's 0.20s exit is the one deliberate half-step inside that cadence
(backdrop + panel finish together); the drawer uses the full 0.22s
`toastExit`. Backdrops cross-fade via CSS keyframes (blur 0 → 6px dialog /
0 → 4px drawer) so the pseudo-element can animate independently of the panel.

Bottom-sheet drag: dismiss past **35%** of panel height **or** a downward flick
above **0.6 px/ms**; otherwise spring back on `elastic.out(1, 0.72)`.

---

## 5. Reduced motion

Every GSAP path checks `prefersReducedMotion()` and collapses to a near-instant
step (`duration: 0.001`, `ease: none`) while still applying the final state.
CSS transitions/animations are neutralised by the shared baseline plus explicit
`@media (prefers-reduced-motion: reduce)` blocks for chevrons, backdrops and the
drag handle. State changes always happen — only the travel is removed.

---

## 6. Behaviour notes

- `<fx-accordion>` defaults to **single-open**; `multiple` opts into independent
  panels. Item headers rove with `ArrowDown`/`ArrowUp`/`Home`/`End` and emit
  `fx-toggle` (`{ open, heading }`).
- `<fx-breadcrumb>` treats navigation as **controlled**: it calls
  `preventDefault()` on crumb clicks and emits `fx-navigate`
  (`{ index, label, href }`) so SPA routers own the transition. The last crumb
  carries `aria-current="page"`. `max-items` collapses the middle behind an
  ellipsis that expands/collapses inline.
- `<fx-pagination>` emits `fx-change` (`{ page }`) for both variants and mirrors
  the clamped 1-based page back onto the `page` attribute. Arrow keys,
  `Home`/`End` navigate; a visually-hidden `role="status"` announces page changes.
- `<fx-menu>` uses the native Popover API + CSS anchor positioning
  (`flip-block, flip-inline`, JS fixed fallback). Roving focus across
  `role="menuitem"`; `fx-select` (`{ id, item }`); danger and divider entries.
- `<fx-dialog>` / `<fx-drawer>` are built on native `<dialog>` + `showModal()`
  (top layer, focus trap, backdrop). `dismissible="false"` disables Escape and
  backdrop dismissal while still allowing the footer / close-button paths.
  They emit `fx-open` and `fx-close` (`{ reason }`), where reason is one of
  `close | escape | backdrop | cancel | confirm | apply | drag | api | programmatic`.
