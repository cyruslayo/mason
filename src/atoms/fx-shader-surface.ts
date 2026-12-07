import { FxElement } from './base';
import { prefersReducedMotion } from '../tokens/motion';
import { Spring2D } from '../tokens/physics';

type Variant = 'darkroom-grain' | 'aurora-pulse' | 'thinking-mesh' | 'ambient-glow';

const VARIANTS: readonly Variant[] = [
  'darkroom-grain',
  'aurora-pulse',
  'thinking-mesh',
  'ambient-glow',
];

const VARIANT_INDEX: Record<Variant, number> = {
  'darkroom-grain': 0,
  'aurora-pulse': 1,
  'thinking-mesh': 2,
  'ambient-glow': 3,
};

/** Hard ceiling on the backing-store device pixel ratio. */
const MAX_DPR = 1.5;

interface FrameParams {
  variant: Variant;
  intensity: number;
  time: number;
  pointer: { x: number; y: number };
  accent: [number, number, number];
  surface: [number, number, number];
}

/* ------------------------------------------------------------------ *
 * Colour parsing — resolve a computed CSS colour to normalised RGB.
 * `getComputedStyle` resolves `color-mix(in oklch, …)` to a concrete colour,
 * which the 2D canvas then parses (it supports oklch / color() / rgb alike).
 * ------------------------------------------------------------------ */

let colorProbe: CanvasRenderingContext2D | null = null;

const rgbCache = new Map<string, [number, number, number]>();

const parseColor = (css: string, fallback: [number, number, number]): [number, number, number] => {
  const key = css.trim();
  if (!key) return fallback;
  const cached = rgbCache.get(key);
  if (cached) return cached;

  if (!colorProbe) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    colorProbe = canvas.getContext('2d', { willReadFrequently: true });
    if (!colorProbe) return fallback;
  }
  const ctx = colorProbe;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = '#000000';
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, 1, 1);
  const data = ctx.getImageData(0, 0, 1, 1).data;
  const rgb: [number, number, number] = [data[0] / 255, data[1] / 255, data[2] / 255];
  rgbCache.set(key, rgb);
  return rgb;
};

/* ------------------------------------------------------------------ *
 * Shared renderer pool — exactly one WebGL2 context for the whole page.
 * ------------------------------------------------------------------ */

type RendererMode = 'webgl2' | 'canvas2d';

const VERTEX_SRC = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT_SRC = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uAccent;
uniform vec3 uSurface;
uniform float uIntensity;
uniform vec2 uPointer;
uniform float uVariant;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    v += amp * noise(p);
    p *= 2.0;
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv - 0.5;
  p.x *= uRes.x / max(1.0, uRes.y);

  float t = uTime;
  vec3 col = uSurface;
  float amt = 0.0;

  if (uVariant < 0.5) {
    // darkroom grain — a low, evenly lit film grain with a soft vignette.
    float g = fbm(p * 3.0 + vec2(t * 0.05));
    amt = smoothstep(0.42, 1.0, g) * 0.45;
    float grain = hash(gl_FragCoord.xy + t * 11.0) - 0.5;
    col += grain * 0.05;
    float vig = smoothstep(0.95, 0.15, length(p));
    col *= mix(0.78, 1.0, vig);
  } else if (uVariant < 1.5) {
    // aurora-pulse — flowing bands that lean toward the pointer.
    vec2 q = p * 1.4;
    float n = fbm(q + vec2(t * 0.12, -t * 0.08) + uPointer * 0.6);
    float band = sin((q.x * 1.5 + n * 2.6) + t * 0.6) * 0.5 + 0.5;
    amt = pow(band, 2.0);
    amt += 0.3 * smoothstep(0.6, 0.0, length(p - uPointer * 0.5));
  } else if (uVariant < 2.5) {
    // thinking-mesh — a breathing lattice of dots.
    vec2 g = p * 8.0;
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float d = length(f);
    float wave = sin(t * 1.2 + id.x * 0.6 + id.y * 0.4) * 0.5 + 0.5;
    float dotm = smoothstep(0.18, 0.0, d) * wave;
    amt = dotm * 0.7 + 0.18 * smoothstep(1.0, 0.0, length(p));
  } else {
    // ambient-glow — a soft radial pool of light.
    float r = length(p - uPointer * 0.4);
    amt = smoothstep(0.8, 0.0, r) * 0.9;
    amt += 0.12 * sin(length(p) * 8.0 - t);
  }

  amt = clamp(amt * uIntensity, 0.0, 1.0);
  col = mix(col, uAccent, amt);
  col += uAccent * amt * 0.08;
  float surfLum = dot(uSurface, vec3(0.2126, 0.7152, 0.0722));
  float colLum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  if (surfLum < 0.5) {
    if (colLum > 0.20) col *= 0.20 / max(colLum, 0.0001);
  } else {
    if (colLum < 0.80) col = mix(col, uSurface, 0.65);
  }
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

