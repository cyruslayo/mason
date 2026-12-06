/**
 * Tier 0 kinetic core — interruptible, velocity-preserving springs.
 *
 * The GSAP presets in `motion.ts` are duration-based: they answer "how long
 * does a one-shot tween take". A live agent surface needs the other question —
 * "what is the state *right now*, and what happens if the target moves
 * mid-flight". This module answers that one.
 *
 * Everything shares a single `requestAnimationFrame` scheduler, so N active
 * springs cost one frame callback, and when the active set drains the loop
 * cancels itself and idle CPU drops back to zero.
 *
 * Integration is sub-stepped semi-implicit Euler with a hard delta clamp
 * (`dt <= 0.032s`): a backgrounded tab that returns with a half-second gap
 * cannot overshoot into a numerical blow-up, and a spring that is already
 * settled synchronously stops scheduling frames.
 */

import { prefersReducedMotion } from './motion';

export interface SpringPhysics {
  /** Spring constant (k). */
  readonly stiffness: number;
  /** Damping coefficient (c). */
  readonly damping: number;
  /** Moving mass (m). */
  readonly mass: number;
}

/**
 * Physical spring inputs, aligned one-to-one with the codified `SPRINGS`
 * presets in `motion.ts`. `snappy` / `tactile` / `elastic` / `shake` are the
 * Tier 0 control springs; `spatial` is the calm large-surface spring and
 * `magnetic` is the pointer-tracking spring.
 */
export const SPRING_PHYSICS = {
  /** spring-button.exode — press and release. */
  snappy: { stiffness: 340, damping: 22, mass: 1 },
  /** toggle.exode — thumb travel. */
  tactile: { stiffness: 320, damping: 26, mass: 1 },
  /** javascript-magnetic-button.exode — long overshoot. */
  elastic: { stiffness: 300, damping: 14, mass: 1 },
  /** accordion.exode — calm layout surfaces. */
  spatial: { stiffness: 170, damping: 22, mass: 1 },
  /** Pointer magnetism offset. */
  magnetic: { stiffness: 160, damping: 14, mass: 1 },
  /** spring-shake.exode — damped harmonic error. */
  shake: { stiffness: 450, damping: 12, mass: 1 },
} as const satisfies Record<string, SpringPhysics>;

export type SpringPhysicsName = keyof typeof SPRING_PHYSICS;

export interface Vec2 {
  x: number;
  y: number;
}

export interface SpringConfig {
  stiffness?: number;
  damping?: number;
  mass?: number;
  /** Settle threshold on |value − target|. Default 0.001. */
  restDelta?: number;
  /** Settle threshold on |velocity|. Default 0.001. */
  restVelocity?: number;
  /** Named preset to seed stiffness / damping / mass. Default `snappy`. */
  preset?: SpringPhysicsName;
}

export interface SpringValueOptions extends SpringConfig {
  onUpdate?: (value: number, velocity: number) => void;
  onRest?: (value: number) => void;
}

export interface Spring2DOptions extends SpringConfig {
  onUpdate?: (value: Vec2, velocity: Vec2) => void;
  onRest?: (value: Vec2) => void;
}

/** Hard ceiling on a single frame delta (s) — 32ms, i.e. two 60Hz frames. */
const MAX_DT = 0.032;
/** Fixed micro-step for the integrator (s). */
const SUB_STEP = 1 / 240;
const DEFAULT_REST_DELTA = 0.001;
const DEFAULT_REST_VELOCITY = 0.001;

interface ResolvedSpring {
  stiffness: number;
  damping: number;
  mass: number;
  restDelta: number;
  restVelocity: number;
}

const resolveConfig = (config: SpringConfig = {}): ResolvedSpring => {
  const base = config.preset ? SPRING_PHYSICS[config.preset] : SPRING_PHYSICS.snappy;
  return {
    stiffness: config.stiffness ?? base.stiffness,
    damping: config.damping ?? base.damping,
    mass: config.mass ?? base.mass,
    restDelta: config.restDelta ?? DEFAULT_REST_DELTA,
    restVelocity: config.restVelocity ?? DEFAULT_REST_VELOCITY,
  };
};

/* ------------------------------------------------------------------ *
 * Shared scheduler
 * ------------------------------------------------------------------ */

type Ticker = (dt: number) => void;

const TICKERS = new Set<Ticker>();
let rafId = 0;
let lastTs = 0;

const hasRaf = (): boolean =>
  typeof requestAnimationFrame === 'function' && typeof cancelAnimationFrame === 'function';

