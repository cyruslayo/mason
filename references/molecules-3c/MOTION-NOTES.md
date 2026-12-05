# Batch 3C — Motion Notes

**Molecules:** `<fx-alert>`, `<fx-empty-state>`, `<fx-card>`, `<fx-stat-card>`,
`<fx-code-block>`, `<fx-media-pill>`.

Batch 3C ships **no `.exode` reference files**. Every constant below is
extrapolated from the codified Motion DNA in [`src/tokens/motion.ts`](../../src/tokens/motion.ts)
and lives in [`src/tokens/motion-3c.ts`](../../src/tokens/motion-3c.ts). No new
springs were invented: the batch reuses `SPRINGS.snappy` (340 / 22),
`SPRINGS.tactile` (320 / 26) and `DURATIONS.toastExit` (0.22 s).

---

## `CARD_MOTION` — `<fx-card>`

| Property | Value | Derivation |
| --- | --- | --- |
| Hover lift | `-2px` | Same micro-lift idiom as `fx-surface`'s interactive sheen (`translateY(-2px)`), kept well under the 1.03 / `-2px` "toy" ceiling. |
| Spring | `SPRINGS.snappy` — stiffness 340, damping 22 | `spring-button.exode` press/release spring already used by every Button-family atom. |
| Pointer sheen radius | `180px` | A radial highlight narrow enough to read as a cursor position, wide enough not to strobe on 2px bars. |
| Sheen peak opacity | `0.55` | Subtle by design — the highlight sits over the top hairline, not the whole card. |
| Sheen fade | `0.20s` (`DURATIONS.fast`) | Button hover-out settle. |

`pointermove` writes `--_sx` (px) on the sheen element; the radial gradient
follows it. Under `prefers-reduced-motion: reduce` the sheen element is
`display: none` and the JS lift/pointer listeners early-return, so only the
static border-brighten hover remains.

## `ALERT_MOTION` — `<fx-alert>`

| Property | Value | Derivation |
| --- | --- | --- |
| Dismiss collapse | `0.22s` (`DURATIONS.toastExit`) | `Toast.exode` exit envelope — dismissal reads with the existing toast grammar. |
| Ease | `power2.in` | Accelerating collapse so the last pixels snap shut cleanly. |
| Animated properties | `height → 0`, `opacity → 0`, vertical padding + margin → 0 | Height collapse, not a fade alone, so surrounding content reflows smoothly. |

`fx-dismiss` is emitted **after** the collapse completes (reduced motion collapses
instantly). The host is marked `hidden` at the same moment.

## `MEDIA_PILL_MOTION` — `<fx-media-pill>`

| Property | Value | Derivation |
| --- | --- | --- |
| Compact ↔ expanded morph | `SPRINGS.tactile` — stiffness 320, damping 26 | `toggle.exode` thumb-travel spring, the house preset for "physical state change". |
| Equalizer bars | 4 | Spec'd four-bar meter. |
| Bar pulse lengths | `0.9s`, `0.72s`, `0.84s`, `0.6s` | Calm 0.6–0.9 s band; the staggering avoids a marching-soldier look. |
| Bar stagger | `0s`, `0.08s`, `0.16s`, `0.24s` | 80 ms offsets, smaller than the 154 ms loader hop because the bars are decorative. |
| Bar peak heights | `1.0`, `0.78`, `0.92`, `0.7` | Per-bar `--_peak` multiplier on a 22% resting height. |
| Rest height | `22%` | Static flat bars when paused. |

Bars are CSS keyframes (`height` only) driven by per-bar `--_dur`, `--_delay`
and `--_peak` custom properties written once from the token table. Under
reduced motion the animation is disabled and bars freeze at 34% — the `playing`
state still renders, it simply stops moving.

The expanded drawer (scrubber + `mm:ss / mm:ss` readout) animates `height:
0 → auto` with `opacity 0 → 1` through the tactile spring; collapse uses
`power2.in` so it feels decisively faster than the open.

---

## What is intentionally *not* animating

- **`<fx-empty-state>`** is a static panel. A dashed hairline frame plus muted
  icon is enough; adding entry motion would make an "empty" state feel busy.
- **`<fx-code-block>`** mutates content synchronously (lines, numbers,
  highlights). The only motion is the shared `<fx-copy-button>` confirm, which
  already owns `copy-button.exode` choreography.
- **`<fx-stat-card>`** sparkline draws on mount (`0.9s` `power2.out` stroke
  trim) and the hairline border pulses once per live value change
  (`0.12s` in / out, yoyo). Both collapse to an instant state under reduced
  motion; the `<fx-number-flow>` roll is already motion-gated in Tier 1.
