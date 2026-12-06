/**
 * First-class agentic surface states.
 *
 * A single reusable grammar for AI / A2UI surfaces so every container that can
 * host a streamed, thinking or human-in-the-loop agent shares one coherent
 * visual, accessibility and audio language. Containers opt in by:
 *
 *  1. adding `agent-state` to their observed attributes,
 *  2. appending {@link agentStateStyles} to their shadow stylesheet,
 *  3. calling {@link syncAgentState} whenever the state resolves.
 *
 * The visuals are pure CSS on `:host`, so they cost nothing at rest and never
 * touch the container's internal layout. The motion layer is compositor-only
 * (`transform` / `opacity`) and collapses cleanly under reduced motion while
 * every state keeps a distinct static hairline colour.
 */

import { playSuccess, playTick } from './audio';

export type AgentState =
  | 'idle'
  | 'thinking'
  | 'streaming'
  | 'updated'
  | 'needs-approval';

/** Canonical iteration order — mirrors the lifecycle of a live agent turn. */
export const AGENT_STATES: readonly AgentState[] = [
  'idle',
  'thinking',
  'streaming',
  'updated',
  'needs-approval',
];

/** Coerce an arbitrary attribute string into a known state (default `idle`). */
export const normalizeAgentState = (raw: string | null): AgentState => {
  const value = (raw ?? '').trim().toLowerCase();
  return (AGENT_STATES as readonly string[]).includes(value)
    ? (value as AgentState)
    : 'idle';
};

export interface SyncAgentStateOptions {
  /**
   * When the state settles on `updated`, automatically return to `idle` after
   * this many milliseconds so the celebratory flash cleanly falls back to rest.
   * The `650ms` CSS flash already fades the glow to rest; this additionally
   * resets the *attribute* so a bound state machine returns to `idle` too.
   * Pass `0` (the default) to keep `updated` persistent until changed.
   */
  autoClearUpdatedMs?: number;
  /** Skip the audio cue (visuals + event still fire). */
  silent?: boolean;
}

/**
 * Shadow-DOM stylesheet shared by every agent-aware container.
 *
 * `::before` is the static perimeter frame. Because the opaque content surface
 * paints over the host box, the frame is expressed as an outer `box-shadow`
 * ring + halo that lives just outside that box, so it stays visible around the
 * content without ever covering it. `::after` is the compositor-only animated
 * highlight (sweep / pulse) painted above the surface with `pointer-events`
 * disabled. Containers may override the corner radius with
 * `--fx-agent-radius`.
 */
