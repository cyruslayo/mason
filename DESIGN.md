# Mason Design System

Architecture specification for the bespoke, framework-free Atomic Design
System.

> **Sprint 1 status** — Tier 0 tokens and the first four Tier 1 atoms are
> implemented, documented in Storybook, and verified with `tsc --noEmit` and
> `npm run build-storybook`.
>
> **Sprint 2 status** — Tier 2 molecules (`<fx-tabs>`, `<fx-dropdown>`,
> `<fx-toast-stack>`) and the tactile `<fx-slider>` atom are implemented,
> documented in Storybook, and verified in headless Chrome (81 assertions
> covering motion, keyboard, top-layer stacking, timers and reduced motion).

---

## Stack

- Plain HTML, no framework, no runtime UI library
- Modern CSS themed entirely through `--fx-*` custom properties
- TypeScript native Web Components / Custom Elements with Shadow DOM
- GSAP for Flash-style kinematic motion
- Web Audio API (procedural, zero-asset) for optional UI micro-sound

### Install note

This repository's environment sets `NODE_ENV=production` globally. npm skips
`devDependencies` whenever `NODE_ENV` is `production`, so any install that may
touch dev-only packages (Storybook, TypeScript, Vite) must opt back in
explicitly:

```bash
npm install --include=dev
```

`gsap` is a runtime dependency and installs with a plain `npm install`.
Howler is no longer used — audio is synthesised at runtime, so there are no
audio assets to load or bundle.

---

## Aesthetic Rules

### Precision Darkroom (the static layer)

The default canvas is obsidian, not black. Surfaces sit on a near-black base
with a slight lift per elevation step, and separation comes from **1px
translucent hairlines** rather than heavy shadows or bright fills.

Rules:

1. **Four planes only.** `--fx-surface` → `--fx-surface-elevated` →
   `--fx-surface-hover`, plus the page itself. Never invent a fifth grey.
2. **Hairlines, not borders.** Every divider is `1px` of `--fx-border`
   (`rgba(255,255,255,0.08)` in dark). `--fx-border-strong` is reserved for
   interactive edges that must be legible at rest.
3. **One accent.** `--fx-accent` (`#5e6ad2`) is the only chromatic voice.
   `--fx-accent-glow` exists for kinetic feedback, never for static decoration.
4. **Ink restraint.** Body ink is `--fx-ink`; anything secondary is
   `--fx-ink-muted`. Never introduce a third text colour for hierarchy — use
   weight and size instead.
5. **Top-edge sheen.** Elevated interactive surfaces carry a 1px inset
   highlight (the `--fx-sheen` gradient) so they read as physical, lit objects.
6. **Tabular numerals everywhere.** All numeric UI uses
   `font-variant-numeric: tabular-nums` so values never jitter as they change.
7. **Cool light, not cream.** The light theme is a crisp cool-gray/white
   (`#fcfcfd` / `#ffffff` / `#f2f3f5`) with deep charcoal ink — the same design
   with the lights on, not a different brand.

### Kinetic Flash (the motion layer)

Motion is *tactile*, never decorative. Every movement should imply mass: things
compress when pressed, overshoot slightly when released, and settle rather than
snap.

Rules:

1. **Spring, don't linear.** Reaching for a spring preset beats a hand-written
   tween. Springs come from `SPRINGS` in `src/tokens/motion.ts`.
2. **Squash and stretch is directional.** The toggle thumb widens along its
   travel axis (`scaleX` only). Never scale both axes to fake weight.
3. **Amplitude is small.** Hover is `1.03`. Press is `0.95`. Anything beyond
   `1.05` reads as a toy.
4. **Sound is a garnish.** Micro-clicks peak below ~0.05 gain. If a user
   notices the sound without looking for it, it is too loud.
5. **Reduced motion is a first-class state.** `prefersReducedMotion()` flattens
   springs to a near-instant step and mutes procedural audio. State still
   changes; only the travel is removed.

---

## Atomic Design Conventions

