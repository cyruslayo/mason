# Batch 2C — Motion Notes

Extracted from `references/atoms-2c/progress.exode` (Progress Bar) and
`references/atoms-2c/loader.exode` (Loading Dots). Both files are single-line
JSON; parsed programmatically (see `src/tokens/motion-2c.ts` for the exported
constants).

---

## `progress.exode` — Progress Bar

Artboard: 280 × 64. Track is **248 × 10 px**, corner radius 5px. Accent
`#FF5A1F`, ink `#17171C`.

### Fill geometry (logic properties)

```
geometry.width = Math.max(10, value / 100 * 248)
x              = 16 + Math.max(10, value / 100 * 248) / 2
```

The fill follows the bound `value` directly — the reference ships **no width
tween**, only the binding formula. The minimum drawable fill is **10 px**
(≈ `minFillRatio 0.0403`).

### Leading-edge pulse (`anim_pulse`, loops for 1.4 s)

| Track | Keyframe | Value | Easing |
| --- | --- | --- | --- |
| `transform.opacity` | 0 s | **0.5** | easeOutCubic |
| | 1.1 s | **0** | easeOutQuart |
| | 1.4 s | 0 | — |
| `transform.scale_x` | 0 s | **1** | easeOutQuart |
| | 1.1 s | **2.6** | easeOutQuart |
| | 1.4 s | 2.6 | — |
| `transform.scale_y` | 0 s | **1** | easeOutQuart |
| | 1.1 s | **2.6** | easeOutQuart |
| | 1.4 s | 2.6 | — |

The pulse reaches full expansion (2.6×) at **1.1 s**, then holds expanded and
invisible for the remaining 0.3 s. Implemented as an `indeterminate` sheen
sweep + the leading-edge glow pulse in `<fx-progress>`.

### Fill transition (designed, not in reference)

The reference has no explicit fill tween because the value is bound. We adopt
the pulse's **easeOutQuart** for the travelling fill over **0.45 s** — long
enough to read, short enough that rapid updates stay responsive. Exported as
`PROGRESS_MOTION.fillDuration` / `fillEase`.

---

## `loader.exode` — Loading Dots

Artboard: 96 × 56. Three **12 px** dots (radius 6) on 22 px centers.

### Loop (`anim_hop`, loops for 1.1 s)

Each dot runs an identical **0.704 s** hop, then rests for the remainder of the
1.1 s cycle. Dots are phase-shifted by **0.154 s** (dot₁ starts at 0, dot₂ at
0.154 s, dot₃ at 0.308 s).

Per-dot hop phases (from the dot's own start):

| Phase | Time (s) | `transform.y` | `geometry.height` | `geometry.width` |
| --- | --- | --- | --- | --- |
| rest | 0 | 34 | 12 | 12 |
| rising | 0.066 | 28.85 | 12.74 | 11.63 |
| rising | 0.1375 | 24.10 | 13.41 | 11.29 |
| rising | 0.209 | 20.98 | 13.86 | 11.07 |
| **apex** | **0.275** | **20** | **14** | **11** |
| falling | 0.341 | 20.98 | 13.86 | 11.07 |
| falling | 0.4125 | 24.10 | 13.41 | 11.29 |
| falling | 0.484 | 28.85 | 12.74 | 11.63 |
| baseline | 0.55 | 34 | 12 | 12 |
| **landing dip** | **0.616** | **35.46** | **10.05** | **13.95** |
| settle | 0.704 | 34 | 12 | 12 |
| rest | 1.1 | 34 | 12 | 12 |

### Derived squash & stretch ratios (exported)

- **Rise:** `34 → 20` = **14 px** (`rise`).
- **Apex:** height `14/12 = 1.167`, width `11/12 = 0.917` — stretch along travel.
- **Landing dip:** y overshoots baseline by **1.462 px** (`landingDip`).
- **Landing squash:** width `13.95/12 = 1.163`, height `10.05/12 = 0.838` —
  flattens tall → wide on impact, then springs back to round.

The classic cartoon weight comes from the **apex stretch** (narrow + tall) and
the **landing squash** (wide + short). `<fx-spinner variant="dots">` replays
this as a per-dot GSAP timeline (rise with squash → fall → dip → settle)
positioned by `stagger`.

---

## Reduced motion

Both loops collapse under `prefers-reduced-motion: reduce`:

- `<fx-progress indeterminate>`: sheen holds static, leading pulse removed.
- `<fx-spinner variant="dots">`: dots rest at baseline (no hop); `ring` keeps a
  single slow sweep at ~2.4 s.