const frame = (ts: number): void => {
  // First frame after a (re)start has no prior timestamp — assume 60Hz.
  const raw = lastTs ? (ts - lastTs) / 1000 : 1 / 60;
  lastTs = ts;
  const dt = Math.max(0, Math.min(MAX_DT, raw));

  // Copy the set: a spring that settles mid-loop removes itself.
  for (const tick of Array.from(TICKERS)) {
    if (!TICKERS.has(tick)) continue;
    tick(dt);
  }

  if (TICKERS.size > 0) {
    rafId = requestAnimationFrame(frame);
  } else {
    rafId = 0;
    lastTs = 0;
  }
};

const addTicker = (ticker: Ticker): void => {
  TICKERS.add(ticker);
  if (!rafId) {
    lastTs = 0;
    rafId = requestAnimationFrame(frame);
  }
};

const removeTicker = (ticker: Ticker): void => {
  TICKERS.delete(ticker);
  if (TICKERS.size === 0 && rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
    lastTs = 0;
  }
};

/* ------------------------------------------------------------------ *
 * Shared integration core
 * ------------------------------------------------------------------ */

abstract class SpringBase {
  protected readonly posArr: number[];
  protected readonly velArr: number[];
  protected readonly goalArr: number[];
  protected readonly stiffness: number;
  protected readonly damping: number;
  protected readonly mass: number;
  protected readonly restDelta: number;
  protected readonly restVelocity: number;

  private ticking = false;
  private destroyed = false;
  private readonly ticker: Ticker = (dt) => this.step(dt);

  protected constructor(initial: number[], resolved: ResolvedSpring) {
    this.posArr = initial.slice();
    this.velArr = initial.map(() => 0);
    this.goalArr = initial.slice();
    this.stiffness = resolved.stiffness;
    this.damping = resolved.damping;
    this.mass = Math.max(0.0001, resolved.mass);
    this.restDelta = resolved.restDelta;
    this.restVelocity = resolved.restVelocity;
  }

  protected abstract emitUpdate(): void;
  protected abstract emitRest(): void;

  protected isSettledNow(): boolean {
    for (let i = 0; i < this.posArr.length; i += 1) {
      if (Math.abs(this.posArr[i] - this.goalArr[i]) >= this.restDelta) return false;
      if (Math.abs(this.velArr[i]) >= this.restVelocity) return false;
    }
    return true;
  }

  private start(): void {
    if (this.destroyed || this.ticking) return;
    if (!hasRaf()) {
      // No animation clock (SSR / non-browser): resolve synchronously.
      this.settleNow();
      return;
    }
    this.ticking = true;
    addTicker(this.ticker);
  }

  private halt(): void {
    if (!this.ticking) return;
    this.ticking = false;
    removeTicker(this.ticker);
  }

  private settleNow(): void {
    for (let i = 0; i < this.posArr.length; i += 1) {
      this.posArr[i] = this.goalArr[i];
      this.velArr[i] = 0;
    }
    this.halt();
    this.emitUpdate();
    this.emitRest();
  }

  /** Move the goal, preserving the current value / velocity unless overridden. */
  protected applyTarget(next: number[], initialVelocity?: number[]): void {
    if (this.destroyed) return;

    for (let i = 0; i < this.goalArr.length; i += 1) {
      if (i < next.length) this.goalArr[i] = next[i];
    }
    // The crux of momentum conservation: a mid-flight retarget keeps `velocity`.
    if (initialVelocity) {
      for (let i = 0; i < this.velArr.length; i += 1) {
        if (i < initialVelocity.length) this.velArr[i] = initialVelocity[i];
      }
    }

    if (prefersReducedMotion()) {
      this.settleNow();
      return;
    }
    if (this.isSettledNow()) return;
    this.start();
  }

  protected applyImpulse(impulse: number[]): void {
    if (this.destroyed) return;
    if (prefersReducedMotion()) {
      this.settleNow();
      return;
    }
    for (let i = 0; i < this.velArr.length; i += 1) {
      this.velArr[i] += impulse[i] ?? 0;
    }
    this.start();
  }

  protected applySnap(values: number[]): void {
    if (this.destroyed) return;
    for (let i = 0; i < this.posArr.length; i += 1) {
      const v = values[i] ?? this.posArr[i];
      this.posArr[i] = v;
      this.goalArr[i] = v;
      this.velArr[i] = 0;
    }
    this.halt();
    this.emitUpdate();
    this.emitRest();
  }