interface Uniforms {
  uRes: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uAccent: WebGLUniformLocation | null;
  uSurface: WebGLUniformLocation | null;
  uIntensity: WebGLUniformLocation | null;
  uPointer: WebGLUniformLocation | null;
  uVariant: WebGLUniformLocation | null;
}

class ShaderPool {
  /** Every connected instance, animated or not. */
  private instances = new Set<FxShaderSurface>();
  /** Instances currently intersecting the viewport. */
  private visible = new Set<FxShaderSurface>();
  /** Instances that want a frame this tick (visible, unpaused, animated). */
  private animating = new Set<FxShaderSurface>();

  private canvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private uniforms: Uniforms | null = null;
  private mode: RendererMode = 'canvas2d';
  private attempted = false;

  private rafId = 0;
  private lastTs = 0;

  private frameCount = 0;

  register(instance: FxShaderSurface): void {
    this.instances.add(instance);
    this.ensureRenderer();
  }

  unregister(instance: FxShaderSurface): void {
    this.instances.delete(instance);
    this.visible.delete(instance);
    this.animating.delete(instance);
    if (this.animating.size === 0) this.stopLoop();
  }

  setVisible(instance: FxShaderSurface, isVisible: boolean): void {
    if (isVisible) this.visible.add(instance);
    else this.visible.delete(instance);
  }

  setAnimating(instance: FxShaderSurface, animating: boolean): void {
    if (animating) {
      this.animating.add(instance);
      if (!this.rafId) this.startLoop();
    } else {
      this.animating.delete(instance);
      if (this.animating.size === 0) this.stopLoop();
    }
  }

  get stats(): { activeInstances: number; visibleInstances: number; webglContexts: number; rendererMode: RendererMode } {
    return {
      activeInstances: this.instances.size,
      visibleInstances: this.visible.size,
      webglContexts: this.gl ? 1 : 0,
      rendererMode: this.mode,
    };
  }

  /** Render one frame for a single instance (static, paused or reduced-motion). */
  paintOnce(instance: FxShaderSurface, params: FrameParams): void {
    this.ensureRenderer();
    instance.blit(this, params);
  }

  /* -- renderer lifecycle ------------------------------------------- */

  private ensureRenderer(): void {
    if (this.attempted) return;
    this.attempted = true;

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'low-power',
      });

      if (!gl) {
        this.mode = 'canvas2d';
        return;
      }

      const program = this.buildProgram(gl);
      if (!program) {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        this.mode = 'canvas2d';
        return;
      }

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );
      const loc = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      gl.useProgram(program);

      this.canvas = canvas;
      this.gl = gl;
      this.uniforms = {
        uRes: gl.getUniformLocation(program, 'uRes'),
        uTime: gl.getUniformLocation(program, 'uTime'),
        uAccent: gl.getUniformLocation(program, 'uAccent'),
        uSurface: gl.getUniformLocation(program, 'uSurface'),
        uIntensity: gl.getUniformLocation(program, 'uIntensity'),
        uPointer: gl.getUniformLocation(program, 'uPointer'),
        uVariant: gl.getUniformLocation(program, 'uVariant'),
      };
      this.mode = 'webgl2';
    } catch {
      // Headless / software environments without WebGL2: fall back silently.
      this.mode = 'canvas2d';
      this.canvas = null;
      this.gl = null;
      this.uniforms = null;
    }
  }

  private buildProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
    const compile = (type: number, src: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return null;
    }
    const program = gl.createProgram();
    if (!program) return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    return program;
  }

  /** Render `params` into the shared WebGL canvas (device pixel size = w,h). */
  renderWebGL(w: number, h: number, params: FrameParams): HTMLCanvasElement | null {
    const gl = this.gl;
    const canvas = this.canvas;
    const u = this.uniforms;
    if (!gl || !canvas || !u) return null;

    const width = Math.max(1, Math.round(w));
    const height = Math.max(1, Math.round(h));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);

    gl.uniform2f(u.uRes, width, height);
    gl.uniform1f(u.uTime, params.time);
    gl.uniform3fv(u.uAccent, params.accent);
    gl.uniform3fv(u.uSurface, params.surface);
    gl.uniform1f(u.uIntensity, params.intensity);
    gl.uniform2f(u.uPointer, params.pointer.x, params.pointer.y);
    gl.uniform1f(u.uVariant, VARIANT_INDEX[params.variant]);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas;
  }

  /* -- loop --------------------------------------------------------- */

  private startLoop(): void {
    if (this.rafId) return;
    if (typeof requestAnimationFrame !== 'function') return;
    this.lastTs = 0;
    this.rafId = requestAnimationFrame(this.frame);
  }

  private stopLoop(): void {
    if (!this.rafId) return;
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.lastTs = 0;
  }

  private frame = (ts: number): void => {
    this.rafId = 0;
    if (this.animating.size === 0) {
      this.lastTs = 0;
      return;
    }

    const raw = this.lastTs ? (ts - this.lastTs) / 1000 : 1 / 60;
    this.lastTs = ts;
    const dt = Math.max(0, Math.min(0.032, raw));
    this.frameCount += 1;

    for (const instance of Array.from(this.animating)) {
      if (!this.animating.has(instance)) continue;
      instance.tick(this, dt);
    }

    if (this.animating.size > 0) {
      this.rafId = requestAnimationFrame(this.frame);
    } else {
      this.lastTs = 0;
    }
  };

  /** True when the shader surface should refresh its CSS-sampled colours. */
  get shouldRefreshColors(): boolean {
    return this.frameCount % 30 === 0;
  }
}

