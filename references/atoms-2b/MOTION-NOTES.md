# Batch 2B — Extracted Motion Notes

Source files (parsed as JSON, values cross-checked against their keyframe tables):

- `references/atoms-2b/checkbox.exode` — "Checkbox"
- `references/atoms-2b/radio.exode` — "Radio Group"

All extracted constants live in [`src/tokens/motion-2b.ts`](../../src/tokens/motion-2b.ts).
Springs reuse the shared presets in `src/tokens/motion.ts`
(`SPRINGS.snappy` for the checkbox box pop, `SPRINGS.elastic` for the radio dot).

## Checkbox (`anim_check_on` / `anim_check_off` / hover)

| Property | Value | Source |
| --- | --- | --- |
| Check-on duration | 0.38 s | `anim_check_on.duration` |
| Box fill pop | scale `0.4 → 1` over 0.32 s | `box_on.transform.scale_x/y` |
| Box fill opacity | `0 → 1` by 0.12 s | `box_on.transform.opacity` |
| Tick opacity | `0` until 0.10 s, `1` at 0.12 s | `tick.transform.opacity` |
| Tick stroke draw | `trimEnd 0.002 → 1` over 0.28 s, starting at 0.10 s | `tick.style.stroke.trimEnd` |
| Check-off duration | 0.20 s | `anim_check_off.duration` |
| Off: box scale | `1 → 0.4` (0.20 s) | `anim_check_off` |
| Off: tick opacity | `1 → 0` at 0.10 s | `anim_check_off` |
| Hover in | box opacity `0.32 → 0.6` over 0.18 s | `anim_checkbox_hover_in` |
| Hover out | box opacity `0.6 → 0.32` over 0.20 s | `anim_checkbox_hover_out` |
| Geometry | box 26 px, radius 8 px (on: 28 px / 9 px), tick stroke 2.6 px | `objects[]` |
| Overshoot easing | `cubic-bezier(0.2, 0.9, 0.3, 1.35)` | repeated across keyframes |

Implementation: the tick is an SVG path driven by `stroke-dashoffset` (dashoffset
`L → 0` reproduces `trimEnd 0.002 → 1`), the fill is an overlay that springs
`scale 0.4 → 1` with `SPRINGS.snappy`, and the mixed/indeterminate state swaps
the tick for a dash without re-popping the fill.

## Radio (`anim_pick_*`)

| Property | Value | Source |
| --- | --- | --- |
| Pick duration | 0.42 s | every `anim_pick_*` |
| Dot travel | key at 0.14 s overshoots, lands at 0.42 s | `dot.transform.y` |
| Dot height stretch | `10 → 28 → 10` px for adjacent hops; `10 → 46 → 10` for two-step hops | `dot.geometry.height` |
| Ring pop | scale `0.6 → 1` over 0.4 s | `ring_on.transform.scale_x/y` |
| Ring fade | opacity `0 → 1` by 0.12 s | `ring_on.transform.opacity` |
| Dot / ring geometry | dot 10 px (radius 5), ring 22 px stroke 2 | `objects[]` |
| Easing | travel `easeInOutCubic` → overshoot bezier → `easeOutQuart` | keyframes |

Implementation: each `<fx-radio>` renders its own inner dot that springs in with
`SPRINGS.elastic` (elastic overshoot ≈ the reference's 1.35 mid-key). The
adjacent/span stretch ratios (2.8x / 4.6x) are exported for a future shared-dot
"liquid glide" variant; the shipped atom uses the elastic overshoot calibration.