| Layer     | Directory         | Purpose                          | May import from        |
| --------- | ----------------- | -------------------------------- | ---------------------- |
| Tokens    | `src/tokens/`     | Design tokens (CSS + TS)         | nothing                |
| Atoms     | `src/atoms/`      | Indivisible UI elements          | Tokens                 |
| Molecules | `src/molecules/`  | Small composed groups            | Tokens, Atoms          |
| Organisms | `src/organisms/`  | Complex composed sections        | Tokens, Atoms, Molecules |
| Templates | `src/templates/`  | Page-level layout compositions   | everything below       |

Conventions enforced in Sprint 1:

- **One element, one file.** `src/atoms/fx-button.ts` defines exactly one
  Custom Element and registers it.
- **No cross-atom imports.** Atoms never know about each other; composition is
  the job of molecules.
- **Attributes are the public API.** State is read from and written to
  attributes (`checked`, `error`, `disabled`, …) so markup stays declarative and
  SSR-friendly.
- **Events bubble and compose.** Public events (`fx-change`, `fx-input`,
  `fx-copy`) are `bubbles: true, composed: true` so they escape the shadow root.
- **Registration is idempotent.** Every module guards with
  `if (!customElements.get(tag))` so HMR reloads never throw.
- **Stories mirror structure.** Storybook titles follow `Atoms/<Name>`,
  `Tokens/Overview`, and later `Molecules/<Name>`.

---

## Shadow DOM + CSS Custom Property Theming Contract

Atoms are `HTMLElement` subclasses that call
`attachShadow({ mode: 'open' })`. This creates a hard boundary, so the contract
must be explicit.

### 1. Theming flows one way: in through custom properties

Components **never** read a hard-coded colour. Every visual decision resolves
through a `--fx-*` token with a literal fallback:

```css
background: var(--fx-surface-elevated, #121316);
color: var(--fx-ink, #f7f8f8);
border: 1px solid var(--fx-border, rgba(255, 255, 255, 0.08));
```

Custom properties inherit through shadow boundaries, so a host page sets
`data-theme` (or overrides a token directly) and every atom follows with no
JavaScript involved.

### 2. Private custom properties use the `--_` prefix

Internal computed values (`--_height`, `--_padding`, `--_font-size`,
`--_ring-x`) are namespaced with a leading underscore. They are implementation
detail: never document them, never rely on them downstream, and never let them
collide with the public `--fx-*` surface.

### 3. Public styling hooks are `::part()`

Structural nodes carry `part` attributes (`part="button"`, `part="track"`,
`part="thumb"`, `part="input"`, `part="label"`). Consumers that need to reach
past the token layer use `::part()` rather than piercing the shadow root:

```css
fx-button::part(button) {
  letter-spacing: 0.02em;
}
```

### 4. Animation targets shadow nodes, never document nodes

GSAP is imported directly inside the atom module and targets nodes obtained
from `this.root.querySelector(...)`. There is no global selector, no
`document.querySelector`, and no animation registered at the document level —
so multiple instances never fight over the same tween.

### 5. Attribute → render is unidirectional

`attributeChangedCallback` calls the single `sync()` method. `sync()` reads
attributes, then writes DOM properties and internal attributes. Handlers call
`sync()` only via `setAttribute` / `toggleAttribute`, so there is exactly one
path from state to pixels.

### 6. Accessibility survives the boundary

- Native `<button>` and `<input>` live inside the shadow root, so focus,
  `:focus-visible`, and form semantics behave normally.
- Labels and helper text are wired with `for`/`id` and re-pointed through
  `aria-labelledby`, because ids do not cross shadow boundaries.
- `role="switch"` + `aria-checked` on the toggle; `aria-invalid` +
  `aria-errormessage` on the input; `aria-busy` on a loading button.
- The focus ring is `--fx-ring`, a two-stop shadow (surface gap + accent glow)
  that reads on both themes.

---

## Extracted Motion DNA

All values below were read from the `.exode` JSON in `references/sprint-1/`.
Where a reference shipped an explicit spring (`stiffness` / `damping`), those
numbers are quoted verbatim. Where it shipped only keyframes, the equivalent
spring is noted as *keyframe-derived* and the keyframe timings are preserved.

### Spring parameters

