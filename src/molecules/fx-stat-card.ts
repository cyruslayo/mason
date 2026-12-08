import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-surface';
import '../atoms/fx-number-flow';
import '../atoms/fx-badge';
import '../atoms/fx-icon';
import { prefersReducedMotion } from '../tokens/motion';
import {
  agentStateStyles,
  normalizeAgentState,
  syncAgentState,
} from '../tokens/agent-state';
import type { AgentState } from '../tokens/agent-state';

type Trend = 'up' | 'down' | 'neutral';

const TRENDS: readonly Trend[] = ['up', 'down', 'neutral'];

const SPARK_WIDTH = 100;
const SPARK_HEIGHT = 34;
const SPARK_PAD = 3;

let sparkUid = 0;

const styles = `
  :host {
    display: block;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .card {
    position: relative;
    width: 100%;
  }

  .pulse {
    position: absolute;
    inset: 0;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid var(--fx-accent);
    opacity: 0;
    pointer-events: none;
    will-change: opacity;
  }

  /* A live value landing mid agent turn glows in the streaming tint instead. */
  .pulse[data-agent] {
    border-color: var(--fx-agent-streaming);
    box-shadow: 0 0 12px -3px var(--fx-agent-streaming);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink-muted);
    line-height: 1.3;
  }

  .label:empty { display: none; }

  .delta[hidden] { display: none; }
  .delta[data-trend="up"] { --_fg: var(--fx-success-text, var(--fx-success)); }
  .delta[data-trend="down"] { --_fg: var(--fx-danger-text, var(--fx-danger)); }

  .trend-icon {
    color: currentColor;
    transition: transform 160ms ease;
  }

  .delta[data-trend="down"] .trend-icon { transform: rotate(90deg); }
  .delta[data-trend="neutral"] .trend-icon { display: none; }

  .value-row {
    display: flex;
    align-items: baseline;
    margin-top: 10px;
  }

  .flow {
    font-size: 1.75rem;
    line-height: 1;
  }

  .spark {
    display: block;
    width: 100%;
    height: 44px;
    margin-top: 12px;
  }

  .spark[hidden] { display: none; }

  .spark-line {
    stroke: var(--fx-accent);
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  .stop-a {
    stop-color: var(--fx-accent);
    stop-opacity: 0.3;
  }

  .stop-b {
    stop-color: var(--fx-accent);
    stop-opacity: 0;
  }

  .spark-area { opacity: 1; }

  @media (prefers-reduced-motion: reduce) {
    .trend-icon { transition: none; }
  }
`;

const content = `
  <fx-surface class="card" part="surface" elevation="1" padding="md" radius="md">
    <span class="pulse" part="pulse" aria-hidden="true"></span>
    <div class="head" part="head">
      <span class="label" part="label"></span>
      <fx-badge class="delta" part="delta" size="sm" hidden>
        <fx-icon class="trend-icon" name="arrow-up-right" size="xs"></fx-icon>
        <span class="delta-text"></span>
      </fx-badge>
    </div>
    <div class="value-row" part="value">
      <fx-number-flow class="flow"></fx-number-flow>
    </div>
    <svg class="spark" part="sparkline" viewBox="0 0 ${SPARK_WIDTH} ${SPARK_HEIGHT}"
         preserveAspectRatio="none" aria-hidden="true" hidden>
      <defs>
        <linearGradient class="grad" x1="0" y1="0" x2="0" y2="1">
          <stop class="stop-a" offset="0%" />
          <stop class="stop-b" offset="100%" />
        </linearGradient>
      </defs>
      <path class="spark-area" />
      <path class="spark-line" fill="none" />
    </svg>
  </fx-surface>
`;