export const agentStateStyles = `
  :host {
    position: relative;
  }

  :host::before,
  :host::after {
    content: "";
    position: absolute;
    pointer-events: none;
    border-radius: var(--fx-agent-radius, var(--fx-radius-md, 10px));
    opacity: 0;
  }

  /* Static perimeter frame — ring + halo drawn just outside the host box. */
  :host::before {
    inset: 0;
    transition: opacity 180ms ease, box-shadow 200ms ease;
  }

  /* Compositor-only animated highlight, painted above the content surface. */
  :host::after {
    inset: 0;
  }

  /* ── idle — resting surface, zero overhead ─────────────────────────── */
  :host([agent-state="idle"])::before,
  :host([agent-state="idle"])::after {
    opacity: 0;
  }

  /* ── thinking — luminous directional hairline sweep along the top edge ─ */
  :host([agent-state="thinking"])::before {
    opacity: 1;
    box-shadow: 0 0 0 1px var(--fx-agent-thinking);
  }

  :host([agent-state="thinking"])::after {
    inset: 0 0 auto 0;
    height: 2px;
    width: 30%;
    background: linear-gradient(
      90deg,
      transparent,
      var(--fx-agent-thinking),
      transparent
    );
    animation: fx-agent-thinking-sweep 2600ms cubic-bezier(0.4, 0, 0.2, 1) infinite;
  }

  /* ── streaming — crisp live accent hairline + rhythmic corner pulse ─── */
  :host([agent-state="streaming"])::before {
    opacity: 1;
    box-shadow:
      0 0 0 1px var(--fx-agent-streaming),
      0 0 12px -2px var(--fx-agent-streaming);
  }

  :host([agent-state="streaming"])::after {
    inset: -3px -3px auto auto;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      var(--fx-agent-streaming) 0%,
      transparent 70%
    );
    animation: fx-agent-streaming-pulse 1400ms ease-in-out infinite;
  }

  /* ── updated — one-shot celebratory flash, settling to rest ─────────── */
  :host([agent-state="updated"])::before {
    animation: fx-agent-updated-flash 650ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  /* ── needs-approval — steady warm amber attention border + soft halo ── */
  :host([agent-state="needs-approval"])::before {
    opacity: 1;
    box-shadow:
      0 0 0 1px var(--fx-agent-approval),
      0 0 0 4px color-mix(in srgb, var(--fx-agent-approval) 16%, transparent),
      0 0 18px -2px var(--fx-agent-approval);
  }

  @keyframes fx-agent-thinking-sweep {
    0% { transform: translateX(-10%); opacity: 0; }
    12% { opacity: 1; }
    80% { opacity: 1; }
    100% { transform: translateX(235%); opacity: 0; }
  }

  @keyframes fx-agent-streaming-pulse {
    0%, 100% { transform: scale(0.6); opacity: 0.25; }
    50% { transform: scale(1.15); opacity: 1; }
  }

  @keyframes fx-agent-updated-flash {
    0% {
      opacity: 1;
      box-shadow:
        0 0 0 1px var(--fx-agent-updated),
        0 0 22px -2px var(--fx-agent-updated);
    }
    55% {
      opacity: 1;
      box-shadow:
        0 0 0 1px var(--fx-agent-updated),
        0 0 12px -4px var(--fx-agent-updated);
    }
    100% {
      opacity: 0;
      box-shadow: 0 0 0 1px var(--fx-agent-updated);
    }
  }

  /* Reduced motion: kill every sweep / pulse, keep clean static hairlines so
     each state stays visually distinguishable without any travel. */
  @media (prefers-reduced-motion: reduce) {
    :host::after {
      animation: none !important;
      opacity: 0 !important;
    }

    :host([agent-state="thinking"])::before,
    :host([agent-state="streaming"])::before,
    :host([agent-state="needs-approval"])::before {
      animation: none !important;
    }

    :host([agent-state="updated"])::before {
      animation: none !important;
      opacity: 1;
      box-shadow: 0 0 0 1px var(--fx-agent-updated);
    }
  }
`;

/**
 * Apply an agent state to a container host.
 *
 * - `aria-busy="true"` during `thinking` / `streaming`, removed otherwise.
 * - A restrained audio cue on meaningful transitions (`needs-approval` →
 *   tick, `updated` → success); `playTick` / `playSuccess` already respect the
 *   global mute switch and reduced motion.
 * - A bubbling, composed `fx-agent-state-change` event whenever the state
 *   genuinely changes.
 *
 * Returns a disposer that cancels any pending auto-clear timer. Call it when
 * the element disconnects or before applying the next state.
 */
export const syncAgentState = (
  host: HTMLElement,
  next: AgentState,
  prev: AgentState,
  options: SyncAgentStateOptions = {},
): (() => void) => {
  const busy = next === 'thinking' || next === 'streaming';
  if (busy) {
    if (host.getAttribute('aria-busy') !== 'true') host.setAttribute('aria-busy', 'true');
  } else if (host.hasAttribute('aria-busy')) {
    host.removeAttribute('aria-busy');
  }

  if (next !== prev) {
    if (!options.silent) {
      if (next === 'needs-approval') playTick();
      else if (next === 'updated') playSuccess();
    }

    host.dispatchEvent(
      new CustomEvent<{ state: AgentState; previous: AgentState }>(
        'fx-agent-state-change',
        { detail: { state: next, previous: prev }, bubbles: true, composed: true },
      ),
    );
  }

  let timer: number | undefined;
  const clearMs = options.autoClearUpdatedMs ?? 0;
  if (next === 'updated' && clearMs > 0 && typeof window !== 'undefined') {
    timer = window.setTimeout(() => {
      if (host.getAttribute('agent-state') === 'updated') {
        host.setAttribute('agent-state', 'idle');
      }
    }, clearMs);
  }

  return () => {
    if (timer !== undefined && typeof window !== 'undefined') {
      window.clearTimeout(timer);
      timer = undefined;
    }
  };
};