| Reference file | Spring input | `stiffness` | `damping` | `mass` | Used for |
| --- | --- | --- | --- | --- | --- |
| `spring-button.exode` | `stiffness` / `damping` | **340** | **22** | 1 | Press + release scale (`SPRINGS.snappy`) |
| `spring-shake.exode` | `Spring stiffness/damping` | **320** | **26** | 1 | Field focus settle |
| `spring-shake.exode` | `Shake stiffness/damping` | **450** | **12** | 1 | Error shake (`SPRINGS.shake`) |
| `toggle.exode` | keyframe-derived | **320** | **26** | 1 | Thumb travel (`SPRINGS.tactile`) |
| `day-night.exode` | `Spring stiffness/damping` | **320** | **26** | 1 | Day/night knob |
| `icon-sun-moon.exode` | `Spring stiffness/damping` | **320** | **26** | 1 | Sun/moon knob |
| `javascript-magnetic-button.exode` | `spring(S,'x',…,160,14)` | **160** | **14** | 1 | Pointer magnetism offset |
| `javascript-magnetic-button.exode` | `spring(S,'sc',…,300,18)` | **300** | **18** | 1 | Magnetic button scale (`SPRINGS.elastic`) |

> `spring-button.exode` clamps live input to `k ∈ [60,720]`, `c ∈ [4,60]`;
> `spring-shake.exode` to `k ∈ [40,900]`, `c ∈ [4,80]` (shake `k ∈ [50,1500]`,
> `c ∈ [1,80]`); the toggle widgets to `k ∈ [20,1200]`, `c ∈ [2,90]`. Defaults
> above are the shipped values, not the clamp centres.

### Timing durations

| Reference file | Animation | Duration |
| --- | --- | --- |
| `button.exode` | Button press | **0.34 s** (dip at `0.08 s`) |
| `button.exode` | Button hover in | **0.30 s** |
| `button.exode` | Button hover out | **0.20 s** |
| `button.exode` | Loading on / Loading off | **0.34 s** / **0.42 s** |
| `button.exode` | Spinner (looping) | **0.80 s** per revolution |
| `copy-button.exode` | Confirm (full cycle) | **1.70 s** |
| `copy-button.exode` | Copy hover in / hover out | **0.26 s** / **0.20 s** |
| `copy-button.exode` | Copy press | **0.34 s** |
| `toggle.exode` | Switch on | **0.70 s** |
| `toggle.exode` | Switch off | **0.46 s** |
| `toggle.exode` | Toggle hover in / hover out | **0.24 s** / **0.20 s** |

Mapped into `DURATIONS`: `instant 0.08`, `fast 0.20`, `normal 0.34`.

### Scale / squash-and-stretch ratios

| Reference file | Target | Motion |
| --- | --- | --- |
| `button.exode` | whole button | hover `1 → 1.03`; press `1.03 → 0.95` @ `0.08 s` → `1.03` @ `0.34 s` |
| `copy-button.exode` | whole button | hover `1 → 1.03`; press `1.03 → 0.95` @ `0.08 s` |
| `copy-button.exode` | copy icon | `1 → 0.6` (shrink out), `0.6 → 1` (spring pop back) |
| `toggle.exode` | thumb (`scaleX` only) | width `38 → 55.1 → 38` = **1.45×** squash at `t = 0.16 s` |
| `toggle.exode` | thumb hover | `1 → 1.06` over `0.24 s` |
| `toggle.exode` | focus ring | `scale 1 → 1.9`, opacity `0 → 0.7 → 0` |
| `spring-button.exode` | press deformation | `scaleX ×(1 + press·0.055)`, `scaleY ×(1 − press·0.04)` |

### Pointer-magnetism offsets

| Reference file | Parameter | Value |
| --- | --- | --- |
| `javascript-magnetic-button.exode` | `strength` | **0.35** of pointer offset |
| `javascript-magnetic-button.exode` | attraction radius | `170 · unit` |
| `javascript-magnetic-button.exode` | label multiplier | `1.6×` the body offset, clamped to ±12 % width / ±15 % height |
| `spring-button.exode` | tilt | offset ÷ (half + 40) × `3.2 u` (x), `2.4 u` (y), eased at `dt·9` |
| `javascript-magnetic-button.exode` | press scale | `0.94` inside, `1.04` hovered |