export class FxStatCard extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'label',
      'value',
      'value-prefix',
      'prefix',
      'suffix',
      'decimals',
      'delta',
      'trend',
      'sparkline',
      'agent-state',
    ];
  }

  private flow!: HTMLElement;
  private labelEl!: HTMLSpanElement;
  private deltaEl!: HTMLElement;
  private deltaText!: HTMLSpanElement;
  private pulseEl!: HTMLSpanElement;
  private spark!: SVGSVGElement;
  private area!: SVGPathElement;
  private line!: SVGPathElement;
  private grad!: SVGLinearGradientElement;

  private lastValue = 0;
  private lastSparkline: string | null = null;
  private didInit = false;

  private lastAgentState: AgentState | null = null;
  private disposeAgentState: (() => void) | null = null;

  protected styles(): string {
    return `${styles}${agentStateStyles}`;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.flow = this.query<HTMLElement>('.flow');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.deltaEl = this.query<HTMLElement>('.delta');
    this.deltaText = this.query<HTMLSpanElement>('.delta-text');
    this.pulseEl = this.query<HTMLSpanElement>('.pulse');
    this.spark = this.query<SVGSVGElement>('.spark');
    this.area = this.query<SVGPathElement>('.spark-area');
    this.line = this.query<SVGPathElement>('.spark-line');
    this.grad = this.query<SVGLinearGradientElement>('.grad');

    sparkUid += 1;
    const id = `fx-spark-${sparkUid}`;
    this.grad.id = id;
    this.area.setAttribute('fill', `url(#${id})`);
  }

  public get valuePrefix(): string {
    return this.getAttribute('value-prefix') ?? '';
  }

  public set valuePrefix(next: string) {
    if (next) this.setAttribute('value-prefix', next);
    else this.removeAttribute('value-prefix');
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
    const prev = this.lastAgentState ?? next;
    this.lastAgentState = next;
    this.disposeAgentState = syncAgentState(this, next, prev);
  }

  private safeTrend(): Trend {
    const raw = this.getAttribute('trend');
    return TRENDS.includes(raw as Trend) ? (raw as Trend) : 'neutral';
  }

  private numericAttr(name: string, fallback = 0): number {
    const raw = Number(this.getAttribute(name));
    return Number.isFinite(raw) ? raw : fallback;
  }

  protected sync(): void {
    if (!this.flow) return;

    const value = this.numericAttr('value');
    const decimals = Math.max(0, Math.floor(this.numericAttr('decimals')));
    const trend = this.safeTrend();
    const delta = this.getAttribute('delta') ?? '';

    this.labelEl.textContent = this.getAttribute('label') ?? '';

    setAttr(this.flow, 'value', String(value));
    setAttr(
      this.flow,
      'prefix',
      this.getAttribute('value-prefix') ?? this.getAttribute('prefix') ?? '',
    );
    setAttr(this.flow, 'suffix', this.getAttribute('suffix') ?? '');
    setAttr(this.flow, 'decimals', String(decimals));

    this.deltaEl.hidden = delta.length === 0;
    this.deltaText.textContent = delta;
    this.deltaEl.dataset.trend = trend;
    setAttr(
      this.deltaEl,
      'variant',
      trend === 'up' ? 'success' : trend === 'down' ? 'danger' : 'default',
    );

    if (!this.hasAttribute('agent-state')) this.setAttribute('agent-state', 'idle');
    this.applyAgentState();

    if (this.didInit && value !== this.lastValue) {
      // During an active agent turn a live value change reads as data landing;
      // pulse the hairline whether the card is streaming or freshly updated.
      const agentStreaming =
        this.lastAgentState === 'streaming' || this.lastAgentState === 'updated';
      this.pulse(agentStreaming);
    }
    this.lastValue = value;
    this.didInit = true;

    const sparkline = this.getAttribute('sparkline');
    if (sparkline !== this.lastSparkline) {
      this.lastSparkline = sparkline;
      this.buildSparkline(sparkline);
    }
  }

  /** Hairline border pulse on a live value change. */
  private pulse(agentStreaming = false): void {
    if (agentStreaming) this.pulseEl.dataset.agent = '';
    else delete this.pulseEl.dataset.agent;

    gsap.killTweensOf(this.pulseEl);
    if (prefersReducedMotion()) {
      gsap.set(this.pulseEl, { opacity: 0 });
      return;
    }
    gsap.fromTo(
      this.pulseEl,
      { opacity: 0 },
      {
        opacity: 0.9,
        duration: 0.12,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
        onComplete: () => gsap.set(this.pulseEl, { opacity: 0 }),
      },
    );
  }

  private buildSparkline(raw: string | null): void {
    const values = (raw ?? '')
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((part) => Number.isFinite(part));

    if (values.length < 2) {
      this.spark.setAttribute('hidden', '');
      return;
    }

    this.spark.removeAttribute('hidden');

    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const step = SPARK_WIDTH / (values.length - 1);
    const inner = SPARK_HEIGHT - SPARK_PAD * 2;

    const points = values.map((entry, index) => {
      const x = index * step;
      const y = SPARK_PAD + (1 - (entry - min) / span) * inner;
      return `${x.toFixed(2)} ${y.toFixed(2)}`;
    });

    const lineD = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${point}`)
      .join(' ');
    const areaD = `M0 ${SPARK_HEIGHT} ${points.map((point) => `L${point}`).join(' ')} L${SPARK_WIDTH} ${SPARK_HEIGHT} Z`;

    this.line.setAttribute('d', lineD);
    this.area.setAttribute('d', areaD);

    this.animateSparkline();
  }

  private animateSparkline(): void {
    gsap.killTweensOf([this.line, this.area]);

    if (prefersReducedMotion()) {
      gsap.set(this.line, { strokeDasharray: 'none', strokeDashoffset: 0 });
      gsap.set(this.area, { opacity: 1 });
      return;
    }

    const length = this.line.getTotalLength();
    gsap.set(this.line, { strokeDasharray: length, strokeDashoffset: length });
    gsap.to(this.line, {
      strokeDashoffset: 0,
      duration: 0.9,
      ease: 'power2.out',
    });
    gsap.fromTo(
      this.area,
      { opacity: 0 },
      { opacity: 1, duration: 0.5, ease: 'power2.out', delay: 0.08 },
    );
  }

  disconnectedCallback(): void {
    gsap.killTweensOf([this.line, this.area, this.pulseEl]);
    this.disposeAgentState?.();
    this.disposeAgentState = null;
  }
}

if (!customElements.get('fx-stat-card')) {
  customElements.define('fx-stat-card', FxStatCard);
}
