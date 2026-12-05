# Batch 2D Motion Notes

Source references (parsed programmatically, single-line JSON):

| File | Artboard | Widget | Geometry | Motion preset |
| --- | --- | --- | --- | --- |
| `otp-cubes.exode` | PIN Cubes, Flying Caret · 520×220 | `inputbox` | 336×64, radius 12 | `otp-cubes` |
| `password-wave.exode` | Fluid Password Wave · 520×220 | `inputbox` | 320×56, radius 12 | `password-wave` |

## What the files actually contain

Both files are widget exports with **zero `animations` entries and zero
`look.layers`**. The only motion data present is the shared state-machine spring
block:

```
stiffness: 320  (min 40, max 900, step 10)
damping:   26  (min 4,  max 80,  step 1)
```

Resolved with the same ζ·ω settling formula used by Sprint 1
(`4 / (ζ·ω)`, ζ = c / 2√(km)):

- ω = √320 = 17.889
- ζ = 26 / (2√320) = 0.7267
- settling time = 0.308 s → duration `0.308`, `elastic.out(1, 0.6)` family

Both presets therefore share one physical spring. Choreography below is derived
from that spring, not invented from unrelated curves.

## Extracted / derived tokens (`src/tokens/motion-2d.ts`)

### OTP — `otp-cubes.exode`

| Token | Value | Derivation |
| --- | --- | --- |
| `OTP_SPRING` | k 320 / c 26 / 0.308s / `elastic.out(1, 0.6)` | state-machine defaults |
| `OTP_DIGIT_POP` | scale 0.62 → 1, opacity 0 → 1, 0.308s, `elastic.out(1, 0.5)` | cube spring, tightened ease so pop lands before caret hop |
| `OTP_FOCUS_HOP` | lift −2px, scale 1.04, 0.308s | same spring, "flying caret / focus hop" |
| `OTP_PASTE_STAGGER` | 0.018s | per-cube cascade for multi-character paste distribution |

### Password — `password-wave.exode`

| Token | Value | Derivation |
| --- | --- | --- |
| `PASSWORD_SPRING` | k 320 / c 26 / 0.308s / `elastic.out(1, 0.62)` | state-machine defaults |
| `PASSWORD_MASK_WAVE` | sweep 0.42s / 42% band, stagger 0.016s, travel 4px, blur 2px | "fluid wave" sweep over masked positions |
| `PASSWORD_EYE` | press scale 0.88, rotate 10°, 0.308s, `elastic.out(1, 0.5)` | eye-icon micro-transition |
| `PASSWORD_REVEAL_DURATION` | 0.24s `power3.out` | input fade + `type` swap window |

All helpers (`otpDigitVars`, `otpFocusVars`, `passwordEyeVars`,
`passwordRevealVars`) flatten to `0.001s / none` under
`prefers-reduced-motion`, so state still changes with no travel.
