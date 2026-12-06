import { FxElement } from './base';
import {
  agentStateStyles,
  normalizeAgentState,
  syncAgentState,
} from '../tokens/agent-state';
import type { AgentState } from '../tokens/agent-state';

type Elevation = '0' | '1' | '2';
type Padding = 'none' | 'sm' | 'md' | 'lg';
type Radius = 'sm' | 'md' | 'lg';

const ELEVATIONS: readonly Elevation[] = ['0', '1', '2'];
const PADDINGS: readonly Padding[] = ['none', 'sm', 'md', 'lg'];
const RADII: readonly Radius[] = ['sm', 'md', 'lg'];

const styles = `
  :host {
    display: block;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .surface {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    border: 1px solid var(--fx-border);
    background-color: var(--fx-surface-elevated);
    color: var(--fx-ink);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18));
    transition:
      background-color 200ms ease,
      border-color 200ms ease,
      box-shadow 200ms ease;
  }

  .surface::before {
    content: "";
    position: absolute;
    inset: 0 0 auto 0;
    height: 52%;
    background: var(--fx-sheen);
    opacity: 0.6;
    pointer-events: none;
    z-index: -1;
    transition:
      opacity 220ms ease,
      transform 220ms ease;
  }

  :host([elevation="0"]) .surface {
    background-color: var(--fx-surface);
    box-shadow: none;
  }

  :host([elevation="1"]) .surface {
    background-color: var(--fx-surface-elevated);
    box-shadow: var(--fx-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.18));
  }

  :host([elevation="2"]) .surface {
    background-color: var(--fx-surface-hover);
    box-shadow: var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.24));
  }

  :host([padding="none"]) .surface { padding: 0; }
  :host([padding="sm"]) .surface { padding: 12px; }
  :host([padding="md"]) .surface { padding: 16px; }
  :host([padding="lg"]) .surface { padding: 24px; }

  :host([radius="sm"]) .surface { border-radius: var(--fx-radius-sm, 6px); }
  :host([radius="md"]) .surface { border-radius: var(--fx-radius-md, 10px); }
  :host([radius="lg"]) .surface { border-radius: 16px; }

  /* Border is on by default; opt out with bordered="false". */
  :host([bordered="false"]) .surface {
    border-color: transparent;
  }

  :host([interactive]) .surface {
    cursor: pointer;
  }

  :host([interactive]) .surface:hover {
    border-color: var(--fx-border-strong);
    box-shadow: var(--fx-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.24));
  }

  :host([interactive]) .surface:hover::before {
    opacity: 0.95;
    transform: translateY(-2px);
  }
`;

const content = `
  <div class="surface" part="surface"><slot></slot></div>
`;

export class FxSurface extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['elevation', 'padding', 'radius', 'interactive', 'bordered', 'agent-state'];
  }

  protected styles(): string {
    return `${styles}${agentStateStyles}`;
  }

  protected content(): string {
    return content;
  }

  private lastAgentState: AgentState | null = null;
  private disposeAgentState: (() => void) | null = null;

  protected init(): void {
    // Normalisation happens in sync(); nothing to cache.
  }

  public get agentState(): AgentState {
    return normalizeAgentState(this.getAttribute('agent-state'));
  }

  public set agentState(next: AgentState) {
    this.setAttribute('agent-state', next);
  }

  private applyAgentState(): void {
    const next = normalizeAgentState(this.getAttribute('agent-state'));
    if (next === this.lastAgentState) return;
    this.disposeAgentState?.();
    // First paint seeds silently (prev === next) so no spurious change event.
    const prev = this.lastAgentState ?? next;
    this.lastAgentState = next;
    this.disposeAgentState = syncAgentState(this, next, prev);
  }

  disconnectedCallback(): void {
    this.disposeAgentState?.();
    this.disposeAgentState = null;
  }

  private safeElevation(): Elevation {
    const raw = this.getAttribute('elevation');
    return ELEVATIONS.includes(raw as Elevation) ? (raw as Elevation) : '1';
  }

  private safePadding(): Padding {
    const raw = this.getAttribute('padding');
    return PADDINGS.includes(raw as Padding) ? (raw as Padding) : 'md';
  }

  private safeRadius(): Radius {
    const raw = this.getAttribute('radius');
    return RADII.includes(raw as Radius) ? (raw as Radius) : 'md';
  }

  protected sync(): void {
    if (!this.root.querySelector('.surface')) return;

    // Guarded writes: setting an observed attribute always fires
    // attributeChangedCallback, even when the value is unchanged.
    const elevation = this.safeElevation();
    if (this.getAttribute('elevation') !== elevation) {
      this.setAttribute('elevation', elevation);
    }

    const padding = this.safePadding();
    if (this.getAttribute('padding') !== padding) {
      this.setAttribute('padding', padding);
    }

    const radius = this.safeRadius();
    if (this.getAttribute('radius') !== radius) {
      this.setAttribute('radius', radius);
    }

    if (!this.hasAttribute('agent-state')) this.setAttribute('agent-state', 'idle');
    this.applyAgentState();
  }
}

if (!customElements.get('fx-surface')) {
  customElements.define('fx-surface', FxSurface);
}