Atoms implement magnetism at `0.35 × 0.8 = 0.28` of the pointer offset so the
button leans without detaching from its layout box.

### State transitions

| Reference file | States |
| --- | --- |
| `button.exode` | `rest → in` (hover) → `out` (leave) → `in`; any → `press A ⇄ press B`; `loading off → on → back off` |
| `copy-button.exode` | `idle → play A ⇄ play B` (confirm replays); `rest → in → out → in`; any → `press A ⇄ press B` |
| `toggle.exode` | `off → on → back off → on`; `rest → in → out → in` |
| `spring-shake.exode` | `idle → error` (kick `14 px`) → settle; `focused`/`valid`/`submitted` driven |
| `day-night.exode` / `icon-sun-moon.exode` | single `checked` boolean drives the whole transition |

### Error-shake envelope (`spring-shake.exode`)

Distance **14 px**, stiffness **450**, damping **12**. Implemented as a damped
harmonic decay with preserved keyframe proportions:

```
+14px  →  −10.9px  →  +7.7px  →  −4.8px  →  +2.2px  →  0
```

---

## Extracted Motion DNA — Sprint 2

Read from `references/sprint-2/*.exode`. `Toast.exode` ships as a ZIP container
holding `document.json`; its animation tracks were parsed out of that file.

### Spring parameters

| Reference file | Spring input | `stiffness` | `damping` | `mass` | Preset |
| --- | --- | --- | --- | --- | --- |
| `dd-spring.exode` | `Spring Drop · Spring stiffness/damping` | **320** | **26** | 1 | `SPRINGS.drop` |
| `heat-fill.exode` | `Heat Shift Fill · Spring stiffness/damping` | **320** | **26** | 1 | `SPRINGS.slide` |
| `Toast.exode` | keyframe-derived (`0.46 s` travel settle) | **320** | **26** | 1 | `SPRINGS.toast` |
| `tab-bar.exode` | keyframe-derived (reuses the tactile thumb spring) | **320** | **26** | 1 | `SPRINGS.tactile` |

> Both widgets clamp live input to `k ∈ [20,1200]`, `c ∈ [2,90]`; the shipped
> default is 320/26. The tab bar itself ships no spring — only the pointer
> `applyState` clips below — so its pill settles on the existing
> `SPRINGS.tactile`, keeping Sprint 1 presets untouched.

### Timing durations

| Reference file | Animation | Duration |
| --- | --- | --- |
| `tab-bar.exode` | Tab pointer-down scale (`EaseOutCubic`) | **0.14 s** (`DURATIONS.tabPress`) |
| `tab-bar.exode` | Tab pointer-up / leave release (`EaseOutBack`) | **0.38 s** (`DURATIONS.tabRelease`) |
| `dd-spring.exode` | Menu reveal | **0.46 s** (`DURATIONS.dropOpen`) |
| `dd-spring.exode` | Menu dismissal (deliberately faster) | **0.18 s** (`DURATIONS.dropClose`) |
| `Toast.exode` | Enter — opacity lands `0.16 s`, transform settles `0.46 s`, clip ends `0.56 s` | **0.56 s** (`DURATIONS.toastEnter`) |
| `Toast.exode` | Exit — opacity `0 → 0.2 s`, full envelope | **0.22 s** (`DURATIONS.toastExit`) |
| `Toast.exode` | Tick stroke draw (`stroke.trimEnd` `0.24 → 0.56 s`) | **0.32 s** of draw |
| `heat-fill.exode` | Thumb tracking (spring settle) | spring, not clocked |

### Scale / stretch ratios