const pool = new ShaderPool();

/* ------------------------------------------------------------------ *
 * Element
 * ------------------------------------------------------------------ */

const styles = `
  :host {
    display: block;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    background: var(--fx-surface, #08090a);
    min-width: 0;
    min-height: 120px;
  }

  :host([hidden]) { display: none !important; }
  [hidden] { display: none !important; }

  :host([radius="none"]) { border-radius: 0; }
  :host([radius="sm"]) { border-radius: var(--fx-radius-sm, 6px); }
  :host([radius="md"]) { border-radius: var(--fx-radius-md, 10px); }
  :host([radius="lg"]) { border-radius: var(--fx-radius-lg, 14px); }

  .canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    pointer-events: none;
    z-index: 0;
  }

  .scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    background: radial-gradient(
      120% 100% at 50% 45%,
      color-mix(in srgb, var(--fx-surface, #08090a) 76%, transparent) 0%,
      color-mix(in srgb, var(--fx-surface, #08090a) 68%, transparent) 100%
    );
  }

  :host([scrim="strong"]) .scrim {
    background: color-mix(in srgb, var(--fx-surface, #08090a) 84%, transparent);
  }

  :host([scrim="none"]) .scrim {
    display: none;
  }

  .content {
    position: relative;
    z-index: 1;
    display: block;
    width: 100%;
    height: 100%;
    color: var(--fx-ink, #f7f8f8);
  }
`;

const content = `
  <canvas class="canvas" part="canvas" aria-hidden="true"></canvas>
  <div class="scrim" part="scrim" aria-hidden="true"></div>
  <div class="content" part="content"><slot></slot></div>
`;

