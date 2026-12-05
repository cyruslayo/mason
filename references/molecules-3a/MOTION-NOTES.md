# Batch 3A — Motion Notes

Molecule Batch 3A (Forms & Input Controls) adds five Tier 2 components. This
file records every motion value the batch uses and, critically, where it came
from. Newly extracted values live in `src/tokens/motion-3a.ts`; everything else
is reused from the Tier 0 `src/tokens/motion.ts` so the system keeps one source
of physical truth.

## Newly extracted: `RATING_MOTION`

Source: `references/molecules-3a/rating.exode` — the "Star Rating" artboard.
Five star layers, each with an `Off` → `On` / `On` → `Back off` state machine,
plus five baked keyframe animations (`anim_star_n_on` / `anim_star_n_off`).

The reference contains no extra physics preset; the choreography is expressed
purely as keyframes, which is why the values below are encoded literally rather
than re-derived from a spring.

### Star on — `anim_star_n_on` (duration `0.4s`)

| Track | Keyframes | Ease | Encoded as |
| --- | --- | --- | --- |
| `transform.opacity` | `0 → 1` at `0.08s` | easeOutCubic → easeOutQuart | `starOpacityInDuration: 0.08`, `opacityInEase: EASES.outQuart` |
| `transform.scale_x` | `0.2 → 1` at `0.4s` | `cubic-bezier(0.2, 0.9, 0.3, 1.35)` → easeOutQuart | `scaleFrom: 0.2`, `scaleTo: 1`, `onScaleEase: EASES.spring` |
| `transform.scale_y` | `0.2 → 1` at `0.4s` | same as x | same as x |
| `transform.rotation` | `-50° → 0°` at `0.4s` | easeOutQuart | `rotationFrom: -50`, `rotationTo: 0`, `rotationEase: EASES.outQuart` |

### Star off — `anim_star_n_off` (duration `0.16s`)

| Track | Keyframes | Ease | Encoded as |
| --- | --- | --- | --- |
| `transform.opacity` | `1 → 0` at `0.16s` | easeOutCubic → easeOutQuart | `starOffDuration: 0.16` |
| `transform.scale_x` | `1 → 0.5` at `0.16s` | easeInOutCubic → easeOutQuart | `offScaleTo: 0.5`, `offEase: EASES.inOut` |
| `transform.scale_y` | `1 → 0.5` at `0.16s` | same as x | same as x |

### Extrapolated: hover preview

The reference has no hover layer, so the preview is extrapolated from the on
choreography: raising the preview target lights each star with the same
spin-in/pop, stepped by a `0.02s` cascade so the row reads as one sweep rather
than five simultaneous pops.

- `hoverStagger: 0.02`
- `hoverScale: 1.16` (subtle lift on the hovered star, not present in the
  reference and intentionally understated)

The reference paints the off star as an ink glyph at `opacity: 0.14` and the on
star as an accent glyph. Both are reproduced with `var(--fx-ink)` /
`var(--fx-accent)` instead of the artboard's literal `#17171C` / `#FF5A1F`.

Reduced motion: `ratingOn*Vars()` / `ratingOffVars()` collapse to `0.001s` with
`ease: 'none'`, and the component snaps stars to their resting state.

## Reused, not re-declared

Per the batch brief, these components deliberately reuse existing Tier 0 tokens.

### `<fx-combobox>` — same top-layer menu as `<fx-dropdown>`

| Token | Value | Use |
| --- | --- | --- |
| `SPRINGS.drop` | stiffness 320 / damping 26, `elastic.out(1, 0.62)` | menu reveal |
| `DURATIONS.dropOpen` | `0.46s` | reveal travel (via `springVars('drop')`) |
| `DURATIONS.dropClose` | `0.18s` | dismissal is faster than entry |
| `MOTION.dropTravel` | `8px` | y offset / exit offset |
| `MOTION.dropStagger` | `0.028s` | staggered option entry |
| `MOTION.dropScaleFrom` | `0.94` | compressed reveal start |
| `playTick()` | — | open + commit feedback |

### `<fx-tag-input>`

| Token | Value | Use |
| --- | --- | --- |
| `SPRINGS.snappy` | stiffness 340 / damping 22 | chip pop-in |
| `SPRINGS.shake` | stiffness 450 / damping 12 | duplicate / over-max rejection |
| `MOTION.shakeDistance` | `14px` | rejection kick, through `shakeElement()` |
| `playTick()` / `playError()` | — | commit / reject feedback |

### `<fx-search-input>`

| Token | Value | Use |
| --- | --- | --- |
| `SPRINGS.snappy` | stiffness 340 / damping 22 | (available for press feedback) |
| `playTick()` | — | Escape clear feedback |

The kbd ↔ clear-button cross-fade uses a flat `0.16s` out / `0.12s` in opacity
hand-off so the two affixes read as a single swap; the trailing slot is a stacked
grid cell, so the swap never shifts layout.

### `<fx-form-field>`

| Token | Value | Use |
| --- | --- | --- |
| `SPRINGS.snappy` | stiffness 340 / damping 22 | error message height reveal/collapse |

The message container animates `height: 0 → auto` with the snappy spring and
collapses back to `0`; under reduced motion the height changes instantly.