| Reference file | Target | Motion |
| --- | --- | --- |
| `tab-bar.exode` | Tab press | `1 → 1.06` (narrow tabs) / `1 → 1.08` (padded tabs), release on `EaseOutBack` |
| `tab-bar.exode` | Active pill (derived) | horizontal lens to **1.16×** at full travel, velocity-scaled by `travel / pillWidth` |
| `dd-spring.exode` | Menu | `scaleY 0.94 → 1` with `translateY 8 → 0`, origin on the anchored edge |
| `dd-spring.exode` | Option stagger | **28 ms** per option, entry from `translateY 4 px` |
| `Toast.exode` | Toast enter | `scale 0.92 → 1`, `y` travel **18 px** (reference `66 → 48`) over `0.46 s` |
| `Toast.exode` | Toast exit | `scale 1 → 0.95`, reversed travel, `0.22 s` |
| `Toast.exode` | Badge | `scale 0.4` held to `0.12 s`, then `0.4 → 1` by `0.5 s` |
| `heat-fill.exode` | Thumb drag | `scaleX 1.12 / scaleY 0.94` (directional squash only) |
| `heat-fill.exode` | Thumb hover | `1 → 1.06` |

### Tab-bar geometry notes

`tab-bar.exode` is a liquid-glass artboard, not a motion clip: a 999 px-radius
bar with 4 px padding and four tabs whose label widths (Home 32, New 26,
Radio 31, Library 43 at 10 px Inter/600) are all different. That unequal-width
reality is why the indicator is measured from `getBoundingClientRect()` per tab
rather than derived from a fixed track division.

### Audio shape (Sprint 2, derived)

No reference ships audio, so cues follow the motion grammar: a `playTick()`
contact on tab travel, menu open and slider step; `playSuccess()` on a success
toast; `playError()` on a danger toast. All peaks stay under `0.05` gain.

---

### Audio shape (derived, not from `.exode`)

The references ship no audio, so the synthesised palette is calibrated to the
*motion* feel: sub-`0.05` gain peaks, band-passed noise for contact, short sine
or triangle bodies for pitch. Ticks ~3.4 kHz contact; toggle glides 520→740 Hz
on, 620→430 Hz off; success is a rising fourth (784 → 1174.7 Hz); error is a
low-passed dual-sine thud at 190/146 Hz.

---

## Tier 1 Atoms

| Element | File | Attributes | Events |
| --- | --- | --- | --- |
| `<fx-button>` | `src/atoms/fx-button.ts` | `variant`, `size`, `magnetic`, `disabled`, `loading` | native `click` |
| `<fx-toggle>` | `src/atoms/fx-toggle.ts` | `checked`, `disabled`, `label` | `fx-change` → `{ checked }` |
| `<fx-input>` | `src/atoms/fx-input.ts` | `label`, `placeholder`, `value`, `type`, `error`, `helper`, `disabled` | `fx-input`, `fx-change` → `{ value }` |
| `<fx-copy-button>` | `src/atoms/fx-copy-button.ts` | `value`, `label`, `timeout`, `disabled` | `fx-copy` → `{ value, copied }` |

Public methods: `fx-input.triggerError(message?)`, `fx-input.focusInput()`.

---

## Tier 1 Atoms — Sprint 2 addition

| Element | File | Attributes | Events |
| --- | --- | --- | --- |
| `<fx-slider>` | `src/atoms/fx-slider.ts` | `label`, `min`, `max`, `step`, `value`, `unit`, `disabled`, `heat` | `fx-input` (live), `fx-change` (commit) → `{ value }` |

## Tier 1 Atoms — Batch 2A addition (structural & utility)

