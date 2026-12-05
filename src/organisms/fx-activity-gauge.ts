import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { GAUGE_MOTION, gaugeSweepVars } from '../tokens/motion-4b';
import { prefersReducedMotion } from '../tokens/motion';
import '../atoms/fx-icon';
import '../atoms/fx-number-flow';

interface Ring {
  id: string;
  label: string;
  value: number;
  max?: number;
  color?: string;
}

const PALETTE = [
  'var(--fx-accent)',
  '#34d399',
  '#f5a623',
  '#a78bfa',
];

const SVG_NS = 'http://www.w3.org/2000/svg';

const parseRings = (raw: string | null): Ring[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry): Ring[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<Ring>;
      if (typeof candidate.id !== 'string') return [];
      const value = Number(candidate.value);
      const max = Number(candidate.max);
      return [
        {
          id: candidate.id,
          label: typeof candidate.label === 'string' ? candidate.label : candidate.id,
          value: Number.isFinite(value) ? value : 0,
          max: Number.isFinite(max) && max > 0 ? max : undefined,
          color: typeof candidate.color === 'string' ? candidate.color : undefined,
        },
      ];
    }).slice(0, 4);
  } catch {
    return [];
  }
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
    color: var(--fx-ink);
  }

  :host([hidden]) { display: none; }

  .wrap {
    display: flex;
    align-items: center;
    gap: 24px;
    padding: 20px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
  }

  .plot {
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
  }

  .svg {
    display: block;
    overflow: visible;
  }

  .track {
    fill: none;
    stroke: var(--fx-surface-hover);
    stroke-linecap: round;
  }

  .arc {
    fill: none;
    stroke-linecap: round;
    transition: opacity 200ms ease, stroke-width 200ms ease;
    cursor: pointer;
  }

  .arc[data-dim] { opacity: 0.22; }

  .center {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    pointer-events: none;
    text-align: center;
  }

  .center-label {
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
    text-transform: uppercase;
    color: var(--fx-ink-muted);
    max-width: 80%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .center-label:empty { display: none; }

  .center fx-number-flow {
    font-size: 1.75rem;
    line-height: 1;
  }

  .center-suffix {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-wide, 0.02em);
  }

  .center-suffix:empty { display: none; }

  .legend {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .legend[hidden] { display: none; }

  .legend-row {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 7px 10px;
    border-radius: var(--fx-radius-sm, 6px);
    border: 1px solid transparent;
    background: transparent;
    color: var(--fx-ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 140ms ease, border-color 140ms ease;
  }

  .legend-row:hover {
    background: var(--fx-highlight);
  }

  .legend-row[data-active] {
    background: var(--fx-highlight);
    border-color: var(--fx-border);
  }

  .legend-row:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .legend-dot {
    width: 9px;
    height: 9px;
    flex: none;
    border-radius: var(--fx-radius-pill, 999px);
    background: currentColor;
  }

  .legend-body {
    display: flex;
    flex-direction: column;
    gap: 1px;
    flex: 1;
    min-width: 0;
  }

  .legend-label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: var(--fx-ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .legend-value {
    font-family: var(--fx-font-mono);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
  }

  @media (prefers-reduced-motion: reduce) {
    .arc,
    .legend-row {
      transition: none;
    }
  }
`;

const content = `
  <div class="wrap" part="wrap">
    <div class="plot" part="plot">
      <svg class="svg" part="svg" role="img" aria-label="Activity gauge"></svg>
      <div class="center" part="center">
        <span class="center-label" part="center-label"></span>
        <fx-number-flow class="flow"></fx-number-flow>
        <span class="center-suffix" part="center-suffix"></span>
      </div>
    </div>
    <div class="legend" part="legend"></div>
  </div>
`;

export class FxActivityGauge extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['rings', 'size', 'thickness', 'center-label', 'center-value', 'center-suffix', 'show-legend'];
  }

  private svg!: SVGSVGElement;
  private flow!: HTMLElement;
  private centerLabel!: HTMLSpanElement;
  private centerSuffix!: HTMLSpanElement;
  private legend!: HTMLDivElement;

  private rings: Ring[] = [];
  private arcs: Array<{ ring: Ring; node: SVGCircleElement; circumference: number; radius: number }> = [];
  private activeIndex: number | null = null;
  private sweepTweens: gsap.core.Tween[] = [];

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.svg = this.query<SVGSVGElement>('.svg');
    this.flow = this.query<HTMLElement>('.flow');
    this.centerLabel = this.query<HTMLSpanElement>('.center-label');
    this.centerSuffix = this.query<HTMLSpanElement>('.center-suffix');
    this.legend = this.query<HTMLDivElement>('.legend');

    this.svg.addEventListener('pointerover', this.onArcPointerOver);
    this.svg.addEventListener('pointerleave', this.onArcPointerLeave);
  }

  private size(): number {
    const raw = Number(this.getAttribute('size'));
    return Number.isFinite(raw) && raw >= 80 ? raw : 180;
  }

  private thickness(): number {
    const raw = Number(this.getAttribute('thickness'));
    return Number.isFinite(raw) && raw > 0 ? raw : 10;
  }

  private colorOf(index: number, ring: Ring): string {
    return ring.color || PALETTE[index % PALETTE.length];
  }

  private maxOf(ring: Ring): number {
    return ring.max && ring.max > 0 ? ring.max : 100;
  }

  protected sync(): void {
    if (!this.svg) return;

    this.rings = parseRings(this.getAttribute('rings'));

    this.centerLabel.textContent = this.getAttribute('center-label') ?? '';
    this.centerSuffix.textContent = this.getAttribute('center-suffix') ?? '';

    const explicitCenter = this.getAttribute('center-value');
    if (explicitCenter !== null && this.activeIndex === null) {
      setAttr(this.flow, 'value', explicitCenter);
    }

    this.renderRings();
    this.renderLegend();
    this.updateCenter();
  }

  private renderRings(): void {
    const size = this.size();
    const thickness = this.thickness();
    const cx = size / 2;
    const cy = size / 2;
    const maxRadius = size / 2 - thickness / 2 - 2;
    const gap = GAUGE_MOTION.ringGap;

    this.svg.replaceChildren();
    this.svg.setAttribute('width', String(size));
    this.svg.setAttribute('height', String(size));
    this.svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    this.arcs = [];
    this.sweepTweens.forEach((tween) => tween.kill());
    this.sweepTweens = [];

    const count = this.rings.length;
    if (count === 0) {
      const empty = document.createElementNS(SVG_NS, 'text');
      empty.setAttribute('x', String(cx));
      empty.setAttribute('y', String(cy));
      empty.setAttribute('text-anchor', 'middle');
      empty.setAttribute('fill', 'var(--fx-ink-muted)');
      empty.setAttribute('font-size', '12');
      empty.textContent = 'No data';
      this.svg.append(empty);
      return;
    }

    // Innermost ring is the first item; radii step outward by thickness + gap.
    const outerGap = count > 1 ? gap : 0;
    const radii: number[] = [];
    for (let i = 0; i < count; i += 1) {
      radii.push(maxRadius - (count - 1 - i) * (thickness + outerGap));
    }

    this.rings.forEach((ring, index) => {
      const radius = Math.max(thickness / 2 + 2, radii[index]);
      const circumference = 2 * Math.PI * radius;
      const max = this.maxOf(ring);
      const fraction = Math.max(0, Math.min(1, ring.value / max));
      const length = fraction * circumference;
      const color = this.colorOf(index, ring);

      const track = document.createElementNS(SVG_NS, 'circle');
      track.setAttribute('class', 'track');
      track.setAttribute('cx', String(cx));
      track.setAttribute('cy', String(cy));
      track.setAttribute('r', String(radius));
      track.setAttribute('stroke-width', String(thickness));
      this.svg.append(track);

      const arc = document.createElementNS(SVG_NS, 'circle');
      arc.setAttribute('class', 'arc');
      arc.setAttribute('cx', String(cx));
      arc.setAttribute('cy', String(cy));
      arc.setAttribute('r', String(radius));
      arc.setAttribute('stroke', color);
      arc.setAttribute('stroke-width', String(thickness));
      arc.setAttribute('stroke-dasharray', `${length} ${circumference - length}`);
      arc.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
      arc.setAttribute('data-ring', String(index));
      arc.setAttribute('tabindex', '-1');
      this.svg.append(arc);

      this.arcs.push({ ring, node: arc, circumference, radius });
    });

    this.animateSweep();
  }

  private animateSweep(): void {
    if (prefersReducedMotion()) return;

    const vars = gaugeSweepVars();
    this.arcs.forEach((entry, index) => {
      const length = Math.max(0, Number.parseFloat(entry.node.getAttribute('stroke-dasharray') ?? '0 0'));
      const proxy = { v: 0 };
      const tween = gsap.to(proxy, {
        v: length,
        duration: vars.duration,
        ease: vars.ease,
        delay: index * 0.06,
        onUpdate: () => {
          entry.node.setAttribute(
            'stroke-dasharray',
            `${proxy.v} ${entry.circumference - proxy.v}`,
          );
        },
      });
      this.sweepTweens.push(tween);
    });
  }

  private updateCenter(): void {
    if (this.activeIndex !== null) {
      const ring = this.rings[this.activeIndex];
      if (ring) {
        setAttr(this.flow, 'value', String(ring.value));
        this.centerLabel.textContent = ring.label;
        return;
      }
    }

    const explicit = this.getAttribute('center-value');
    if (explicit !== null) {
      setAttr(this.flow, 'value', explicit);
      this.centerLabel.textContent = this.getAttribute('center-label') ?? '';
      return;
    }

    const primary = this.rings[0];
    setAttr(this.flow, 'value', String(primary?.value ?? 0));
    this.centerLabel.textContent = this.getAttribute('center-label') || primary?.label || '';
  }

  private highlight(index: number | null): void {
    this.activeIndex = index;

    this.arcs.forEach((entry, i) => {
      if (index === null || i === index) entry.node.removeAttribute('data-dim');
      else entry.node.setAttribute('data-dim', '');
    });

    for (const row of Array.from(this.legend.querySelectorAll<HTMLElement>('.legend-row'))) {
      if (index !== null && Number(row.dataset.index) === index) row.dataset.active = '';
      else delete row.dataset.active;
    }

    this.updateCenter();
  }

  private renderLegend(): void {
    this.legend.replaceChildren();
    const show = this.getAttribute('show-legend') !== 'false' && this.rings.length > 0;
    this.legend.hidden = !show;
    if (!show) return;

    this.rings.forEach((ring, index) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'legend-row';
      row.dataset.index = String(index);

      const dot = document.createElement('span');
      dot.className = 'legend-dot';
      dot.style.color = this.colorOf(index, ring);

      const body = document.createElement('span');
      body.className = 'legend-body';

      const label = document.createElement('span');
      label.className = 'legend-label';
      label.textContent = ring.label;

      const value = document.createElement('span');
      value.className = 'legend-value';
      value.textContent = `${ring.value.toLocaleString()} / ${this.maxOf(ring).toLocaleString()}`;

      body.append(label, value);
      row.append(dot, body);

      row.addEventListener('pointerenter', () => this.highlight(index));
      row.addEventListener('pointerleave', () => this.highlight(null));
      row.addEventListener('focus', () => this.highlight(index));
      row.addEventListener('blur', () => this.highlight(null));
      row.addEventListener('click', () => this.highlight(index));

      this.legend.append(row);
    });
  }

  private onArcPointerOver = (event: PointerEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const arc = target.closest('.arc');
    if (!arc) return;
    const index = Number(arc.getAttribute('data-ring'));
    if (Number.isFinite(index)) this.highlight(index);
  };

  private onArcPointerLeave = (): void => {
    this.highlight(null);
  };

  disconnectedCallback(): void {
    this.sweepTweens.forEach((tween) => tween.kill());
    this.sweepTweens = [];
  }
}

if (!customElements.get('fx-activity-gauge')) {
  customElements.define('fx-activity-gauge', FxActivityGauge);
}
