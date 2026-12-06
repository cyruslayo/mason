import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { chartDrawVars } from '../tokens/motion';
import { prefersReducedMotion } from '../tokens/motion';
import { Spring2D } from '../tokens/physics';
import type { Vec2 } from '../tokens/physics';
import {
  agentStateStyles,
  normalizeAgentState,
  syncAgentState,
} from '../tokens/agent-state';
import type { AgentState } from '../tokens/agent-state';
import '../atoms/fx-number-flow';

type ChartType = 'line' | 'area' | 'bar' | 'donut';

interface DataPoint {
  label: string;
  value: number;
}

interface Series {
  name: string;
  color?: string;
  data: DataPoint[];
}

const TYPES: readonly ChartType[] = ['line', 'area', 'bar', 'donut'];

const PALETTE = [
  'var(--fx-accent)',
  '#a78bfa',
  '#34d399',
  '#f5a623',
  '#f472b6',
  '#38bdf8',
];

const parseSeries = (raw: string | null): Series[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): Series[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<Series> & { data?: unknown };
      if (typeof candidate.name !== 'string' || !Array.isArray(candidate.data)) return [];
      const data = candidate.data.flatMap((point): DataPoint[] => {
        if (point === null || typeof point !== 'object') return [];
        const p = point as Partial<DataPoint>;
        if (typeof p.label !== 'string') return [];
        const value = Number(p.value);
        return [{ label: p.label, value: Number.isFinite(value) ? value : 0 }];
      });
      return [
        {
          name: candidate.name,
          color: typeof candidate.color === 'string' ? candidate.color : undefined,
          data,
        },
      ];
    });
  } catch {
    return [];
  }
};

let gradientUid = 0;