| Element | File | Attributes | Events |
| --- | --- | --- | --- |
| `<fx-icon>` | `src/atoms/fx-icon.ts` | `name`, `size` (`xs`\|`sm`\|`md`\|`lg`\|`xl`), `spin`, `label`; default slot for custom `<svg>` | none |
| `<fx-icon-button>` | `src/atoms/fx-icon-button.ts` | `label`, `variant` (`primary`\|`secondary`\|`ghost`), `size` (`sm`\|`md`\|`lg`), `shape` (`square`\|`circle`), `magnetic`, `disabled`, `loading` | native `click` |
| `<fx-close-button>` | `src/atoms/fx-close-button.ts` | `label` (default `Close`), `size` (`sm`\|`md`\|`lg`), `disabled` | `fx-close` (bubbles, composed) |
| `<fx-link>` | `src/atoms/fx-link.ts` | `href`, `external`, `variant` (`default`\|`muted`\|`accent`), `underline` (`hover`\|`always`\|`none`) | native `click` |
| `<fx-surface>` | `src/atoms/fx-surface.ts` | `elevation` (`0`\|`1`\|`2`), `padding` (`none`\|`sm`\|`md`\|`lg`), `radius` (`sm`\|`md`\|`lg`), `interactive`, `bordered` (default on; `bordered="false"` opts out) | none |
| `<fx-divider>` | `src/atoms/fx-divider.ts` | `orientation` (`horizontal`\|`vertical`), `inset`, `label`; default slot label | none |
| `<fx-kbd>` | `src/atoms/fx-kbd.ts` | `size` (`sm`\|`md`), `pressed` | none |
| `<fx-code>` | `src/atoms/fx-code.ts` | `variant` (`default`\|`accent`\|`subtle`), `copyable` | `fx-copy` → `{ value, copied }` |

`fx-icon` ships a 13-glyph registry (`close`, `arrow-up-right`, `check`, `copy`,
`chevron-down`, `chevron-right`, `search`, `plus`, `minus`, `info`, `alert`,
`external`, `sparkles`) at a uniform 1.5px stroke on a 24-unit grid; when
`name` is omitted it projects a slotted `<svg>` instead. `fx-surface` exposes
`part="surface"` for parent styling.

## Tier 2 Molecules

| Element | File | Attributes | Events |
| --- | --- | --- | --- |
| `<fx-tabs>` | `src/molecules/fx-tabs.ts` | `items` (JSON), `value`, `variant` (`segmented`\|`underline`), `disabled`; or slotted `<button role="tab" data-value>` | `fx-change` → `{ value, index }` |
| `<fx-dropdown>` | `src/molecules/fx-dropdown.ts` | `label`, `placeholder`, `value`, `options` (JSON), `disabled` | `fx-change` → `{ value, index }` |
| `<fx-toast-stack>` | `src/molecules/fx-toast-stack.ts` | `position` (`bottom-right`\|`top-right`\|`bottom-center`) | none (imperative API) |

Public methods: `fx-toast-stack.show(options) → ToastHandle`,
`fx-toast-stack.dismissAll()`, and the module-level `toast.show(...)` helper
that lazily mounts a single stack on `<body>`.

### Why these use `delegatesFocus: false`

`<fx-tabs>`, `<fx-dropdown>` and `<fx-slider>` each manage focus themselves —
roving `tabindex` across tabs, `aria-activedescendant` inside the listbox,
and a focusable track for the slider. Delegating focus to the host would move
focus off whichever node the component just focused, so these opt out (via the
`delegatesFocus` static on `FxElement`) while the Sprint 1 atoms keep it on.

### Notes on top-layer stacking

`<fx-dropdown>` uses the native **Popover API** (`popover="auto"`), so the menu
is promoted to the top layer and cannot be clipped by an ancestor's `overflow`.
Placement prefers **CSS anchor positioning** (`anchor-name` on the trigger,
`position-anchor` + `top: anchor(bottom)` on the menu, with
`position-try-fallbacks: flip-block`), and falls back to fixed-coordinate
placement computed from `getBoundingClientRect()` when `anchor()` is
unsupported. The anchor and popover live in the same shadow tree so the anchor
name resolves within one tree scope.

---

## Verification

`scratch-tools/verify.mjs` drives the built Storybook in headless Chrome via
`playwright-core` (system Chrome, no bundled browser). It asserts measured
pill geometry and mid-flight stretch, top-layer stacking, keyboard selection,
toast stacking/timers, slider pointer and keyboard input, plus reduced-motion
and light-theme behaviour. Run it with the static server up:

```bash
node scratch-tools/serve.mjs storybook-static 7007
node scratch-tools/verify.mjs
```

---

## References

Reference `.exode` JSON files live in `references/sprint-1/` and
`references/sprint-2/`. Do not edit them; they are the canonical motion source.
`Toast.exode` is a ZIP archive — expand it to read `document.json`.