export class FxShaderSurface extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['variant', 'intensity', 'speed', 'paused', 'interactive', 'radius', 'scrim'];
  }

  private canvas!: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;

  private isVisible = false;
  private connected = false;
  private themeObserver: MutationObserver | null = null;

  private time = 0;
  private pointerSpring: Spring2D | null = null;
  private pointer = { x: 0, y: 0 };

  private colors: { accent: [number, number, number]; surface: [number, number, number] } = {
    accent: [0.37, 0.42, 0.82],
    surface: [0.03, 0.035, 0.04],
  };

  private boundPointerMove = (event: PointerEvent): void => this.onPointerMove(event);
  private boundPointerLeave = (): void => this.onPointerLeave();
  private boundVisibility = (): void => this.syncVisibility();

  /** Diagnostic read-out for the shared renderer. */
  static getPoolStats(): { activeInstances: number; visibleInstances: number; webglContexts: number; rendererMode: RendererMode } {
    return pool.stats;
  }

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.canvas = this.query<HTMLCanvasElement>('.canvas');
    this.ctx = this.canvas.getContext('2d');
    this.refreshColors();
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.connected = true;
    pool.register(this);

    if (typeof ResizeObserver === 'function') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this);
    }

    if (typeof IntersectionObserver === 'function') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            this.isVisible = entry.isIntersecting && entry.intersectionRatio > 0;
            pool.setVisible(this, this.isVisible);
            this.evaluateAnimation();
          }
        },
        { threshold: 0 },
      );
      this.intersectionObserver.observe(this);
    } else {
      this.isVisible = true;
      pool.setVisible(this, true);
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.boundVisibility);
    }

    this.addEventListener('pointermove', this.boundPointerMove);
    this.addEventListener('pointerleave', this.boundPointerLeave);

    if (typeof MutationObserver === 'function' && typeof document !== 'undefined') {
      this.themeObserver = new MutationObserver(() => {
        this.refreshColors();
        if (this.isPaused() || prefersReducedMotion() || this.docHidden()) {
          this.paintStatic();
        }
      });
      this.themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme', 'style', 'class'],
      });
    }

    this.setupPointerSpring();
    this.handleResize();
  }

  disconnectedCallback(): void {
    this.connected = false;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.intersectionObserver?.disconnect();
    this.intersectionObserver = null;
    this.themeObserver?.disconnect();
    this.themeObserver = null;
    this.removeEventListener('pointermove', this.boundPointerMove);
    this.removeEventListener('pointerleave', this.boundPointerLeave);
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.boundVisibility);
    }
    this.pointerSpring?.destroy();
    this.pointerSpring = null;
    pool.unregister(this);
  }

  protected sync(): void {
    // Attribute changes only affect rendering: refresh colours, resize the
    // backing store, and re-evaluate whether this instance should animate.
    this.refreshColors();
    this.setupPointerSpring();
    this.handleResize();
    this.evaluateAnimation();
  }

  /* -- attribute helpers ------------------------------------------- */

  private safeVariant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'aurora-pulse';
  }

  private safeIntensity(): number {
    const raw = Number.parseFloat(this.getAttribute('intensity') ?? '0.65');
    if (!Number.isFinite(raw)) return 0.65;
    return Math.min(1, Math.max(0, raw));
  }

  private safeSpeed(): number {
    const raw = Number.parseFloat(this.getAttribute('speed') ?? '1');
    if (!Number.isFinite(raw)) return 1;
    return Math.min(3, Math.max(0.2, raw));
  }

  private isPaused(): boolean {
    return this.hasAttribute('paused');
  }

  private isInteractive(): boolean {
    const raw = this.getAttribute('interactive');
    return raw !== null && raw !== 'false';
  }

  /* -- colour sampling --------------------------------------------- */

  private refreshColors(): void {
    if (typeof getComputedStyle !== 'function') return;
    const style = getComputedStyle(this);
    const accent = style.getPropertyValue('--fx-accent').trim();
    const surface = style.getPropertyValue('--fx-surface').trim();
    this.colors = {
      accent: parseColor(accent, this.colors.accent),
      surface: parseColor(surface, this.colors.surface),
    };
  }

  /* -- pointer tracking -------------------------------------------- */

  private setupPointerSpring(): void {
    if (this.isInteractive() && !prefersReducedMotion() && !this.pointerSpring) {
      this.pointerSpring = new Spring2D(
        { x: 0, y: 0 },
        {
          preset: 'magnetic',
          restDelta: 0.0005,
          restVelocity: 0.0005,
          onUpdate: (value) => {
            this.pointer = { x: value.x, y: value.y };
          },
        },
      );
    } else if ((!this.isInteractive() || prefersReducedMotion()) && this.pointerSpring) {
      this.pointerSpring.destroy();
      this.pointerSpring = null;
      this.pointer = { x: 0, y: 0 };
    }
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.pointerSpring) return;
    const rect = this.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = 0.5 - (event.clientY - rect.top) / rect.height;
    this.pointerSpring.setTarget({ x: x * 0.9, y: y * 0.9 });
  }

  private onPointerLeave(): void {
    this.pointerSpring?.setTarget({ x: 0, y: 0 });
  }

  /* -- sizing / gating --------------------------------------------- */

  private dpr(): number {
    const ratio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    return Math.min(MAX_DPR, Math.max(1, ratio));
  }

  private handleResize(): void {
    if (!this.canvas) return;
    const rect = this.getBoundingClientRect();
    const dpr = this.dpr();
    const width = Math.max(1, Math.round((rect.width || 1) * dpr));
    const height = Math.max(1, Math.round((rect.height || 1) * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    // A resize is a good moment to (re)draw a calm frame if animation is off.
    this.evaluateAnimation(true);
  }

  private docHidden(): boolean {
    return typeof document !== 'undefined' && document.visibilityState === 'hidden';
  }

  private syncVisibility(): void {
    this.evaluateAnimation();
  }

  /** Decide whether this instance animates; draw a static frame when it can't. */
  private evaluateAnimation(force = false): void {
    if (!this.connected || !this.isVisible) {
      pool.setAnimating(this, false);
      return;
    }
    const still = this.isPaused() || prefersReducedMotion() || this.docHidden();
    if (still) {
      pool.setAnimating(this, false);
      this.paintStatic();
      return;
    }
    pool.setAnimating(this, true);
    if (force) this.paintStatic();
  }

  private buildParams(): FrameParams {
    return {
      variant: this.safeVariant(),
      intensity: this.safeIntensity(),
      time: this.time,
      pointer: this.pointer,
      accent: this.colors.accent,
      surface: this.colors.surface,
    };
  }

  private paintStatic(): void {
    if (!this.canvas || !this.ctx) return;
    pool.paintOnce(this, this.buildParams());
  }

  /** Called by the shared pool every frame while animating. */
  tick(shared: ShaderPool, dt: number): void {
    if (!this.connected || !this.isVisible) return;
    this.time += dt * this.safeSpeed();
    if (shared.shouldRefreshColors) this.refreshColors();
    shared.paintOnce(this, this.buildParams());
  }

  /** Blit one frame from the pooled renderer onto this instance's canvas. */
  blit(shared: ShaderPool, params: FrameParams): void {
    const display = this.canvas;
    const ctx = this.ctx;
    if (!display || !ctx) return;

    const width = display.width;
    const height = display.height;

    if (shared.stats.rendererMode === 'webgl2') {
      const source = shared.renderWebGL(width, height, params);
      if (source) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(source, 0, 0, width, height);
        return;
      }
    }

    this.paintCanvas2D(ctx, width, height, params);
  }

  /**
   * Procedural Canvas2D fallback — a smooth gradient wash with optional grain.
   * Kept intentionally calm so a software renderer still reads as material.
   */
  private paintCanvas2D(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    params: FrameParams,
  ): void {
    const { accent, surface, intensity, variant, time, pointer } = params;
    const toCss = (c: [number, number, number]): string =>
      `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;

    const base = toCss(surface);
    const acc = toCss(accent);

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    const cx = width * (0.5 + pointer.x * 0.4);
    const cy = height * (0.5 + pointer.y * 0.4);
    const radius = Math.max(width, height) * (0.55 + 0.15 * Math.sin(time * 0.6));

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, this.withAlpha(acc, 0.18 + 0.26 * intensity));
    grad.addColorStop(0.6, this.withAlpha(acc, 0.08 * intensity));
    grad.addColorStop(1, this.withAlpha(acc, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    if (variant === 'darkroom-grain') {
      // Sparse grain — a light sprinkle of near-black / near-white pixels.
      const dots = Math.round((width * height) / 900);
      ctx.globalAlpha = 0.05 * (0.5 + intensity);
      for (let i = 0; i < dots; i += 1) {
        const x = (Math.sin(i * 12.9898 + time) * 43758.5453) % 1;
        const y = (Math.sin(i * 78.233 + time * 0.5) * 43758.5453) % 1;
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#000000';
        ctx.fillRect(Math.abs(x) * width, Math.abs(y) * height, 1, 1);
      }
      ctx.globalAlpha = 1;
    } else if (variant === 'thinking-mesh') {
      const step = Math.max(18, Math.round(Math.min(width, height) / 10));
      ctx.globalAlpha = 0.35 * intensity;
      ctx.fillStyle = acc;
      for (let gx = step / 2; gx < width; gx += step) {
        for (let gy = step / 2; gy < height; gy += step) {
          const wave = 0.5 + 0.5 * Math.sin(time * 1.2 + gx * 0.02 + gy * 0.02);
          const r = 1 + wave * 2;
          ctx.beginPath();
          ctx.arc(gx, gy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
  }

  private withAlpha(rgb: string, alpha: number): string {
    const match = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (!match) return rgb;
    return `rgba(${match[1]}, ${match[2]}, ${match[3]}, ${Math.min(1, Math.max(0, alpha)).toFixed(3)})`;
  }
}

if (!customElements.get('fx-shader-surface')) {
  customElements.define('fx-shader-surface', FxShaderSurface);
}