const SVG_NS = 'http://www.w3.org/2000/svg';

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
    color: var(--fx-ink);
  }

  :host([hidden]) { display: none; }
  :host(:focus-visible) { outline: none; }

  /* Match the agent-state perimeter frame to the rounded chart surface. */
  :host {
    --fx-agent-radius: var(--fx-radius-lg, 14px);
  }

  .root {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
  }

  :host([focused]) .root {
    box-shadow: var(--fx-ring);
  }

  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
  }

  .titles {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .title {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
  }

  .title:empty { display: none; }

  .readout-label {
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
    color: var(--fx-ink-muted);
    min-height: 1em;
  }

  .readout {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    flex: none;
  }

  .readout fx-number-flow {
    font-size: 1.375rem;
    line-height: 1;
  }

  .plot {
    position: relative;
    width: 100%;
  }

  .svg {
    display: block;
    width: 100%;
    overflow: visible;
    touch-action: none;
  }

  .grid-line {
    stroke: var(--fx-border);
    stroke-width: 1;
    shape-rendering: crispEdges;
  }

  .axis-label {
    fill: var(--fx-ink-muted);
    font-size: 10px;
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: 0.02em;
  }

  .series-line {
    fill: none;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  .series-area { stroke: none; }

  .bar {
    transform-box: fill-box;
    transform-origin: bottom;
    rx: 4;
  }

  .donut-track {
    fill: none;
    stroke: var(--fx-surface-hover);
    opacity: 0.6;
  }

  .donut-seg {
    fill: none;
    stroke-linecap: butt;
    transition: opacity 160ms ease;
    cursor: pointer;
  }

  .donut-seg[data-dim] { opacity: 0.32; }

  .crosshair-line {
    stroke: var(--fx-border-strong);
    stroke-width: 1;
    stroke-dasharray: 3 3;
    opacity: 0;
    pointer-events: none;
  }

  .crosshair-dot {
    fill: var(--fx-surface-elevated);
    stroke-width: 2.4;
    opacity: 0;
    pointer-events: none;
  }

  .readout-bubble { opacity: 0; pointer-events: none; }

  .readout-bg {
    fill: var(--fx-surface-hover);
    stroke: var(--fx-border-strong);
    stroke-width: 1;
  }

  .readout-text {
    fill: var(--fx-ink);
    font-size: 11px;
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    font-weight: 600;
  }

  .readout-cat {
    fill: var(--fx-ink-muted);
    font-size: 9px;
    font-family: var(--fx-font-mono);
    letter-spacing: 0.04em;
  }

  .overlay { fill: transparent; cursor: crosshair; }

  :host([interactive="false"]) .overlay { cursor: default; }

  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .legend[hidden] { display: none; }

  .legend-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 5px 11px 5px 9px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 140ms ease, border-color 140ms ease, opacity 140ms ease;
  }

  .legend-pill:hover { background: var(--fx-surface-hover); }
  .legend-pill[data-off] { opacity: 0.42; }

  .legend-pill:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .legend-swatch {
    width: 9px;
    height: 9px;
    flex: none;
    border-radius: 3px;
    background: currentColor;
  }

  .legend-name { white-space: nowrap; }

  .empty-note {
    fill: var(--fx-ink-muted);
    font-size: 12px;
    font-family: var(--fx-font-sans);
  }

  @media (prefers-reduced-motion: reduce) {
    .donut-seg,
    .legend-pill {
      transition: none;
    }
  }
`;

const content = `
  <div class="root" part="root">
    <div class="head" part="head">
      <div class="titles">
        <p class="title" part="title"></p>
        <span class="readout-label" part="readout-label"></span>
      </div>
      <div class="readout" part="readout"><fx-number-flow class="flow"></fx-number-flow></div>
    </div>
    <div class="plot" part="plot">
      <svg class="svg" part="svg" role="img" aria-label="Chart"></svg>
    </div>
    <div class="legend" part="legend"></div>
  </div>
`;

interface Layout {
  padL: number;
  padR: number;
  padT: number;
  padB: number;
  plotW: number;
  plotH: number;
  baseline: number;
}

export class FxChart extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return [
      'type',
      'title',
      'series',
      'height',
      'show-grid',
      'show-legend',
      'value-prefix',
      'value-suffix',
      'interactive',
      'agent-state',
    ];
  }

  private titleEl!: HTMLParagraphElement;
  private readoutLabel!: HTMLSpanElement;
  private flow!: HTMLElement;
  private svg!: SVGSVGElement;
  private legend!: HTMLDivElement;

  private series: Series[] = [];
  private hiddenSeries = new Set<number>();
  private width = 600;
  private activeIndex: number | null = null;

  private crosshairLine: SVGLineElement | null = null;
  private bubble: SVGGElement | null = null;
  private bubbleBg!: SVGRectElement;
  private bubbleText!: SVGTextElement;
  private bubbleCat!: SVGTextElement;
  private dots: SVGCircleElement[] = [];
  private donutSegs: SVGCircleElement[] = [];

  private xAt: (index: number) => number = () => 0;
  private yAt: (value: number) => number = () => 0;
  private pointCount = 0;
  private donutCenter: { cx: number; cy: number } | null = null;

  private resizeObserver: ResizeObserver | null = null;
  private gradientId = '';

  /* Magnetic crosshair: a 160/14 Spring2D carries (x, top-point y) so the
     scrub glides with organic lag and reverses with preserved momentum. */
  private crosshairSpring: Spring2D | null = null;
  private scrubFrame: { dotYs: number[]; bubbleWidth: number } | null = null;

  private lastAgentState: AgentState | null = null;
  private disposeAgentState: (() => void) | null = null;

  protected styles(): string {
    return `${styles}${agentStateStyles}`;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.titleEl = this.query<HTMLParagraphElement>('.title');
    this.readoutLabel = this.query<HTMLSpanElement>('.readout-label');
    this.flow = this.query<HTMLElement>('.flow');
    this.svg = this.query<SVGSVGElement>('.svg');
    this.legend = this.query<HTMLDivElement>('.legend');

    gradientUid += 1;
    this.gradientId = `fx-chart-grad-${gradientUid}`;

    this.setAttribute('tabindex', '0');
    this.addEventListener('focus', this.onFocus);
    this.addEventListener('blur', this.onBlur);
    this.addEventListener('keydown', this.onKeyDown);

    this.svg.addEventListener('pointermove', this.onPointerMove);
    this.svg.addEventListener('pointerleave', this.onPointerLeave);
    this.svg.addEventListener('click', this.onPointerClick);

    this.crosshairSpring = new Spring2D(
      { x: 0, y: 0 },
      {
        preset: 'magnetic',
        restDelta: 0.05,
        restVelocity: 0.05,
        onUpdate: (value) => this.paintCrosshair(value),
      },
    );

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.svg);
    }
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

  private onResize(): void {
    const rect = this.svg.getBoundingClientRect();
    const width = Math.max(160, Math.round(rect.width) || this.width);
    if (width === this.width) return;
    this.measure();
    this.renderAll();
  }

  private type(): ChartType {
    const raw = this.getAttribute('type');
    return TYPES.includes(raw as ChartType) ? (raw as ChartType) : 'area';
  }

  private height(): number {
    const raw = Number(this.getAttribute('height'));
    return Number.isFinite(raw) && raw > 0 ? raw : 240;
  }

  private grid(): boolean {
    return this.getAttribute('show-grid') !== 'false';
  }

  private showLegend(): boolean {
    return this.getAttribute('show-legend') !== 'false';
  }

  private interactive(): boolean {
    return this.getAttribute('interactive') !== 'false';
  }

  private valuePrefix(): string {
    return this.getAttribute('value-prefix') ?? '';
  }

  private valueSuffix(): string {
    return this.getAttribute('value-suffix') ?? '';
  }

  private colorOf(index: number): string {
    return this.series[index]?.color || PALETTE[index % PALETTE.length];
  }

  protected sync(): void {
    if (!this.svg) return;

    this.titleEl.textContent = this.getAttribute('title') ?? '';
    this.series = parseSeries(this.getAttribute('series'));

    if (!this.hasAttribute('agent-state')) this.setAttribute('agent-state', 'idle');
    this.applyAgentState();

    for (const index of [...this.hiddenSeries]) {
      if (index >= this.series.length) this.hiddenSeries.delete(index);
    }

    setAttr(this.flow, 'prefix', this.valuePrefix());
    setAttr(this.flow, 'suffix', this.valueSuffix());

    this.measure();
    this.renderLegend();
    this.renderAll();
  }

  private measure(): void {
    if (!this.svg) return;
    const rect = this.svg.getBoundingClientRect();
    this.width = Math.max(160, Math.round(rect.width) || this.width);
    this.svg.setAttribute('height', String(this.height()));
  }

  private layout(): Layout {
    const padL = 48;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const h = this.height();
    return {
      padL,
      padR,
      padT,
      padB,
      plotW: Math.max(1, this.width - padL - padR),
      plotH: Math.max(1, h - padT - padB),
      baseline: h - padB,
    };
  }

  private activeSeries(): Array<{ index: number; series: Series }> {
    return this.series
      .map((series, index) => ({ index, series }))
      .filter((entry) => !this.hiddenSeries.has(entry.index));
  }

  private labels(): string[] {
    const primary = this.series[0];
    return primary ? primary.data.map((point) => point.label) : [];
  }

  private renderAll(): void {
    if (!this.svg) return;

    this.svg.setAttribute('viewBox', `0 0 ${this.width} ${this.height()}`);
    this.svg.setAttribute('height', String(this.height()));
    this.svg.setAttribute('preserveAspectRatio', 'none');

    this.svg.replaceChildren();
    this.crosshairLine = null;
    this.bubble = null;
    this.dots = [];
    this.donutSegs = [];
    this.donutCenter = null;
    this.pointCount = 0;
    this.activeIndex = null;
    this.scrubFrame = null;
    this.crosshairSpring?.stop();

    const visible = this.activeSeries();
    if (visible.length === 0 || visible.every((entry) => entry.series.data.length === 0)) {
      const empty = this.svgEl('text', { x: String(this.width / 2), y: String(this.height() / 2), 'text-anchor': 'middle', class: 'empty-note' });
      empty.textContent = 'No data';
      this.svg.append(empty);
      this.updateHeaderReadout(null);
      return;
    }

    if (this.type() === 'donut') this.renderDonut();
    else this.renderCartesian();

    this.renderReadoutLayer();
    this.animateDrawIn();
    this.updateHeaderReadout(null);
  }

  private svgEl<K extends keyof SVGElementTagNameMap>(
    tag: K,
    attrs: Record<string, string> = {},
  ): SVGElementTagNameMap[K] {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }

  /* ---- cartesian ---------------------------------------------------- */

  private renderCartesian(): void {
    const layout = this.layout();
    const labels = this.labels();
    const visible = this.activeSeries();

    const values: number[] = [];
    for (const entry of visible) {
      for (const point of entry.series.data) values.push(point.value);
    }

    const type = this.type();
    const includeZero = type === 'area' || type === 'bar';
    let min = Math.min(...values);
    let max = Math.max(...values);
    if (includeZero) min = Math.min(0, min);
    if (max === min) max = min + 1;
    const span = max - min;

    const count = labels.length;
    const xAt = (index: number): number => {
      if (count <= 1) return layout.padL + layout.plotW / 2;
      return layout.padL + (index / (count - 1)) * layout.plotW;
    };
    const yAt = (value: number): number =>
      layout.padT + (1 - (value - min) / span) * layout.plotH;

    if (this.grid()) this.renderGrid(layout, min, span, yAt);

    if (type === 'bar') {
      this.renderBars(layout, visible, min, span, count);
    } else {
      const defs = this.svgEl('defs');
      this.svg.append(defs);
      this.renderLines(layout, visible, defs, xAt, yAt, type);
    }

    const maxTicks = Math.max(2, Math.floor(layout.plotW / 70));
    const step = Math.max(1, Math.ceil(count / maxTicks));
    for (let i = 0; i < count; i += step) {
      const text = this.svgEl('text', {
        class: 'axis-label',
        x: String(xAt(i)),
        y: String(this.height() - 8),
        'text-anchor': 'middle',
      });
      text.textContent = labels[i] ?? '';
      this.svg.append(text);
    }

    this.crosshairLine = this.svgEl('line', {
      class: 'crosshair-line',
      y1: String(layout.padT),
      y2: String(layout.baseline),
    });
    this.svg.append(this.crosshairLine);

    for (let i = 0; i < visible.length; i += 1) {
      const dot = this.svgEl('circle', {
        class: 'crosshair-dot',
        r: '4',
        stroke: this.colorOf(visible[i].index),
      });
      this.svg.append(dot);
      this.dots.push(dot);
    }

    const overlay = this.svgEl('rect', {
      class: 'overlay',
      x: String(layout.padL),
      y: String(layout.padT),
      width: String(layout.plotW),
      height: String(layout.plotH),
    });
    this.svg.append(overlay);

    this.xAt = xAt;
    this.yAt = yAt;
    this.pointCount = count;
  }

  private renderGrid(
    layout: Layout,
    min: number,
    span: number,
    yAt: (value: number) => number,
  ): void {
    const lines = 4;
    for (let i = 0; i <= lines; i += 1) {
      const value = min + (span * i) / lines;
      const y = yAt(value);
      this.svg.append(
        this.svgEl('line', {
          class: 'grid-line',
          x1: String(layout.padL),
          x2: String(layout.padL + layout.plotW),
          y1: String(y),
          y2: String(y),
        }),
      );

      const label = this.svgEl('text', {
        class: 'axis-label',
        x: String(layout.padL - 8),
        y: String(y + 3),
        'text-anchor': 'end',
      });
      label.textContent = this.formatAxis(value);
      this.svg.append(label);
    }
  }

  private formatAxis(value: number): string {
    if (Math.abs(value) >= 1000) {
      const k = value / 1000;
      return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
    }
    return String(Number(value.toFixed(1)));
  }

  private smoothPath(points: Array<{ x: number; y: number }>): string {
    if (points.length === 0) return '';
    if (points.length === 1) return `M${points[0].x},${points[0].y}`;
    let d = `M${points[0].x},${points[0].y}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[i - 1] ?? points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] ?? p2;
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
    }
    return d;
  }

  private renderLines(
    layout: Layout,
    visible: Array<{ index: number; series: Series }>,
    defs: SVGDefsElement,
    xAt: (index: number) => number,
    yAt: (value: number) => number,
    type: ChartType,
  ): void {
    for (const entry of visible) {
      const color = this.colorOf(entry.index);
      const points = entry.series.data.map((point, i) => ({ x: xAt(i), y: yAt(point.value) }));
      const lineD = this.smoothPath(points);

      if (type === 'area' && points.length > 0) {
        const areaD =
          lineD +
          ` L${points[points.length - 1].x},${layout.baseline} L${points[0].x},${layout.baseline} Z`;

        const gid = `${this.gradientId}-${entry.index}`;
        const gradient = this.svgEl('linearGradient', {
          id: gid,
          x1: '0',
          y1: '0',
          x2: '0',
          y2: '1',
        });
        gradient.append(
          this.svgEl('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': '0.32' }),
          this.svgEl('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': '0' }),
        );
        defs.append(gradient);

        this.svg.append(
          this.svgEl('path', { class: 'series-area', d: areaD, fill: `url(#${gid})` }),
        );
      }

      this.svg.append(
        this.svgEl('path', { class: 'series-line', d: lineD, stroke: color }),
      );
    }
  }

  private renderBars(
    layout: Layout,
    visible: Array<{ index: number; series: Series }>,
    min: number,
    span: number,
    count: number,
  ): void {
    const bandWidth = layout.plotW / Math.max(1, count);
    const groupWidth = bandWidth * 0.66;
    const barWidth = Math.max(2, groupWidth / Math.max(1, visible.length));

    for (let i = 0; i < count; i += 1) {
      visible.forEach((entry, sIndex) => {
        const point = entry.series.data[i];
        if (!point) return;
        const x = layout.padL + i * bandWidth + (bandWidth - groupWidth) / 2 + sIndex * barWidth;
        const y = layout.padT + (1 - (point.value - min) / span) * layout.plotH;
        const height = Math.max(0, layout.baseline - y);

        this.svg.append(
          this.svgEl('rect', {
            class: 'bar',
            x: String(x + 1),
            y: String(y),
            width: String(Math.max(1, barWidth - 2)),
            height: String(height),
            fill: this.colorOf(entry.index),
          }),
        );
      });
    }
  }

  /* ---- donut -------------------------------------------------------- */

  private renderDonut(): void {
    const layout = this.layout();
    const primary = this.activeSeries()[0];
    if (!primary) return;

    const slices = primary.series.data
      .map((point, i) => ({ point, i }))
      .filter((entry) => !this.hiddenSeries.has(entry.i));

    const total = slices.reduce((sum, entry) => sum + Math.max(0, entry.point.value), 0) || 1;
    const size = Math.min(layout.plotW, layout.plotH);
    const cx = this.width / 2;
    const cy = this.height() / 2;
    const radius = Math.max(20, size / 2 - 8);
    const thickness = Math.max(10, Math.min(28, radius * 0.28));
    const circumference = 2 * Math.PI * radius;

    this.svg.append(
      this.svgEl('circle', {
        class: 'donut-track',
        cx: String(cx),
        cy: String(cy),
        r: String(radius),
        'stroke-width': String(thickness),
      }),
    );

    let angle = 0;
    for (const entry of slices) {
      const fraction = Math.max(0, entry.point.value) / total;
      const length = fraction * circumference;
      const color = PALETTE[entry.i % PALETTE.length];

      const seg = this.svgEl('circle', {
        class: 'donut-seg',
        cx: String(cx),
        cy: String(cy),
        r: String(radius),
        'stroke-width': String(thickness),
        stroke: color,
        'stroke-dasharray': `${length} ${circumference - length}`,
        transform: `rotate(${angle - 90} ${cx} ${cy})`,
        'data-slice': String(entry.i),
        'data-length': String(length),
        'data-circ': String(circumference),
      });
      this.svg.append(seg);
      this.donutSegs.push(seg);

      angle += fraction * 360;
    }

    this.donutCenter = { cx, cy };
  }

  /* ---- readout ------------------------------------------------------ */

  private renderReadoutLayer(): void {
    const bubble = this.svgEl('g', { class: 'readout-bubble' });
    const bg = this.svgEl('rect', { class: 'readout-bg', rx: '7', height: '38', width: '92' });
    const text = this.svgEl('text', { class: 'readout-text', x: '9', y: '17' });
    const cat = this.svgEl('text', { class: 'readout-cat', x: '9', y: '31' });

    bubble.append(bg, text, cat);
    this.svg.append(bubble);

    this.bubble = bubble;
    this.bubbleBg = bg;
    this.bubbleText = text;
    this.bubbleCat = cat;
  }

  private formatValue(value: number): string {
    return `${this.valuePrefix()}${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}${this.valueSuffix()}`;
  }

  private updateHeaderReadout(index: number | null): void {
    if (!this.flow) return;

    if (this.type() === 'donut') {
      const primary = this.activeSeries()[0];
      if (!primary) {
        setAttr(this.flow, 'value', '0');
        this.readoutLabel.textContent = '';
        return;
      }
      const point = index === null ? primary.series.data[0] : primary.series.data[index];
      setAttr(this.flow, 'value', String(point?.value ?? 0));
      this.readoutLabel.textContent = point ? point.label : 'Total';
      return;
    }

    const primary = this.activeSeries()[0];
    if (!primary) {
      setAttr(this.flow, 'value', '0');
      return;
    }

    const point =
      index === null
        ? primary.series.data[primary.series.data.length - 1]
        : primary.series.data[index];
    setAttr(this.flow, 'value', String(point?.value ?? 0));
    this.readoutLabel.textContent = point?.label ?? '';
  }

  /**
   * Paint one frame of the magnetic crosshair from the Spring2D value.
   * The vertical line, every per-series dot and the floating readout all ride
   * the same springed `x`; the bubble also rides the springed `y` (top point).
   */
  private paintCrosshair(value: Vec2): void {
    const frame = this.scrubFrame;
    if (!frame) return;

    if (this.crosshairLine) {
      const x = value.x.toFixed(2);
      this.crosshairLine.setAttribute('x1', x);
      this.crosshairLine.setAttribute('x2', x);
    }

    frame.dotYs.forEach((cy, i) => {
      const dot = this.dots[i];
      if (!dot) return;
      dot.setAttribute('cx', value.x.toFixed(2));
      dot.setAttribute('cy', cy.toFixed(2));
    });

    if (this.bubble) {
      const width = frame.bubbleWidth;
      const left = Math.max(4, Math.min(value.x - width / 2, this.width - width - 4));
      const top = Math.max(4, value.y - 48);
      this.bubble.setAttribute('transform', `translate(${left.toFixed(2)}, ${top.toFixed(2)})`);
    }
  }

  private applyScrub(index: number | null, instant = false): void {
    this.activeIndex = index;

    if (index === null) {
      this.scrubFrame = null;
      this.crosshairSpring?.stop();
      if (this.crosshairLine) this.crosshairLine.style.opacity = '0';
      for (const dot of this.dots) dot.style.opacity = '0';
      if (this.bubble) {
        gsap.to(this.bubble, { opacity: 0, duration: 0.12, ease: 'power2.in', overwrite: 'auto' });
      }
      for (const seg of this.donutSegs) seg.removeAttribute('data-dim');
      this.updateHeaderReadout(null);
      return;
    }

    if (this.type() === 'donut') {
      const primary = this.activeSeries()[0];
      const point = primary?.series.data[index];
      for (const seg of this.donutSegs) {
        if (Number(seg.getAttribute('data-slice')) === index) seg.removeAttribute('data-dim');
        else seg.setAttribute('data-dim', '');
      }
      if (point && this.donutCenter) {
        const total = primary.series.data.reduce((sum, p) => sum + Math.max(0, p.value), 0) || 1;
        const pct = ((point.value / total) * 100).toFixed(1);
        this.showBubble(this.donutCenter.cx, this.donutCenter.cy, `${pct}%`, point.label);
      }
      this.updateHeaderReadout(index);
      return;
    }

    const labels = this.labels();
    const visible = this.activeSeries();

    let topY = this.layout().padT;
    const dotYs: number[] = [];
    visible.forEach((entry) => {
      const point = entry.series.data[index];
      const y = point ? this.yAt(point.value) : this.layout().padT;
      dotYs.push(y);
      if (point) topY = Math.min(topY, y);
    });

    const primary = visible[0];
    const point = primary?.series.data[index];
    if (!point) return;

    // Content is written once; the spring only moves geometry frame-to-frame.
    const valueText = this.formatValue(point.value);
    const category = labels[index] ?? '';
    const width = Math.max(84, Math.max(valueText.length, category.length) * 7.2 + 18);

    this.scrubFrame = { dotYs, bubbleWidth: width };

    if (this.bubble) {
      this.bubbleText.textContent = valueText;
      this.bubbleCat.textContent = category;
      this.bubbleBg.setAttribute('width', String(width));
      gsap.killTweensOf(this.bubble);
      this.bubble.style.opacity = '1';
    }

    if (this.crosshairLine) this.crosshairLine.style.opacity = '1';
    for (const dot of this.dots) dot.style.opacity = '1';

    const target: Vec2 = { x: this.xAt(index), y: topY };
    if (instant || prefersReducedMotion()) this.crosshairSpring?.snap(target);
    else this.crosshairSpring?.setTarget(target);

    this.updateHeaderReadout(index);
  }

  private showBubble(x: number, y: number, value: string, category: string): void {
    if (!this.bubble) return;

    this.bubbleText.textContent = value;
    this.bubbleCat.textContent = category;

    const width = Math.max(84, Math.max(value.length, category.length) * 7.2 + 18);
    this.bubbleBg.setAttribute('width', String(width));

    const left = Math.max(4, Math.min(x - width / 2, this.width - width - 4));
    const top = Math.max(4, y - 48);

    gsap.killTweensOf(this.bubble);
    this.bubble.setAttribute('transform', `translate(${left}, ${top})`);
    gsap.to(this.bubble, { opacity: 1, duration: 0.14, ease: 'power2.out', overwrite: 'auto' });
  }

  private indexFromPointer(clientX: number): number | null {
    if (this.pointCount === 0) return null;
    const rect = this.svg.getBoundingClientRect();
    const layout = this.layout();
    const localX = ((clientX - rect.left) / rect.width) * this.width;
    const ratio = (localX - layout.padL) / layout.plotW;
    if (this.pointCount <= 1) return 0;
    return Math.max(0, Math.min(this.pointCount - 1, Math.round(ratio * (this.pointCount - 1))));
  }

  /* ---- events ------------------------------------------------------- */

  private emitHover(index: number): void {
    const primary = this.activeSeries()[0];
    const point = primary?.series.data[index];
    if (!point || !primary) return;
    this.dispatchEvent(
      new CustomEvent('fx-hover', {
        detail: { index, label: point.label, value: point.value, series: primary.series.name },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.interactive()) return;

    if (this.type() === 'donut') {
      const target = event.target;
      if (target instanceof Element) {
        const seg = target.closest('.donut-seg');
        if (seg) {
          const slice = Number(seg.getAttribute('data-slice'));
          if (Number.isFinite(slice) && slice !== this.activeIndex) {
            this.applyScrub(slice);
            this.emitHover(slice);
          }
        }
      }
      return;
    }

    const target = event.target;
    if (!(target instanceof Element) || !target.classList.contains('overlay')) return;

    const index = this.indexFromPointer(event.clientX);
    if (index === null || index === this.activeIndex) return;
    this.applyScrub(index);
    this.emitHover(index);
  };

  private onPointerLeave = (): void => {
    this.applyScrub(null);
  };

  private onPointerClick = (event: MouseEvent): void => {
    if (!this.interactive()) return;
    if (this.activeIndex === null) {
      const index = this.indexFromPointer(event.clientX);
      if (index === null) return;
      this.applyScrub(index);
    }
    const index = this.activeIndex;
    if (index === null) return;
    const primary = this.activeSeries()[0];
    const point = primary?.series.data[index];
    playTick();
    this.dispatchEvent(
      new CustomEvent('fx-select', {
        detail: { index, label: point?.label ?? '', value: point?.value ?? 0 },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (!this.interactive()) return;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const count =
        this.type() === 'donut'
          ? (this.activeSeries()[0]?.series.data.length ?? 0)
          : this.pointCount;
      if (count === 0) return;
      const base = this.activeIndex ?? (event.key === 'ArrowRight' ? -1 : count);
      const next = Math.max(0, Math.min(count - 1, base + (event.key === 'ArrowRight' ? 1 : -1)));
      // Keyboard scrubbing is deterministic: snap, never glide.
      this.applyScrub(next, true);
      this.emitHover(next);
    } else if (event.key === 'Enter' && this.activeIndex !== null) {
      event.preventDefault();
      const primary = this.activeSeries()[0];
      const point = primary?.series.data[this.activeIndex];
      this.dispatchEvent(
        new CustomEvent('fx-select', {
          detail: { index: this.activeIndex, label: point?.label ?? '', value: point?.value ?? 0 },
          bubbles: true,
          composed: true,
        }),
      );
    } else if (event.key === 'Escape') {
      this.applyScrub(null);
    }
  };

  private onFocus = (): void => this.setAttribute('focused', '');
  private onBlur = (): void => {
    this.removeAttribute('focused');
    this.applyScrub(null);
  };

  /* ---- draw-in ------------------------------------------------------ */

  private animateDrawIn(): void {
    if (prefersReducedMotion()) return;
    const vars = chartDrawVars();

    if (this.type() === 'bar') {
      const bars = Array.from(this.svg.querySelectorAll<SVGRectElement>('.bar'));
      gsap.fromTo(
        bars,
        { scaleY: 0, opacity: 0 },
        { scaleY: 1, opacity: 1, duration: vars.duration, ease: vars.ease, stagger: 0.018 },
      );
      return;
    }

    if (this.type() === 'donut') {
      this.donutSegs.forEach((seg, index) => {
        const length = Number(seg.getAttribute('data-length')) || 0;
        const circ = Number(seg.getAttribute('data-circ')) || 0;
        const proxy = { v: 0 };
        gsap.to(proxy, {
          v: length,
          duration: vars.duration,
          ease: vars.ease,
          delay: index * 0.05,
          onUpdate: () => {
            seg.setAttribute('stroke-dasharray', `${proxy.v} ${circ - proxy.v}`);
          },
        });
      });
      return;
    }

    const lines = Array.from(this.svg.querySelectorAll<SVGPathElement>('.series-line'));
    lines.forEach((line, index) => {
      const length = line.getTotalLength();
      gsap.fromTo(
        line,
        { strokeDasharray: length, strokeDashoffset: length },
        {
          strokeDashoffset: 0,
          duration: vars.duration,
          ease: vars.ease,
          delay: index * 0.05,
          onComplete: () => gsap.set(line, { strokeDasharray: 'none', strokeDashoffset: 0 }),
        },
      );
    });

    const areas = Array.from(this.svg.querySelectorAll<SVGPathElement>('.series-area'));
    for (const area of areas) {
      gsap.fromTo(
        area,
        { opacity: 0 },
        { opacity: 1, duration: vars.duration, ease: vars.ease, delay: 0.1 },
      );
    }
  }

  /* ---- legend ------------------------------------------------------- */

  private renderLegend(): void {
    this.legend.replaceChildren();
    const show = this.showLegend() && this.series.length > 0;
    this.legend.hidden = !show;
    if (!show) return;

    if (this.type() === 'donut') {
      this.series[0]?.data.forEach((point, index) => {
        this.legend.append(
          this.makeLegendPill(PALETTE[index % PALETTE.length], point.label, index),
        );
      });
      return;
    }

    this.series.forEach((series, index) => {
      const pill = this.makeLegendPill(this.colorOf(index), series.name, index);
      if (this.hiddenSeries.has(index)) pill.setAttribute('data-off', '');
      this.legend.append(pill);
    });
  }

  private makeLegendPill(color: string, name: string, index: number): HTMLButtonElement {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'legend-pill';
    pill.dataset.index = String(index);

    const swatch = document.createElement('span');
    swatch.className = 'legend-swatch';
    swatch.style.color = color;

    const label = document.createElement('span');
    label.className = 'legend-name';
    label.textContent = name;

    pill.append(swatch, label);
    pill.addEventListener('click', () => this.toggleSeries(index));
    return pill;
  }

  private toggleSeries(index: number): void {
    if (this.type() === 'donut') {
      // Donut legend toggles a slice visibility by dimming — keep it simple and
      // treat it as a scrub focus instead of removing data.
      this.applyScrub(index);
      return;
    }

    if (this.hiddenSeries.has(index)) this.hiddenSeries.delete(index);
    else if (this.activeSeries().length > 1) this.hiddenSeries.add(index);
    else return;

    playTick();
    this.renderLegend();
    this.renderAll();
  }

  disconnectedCallback(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.bubble) gsap.killTweensOf(this.bubble);
    this.crosshairSpring?.destroy();
    this.crosshairSpring = null;
    this.disposeAgentState?.();
    this.disposeAgentState = null;
  }
}

if (!customElements.get('fx-chart')) {
  customElements.define('fx-chart', FxChart);
}