  private step(dt: number): void {
    if (this.destroyed) {
      this.halt();
      return;
    }
    if (dt <= 0) return;

    const substeps = Math.max(1, Math.ceil(dt / SUB_STEP));
    const h = dt / substeps;

    for (let s = 0; s < substeps; s += 1) {
      for (let i = 0; i < this.posArr.length; i += 1) {
        const accel =
          (-this.stiffness * (this.posArr[i] - this.goalArr[i]) -
            this.damping * this.velArr[i]) /
          this.mass;
        this.velArr[i] += accel * h;
        this.posArr[i] += this.velArr[i] * h;
      }
    }

    this.emitUpdate();

    if (this.isSettledNow()) {
      for (let i = 0; i < this.posArr.length; i += 1) {
        this.posArr[i] = this.goalArr[i];
        this.velArr[i] = 0;
      }
      this.halt();
      this.emitUpdate();
      this.emitRest();
    }
  }

  /** Stop advancing but keep the current value and velocity. */
  stop(): void {
    this.halt();
  }

  /** Permanently release the spring and drop its callbacks. */
  destroy(): void {
    this.halt();
    this.destroyed = true;
  }

  protected get settled(): boolean {
    return this.isSettledNow();
  }
}

/* ------------------------------------------------------------------ *
 * 1D spring
 * ------------------------------------------------------------------ */

export class SpringValue extends SpringBase {
  onUpdate?: (value: number, velocity: number) => void;
  onRest?: (value: number) => void;

  constructor(initial = 0, options: SpringValueOptions = {}) {
    super([initial], resolveConfig(options));
    this.onUpdate = options.onUpdate;
    this.onRest = options.onRest;
  }

  protected emitUpdate(): void {
    this.onUpdate?.(this.posArr[0], this.velArr[0]);
  }

  protected emitRest(): void {
    this.onRest?.(this.posArr[0]);
  }

  /** Retarget mid-flight. Passing `initialVelocity` overrides the conserved one. */
  setTarget(target: number, initialVelocity?: number): void {
    this.applyTarget(
      [target],
      initialVelocity === undefined ? undefined : [initialVelocity],
    );
  }

  /** Add a velocity kick along the spring axis. */
  impulse(velocity: number): void {
    this.applyImpulse([velocity]);
  }

  /** Jump to a value instantly, killing momentum. */
  snap(value: number): void {
    this.applySnap([value]);
  }

  get value(): number {
    return this.posArr[0];
  }

  get velocity(): number {
    return this.velArr[0];
  }

  get target(): number {
    return this.goalArr[0];
  }

  get isSettled(): boolean {
    return this.settled;
  }
}

/* ------------------------------------------------------------------ *
 * 2D spring
 * ------------------------------------------------------------------ */

export class Spring2D extends SpringBase {
  onUpdate?: (value: Vec2, velocity: Vec2) => void;
  onRest?: (value: Vec2) => void;

  constructor(initial: Vec2 = { x: 0, y: 0 }, options: Spring2DOptions = {}) {
    super([initial.x, initial.y], resolveConfig(options));
    this.onUpdate = options.onUpdate;
    this.onRest = options.onRest;
  }

  protected emitUpdate(): void {
    this.onUpdate?.(
      { x: this.posArr[0], y: this.posArr[1] },
      { x: this.velArr[0], y: this.velArr[1] },
    );
  }

  protected emitRest(): void {
    this.onRest?.({ x: this.posArr[0], y: this.posArr[1] });
  }

  setTarget(target: Vec2, initialVelocity?: Vec2): void {
    this.applyTarget(
      [target.x, target.y],
      initialVelocity === undefined ? undefined : [initialVelocity.x, initialVelocity.y],
    );
  }

  impulse(velocity: Vec2): void {
    this.applyImpulse([velocity.x, velocity.y]);
  }

  snap(value: Vec2): void {
    this.applySnap([value.x, value.y]);
  }

  get value(): Vec2 {
    return { x: this.posArr[0], y: this.posArr[1] };
  }

  get velocity(): Vec2 {
    return { x: this.velArr[0], y: this.velArr[1] };
  }

  get target(): Vec2 {
    return { x: this.goalArr[0], y: this.goalArr[1] };
  }

  get isSettled(): boolean {
    return this.settled;
  }
}

/* ------------------------------------------------------------------ *
 * Factory
 * ------------------------------------------------------------------ */

export function createSpring(initial: number, config?: SpringValueOptions): SpringValue;
export function createSpring(initial: Vec2, config?: Spring2DOptions): Spring2D;
export function createSpring(
  initial: number | Vec2,
  config?: SpringValueOptions | Spring2DOptions,
): SpringValue | Spring2D {
  if (typeof initial === 'number') {
    return new SpringValue(initial, (config ?? {}) as SpringValueOptions);
  }
  return new Spring2D(initial, (config ?? {}) as Spring2DOptions);
}
