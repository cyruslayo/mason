import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-icon-button';
import '../atoms/fx-icon';
import '../atoms/fx-slider';
import { MEDIA_PILL_MOTION, mediaPillMorphVars } from '../tokens/motion-3c';
import { prefersReducedMotion } from '../tokens/motion';

const PLAY_D = 'M8 5.5v13l11-6.5z';
const PAUSE_D = 'M7 5h3.4v14H7zM13.6 5H17v14h-3.4z';

const formatTime = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
};

const styles = `
  :host {
    display: inline-block;
    min-width: 280px;
    max-width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) { display: none; }

  .pill {
    display: flex;
    flex-direction: column;
    width: 100%;
    box-sizing: border-box;
    padding: 8px 10px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    overflow: hidden;
    transition: border-radius 200ms ease;
  }

  :host([expanded]) .pill {
    border-radius: var(--fx-radius-md, 10px);
  }

  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .eq {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    flex: none;
    width: 16px;
    height: 16px;
  }

  .eq span {
    display: block;
    width: 2.5px;
    height: 22%;
    border-radius: 1px;
    background: var(--fx-accent);
    transform-origin: bottom center;
  }

  :host([playing]) .eq span {
    animation: fx-eq-pulse var(--_dur, 0.8s) ease-in-out infinite;
    animation-delay: var(--_delay, 0s);
  }

  @keyframes fx-eq-pulse {
    0%, 100% { height: 22%; }
    50% { height: calc(var(--_peak, 1) * 92%); }
  }

  .ico {
    width: 15px;
    height: 15px;
    fill: currentColor;
  }

  .meta {
    display: flex;
    flex-direction: column;
    gap: 1px;
    flex: 1;
    min-width: 0;
  }

  .title {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .title:empty { display: none; }

  .artist {
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.3;
    color: var(--fx-ink-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .artist[hidden],
  .artist:empty { display: none; }

  .expand {
    flex: none;
  }

  .expand fx-icon {
    transition: transform 200ms ease;
  }

  :host([expanded]) .expand fx-icon {
    transform: rotate(180deg);
  }

  .drawer {
    height: 0;
    opacity: 0;
    overflow: hidden;
    will-change: height, opacity;
  }

  .drawer-inner {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 8px;
  }

  .scrub {
    width: 100%;
  }

  /* The pill owns the single time readout; the slider keeps only its track. */
  .scrub::part(readout) { display: none; }

  .scrub::part(label) { display: none; }

  .time {
    align-self: flex-end;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: 0.02em;
    color: var(--fx-ink-muted);
  }

  @media (prefers-reduced-motion: reduce) {
    .pill,
    .expand fx-icon {
      transition: none;
    }

    :host([playing]) .eq span {
      animation: none;
      height: 34%;
    }
  }
`;

const content = `
  <div class="pill" part="pill">
    <div class="row">
      <div class="eq" part="equalizer" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
      </div>
      <fx-icon-button class="play" part="play" size="md" shape="circle" variant="primary" label="Play">
        <svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path class="play-path" d="${PLAY_D}"></path>
        </svg>
      </fx-icon-button>
      <div class="meta" part="meta">
        <span class="title" part="title"></span>
        <span class="artist" part="artist" hidden></span>
      </div>
      <fx-icon-button class="expand" part="expand" size="sm" variant="ghost" shape="circle" label="Expand">
        <fx-icon name="chevron-down" size="sm"></fx-icon>
      </fx-icon-button>
    </div>
    <div class="drawer" part="drawer">
      <div class="drawer-inner">
        <fx-slider class="scrub" part="scrub" min="0" max="180" step="1" value="0"></fx-slider>
        <span class="time" part="time">00:00 / 03:00</span>
      </div>
    </div>
  </div>
`;

export class FxMediaPill extends FxElement {
  static readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['title', 'artist', 'src', 'playing', 'duration', 'current-time', 'expandable'];
  }

  private playEl!: HTMLElement;
  private playPath!: SVGPathElement;
  private expandEl!: HTMLElement;
  private titleEl!: HTMLSpanElement;
  private artistEl!: HTMLSpanElement;
  private drawer!: HTMLDivElement;
  private scrub!: HTMLElement;
  private timeEl!: HTMLSpanElement;

  private audio: HTMLAudioElement | null = null;
  private lastSrc = '';
  private lastPlaying = false;
  private didInit = false;
  private simTimer: number | null = null;
  private dragging = false;
  private expanded = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.playEl = this.query<HTMLElement>('.play');
    this.playPath = this.query<SVGPathElement>('.play-path');
    this.expandEl = this.query<HTMLElement>('.expand');
    this.titleEl = this.query<HTMLSpanElement>('.title');
    this.artistEl = this.query<HTMLSpanElement>('.artist');
    this.drawer = this.query<HTMLDivElement>('.drawer');
    this.scrub = this.query<HTMLElement>('.scrub');
    this.timeEl = this.query<HTMLSpanElement>('.time');

    this.playEl.addEventListener('click', this.onTogglePlaying);
    this.expandEl.addEventListener('click', this.onToggleExpanded);
    this.scrub.addEventListener('fx-input', this.onScrubInput);
    this.scrub.addEventListener('fx-change', this.onScrubCommit);

    const bars = Array.from(this.root.querySelectorAll<HTMLSpanElement>('.eq span'));
    bars.forEach((bar, index) => {
      const config = MEDIA_PILL_MOTION.bars[index] ?? MEDIA_PILL_MOTION.bars[0];
      bar.style.setProperty('--_dur', `${config.duration}s`);
      bar.style.setProperty('--_delay', `${config.delay}s`);
      bar.style.setProperty('--_peak', String(config.peak));
    });

    this.drawer.style.height = '0';

    if (typeof Audio !== 'undefined') {
      this.audio = new Audio();
      this.audio.preload = 'metadata';
      this.audio.addEventListener('timeupdate', this.onAudioTime);
      this.audio.addEventListener('ended', this.onAudioEnded);
    }
  }

  private duration(): number {
    const raw = Number(this.getAttribute('duration'));
    return Number.isFinite(raw) && raw > 0 ? raw : 180;
  }

  private currentTime(): number {
    const raw = Number(this.getAttribute('current-time'));
    return Math.min(this.duration(), Math.max(0, Number.isFinite(raw) ? raw : 0));
  }

  private syncAudioSrc(src: string): void {
    if (src === this.lastSrc) return;
    this.lastSrc = src;

    if (!this.audio) return;
    if (src.length > 0) {
      this.audio.src = src;
      this.audio.load();
    } else {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
    }
  }

  protected sync(): void {
    if (!this.playEl) return;

    const expandable = this.getAttribute('expandable') !== 'false';
    const duration = this.duration();
    const current = this.currentTime();
    const title = this.getAttribute('title') ?? '';
    const artist = this.getAttribute('artist') ?? '';

    this.syncAudioSrc(this.getAttribute('src') ?? '');

    this.titleEl.textContent = title;
    this.artistEl.textContent = artist;
    this.artistEl.hidden = artist.length === 0;

    this.expandEl.hidden = !expandable;
    this.drawer.style.display = expandable ? '' : 'none';
    if (!expandable) this.setExpanded(false, false);

    setAttr(this.scrub, 'max', String(duration));
    setAttr(this.scrub, 'value', String(Math.round(current)));
    this.timeEl.textContent = `${formatTime(current)} / ${formatTime(duration)}`;

    const playing = this.flag('playing');
    this.playPath.setAttribute('d', playing ? PAUSE_D : PLAY_D);
    this.playEl.setAttribute('label', playing ? 'Pause' : 'Play');

    if (this.didInit && playing !== this.lastPlaying) {
      this.lastPlaying = playing;
      this.applyPlayback(playing);
    } else {
      this.lastPlaying = playing;
    }
    this.didInit = true;
  }

  private togglePlaying(): void {
    if (this.flag('playing')) this.removeAttribute('playing');
    else this.setAttribute('playing', '');
  }

  private applyPlayback(playing: boolean): void {
    if (playing) {
      if (this.audio && this.lastSrc.length > 0) {
        void this.audio.play().catch(() => {
          /* Autoplay can be blocked; the visual state still reflects intent. */
        });
      } else if (this.lastSrc.length === 0) {
        this.startSim();
      }
      this.emit('fx-play', this.currentTime());
    } else {
      this.audio?.pause();
      this.stopSim();
      this.emit('fx-pause', this.currentTime());
    }
  }

  private emit(name: string, time: number): void {
    this.dispatchEvent(
      new CustomEvent(name, {
        detail: { time },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private startSim(): void {
    this.stopSim();
    this.simTimer = window.setInterval(() => {
      const duration = this.duration();
      const next = Math.min(duration, this.currentTime() + 0.25);
      setAttr(this, 'current-time', String(Number(next.toFixed(2))));
      if (next >= duration) this.removeAttribute('playing');
    }, 250);
  }

  private stopSim(): void {
    if (this.simTimer !== null) {
      window.clearInterval(this.simTimer);
      this.simTimer = null;
    }
  }

  private onTogglePlaying = (): void => {
    this.togglePlaying();
  };

  private onToggleExpanded = (): void => {
    if (this.getAttribute('expandable') === 'false') return;
    this.setExpanded(!this.expanded, true);
  };

  private setExpanded(next: boolean, animate: boolean): void {
    if (next === this.expanded) return;
    this.expanded = next;
    this.toggleAttribute('expanded', next);

    const drawer = this.drawer;
    gsap.killTweensOf(drawer);

    if (!animate || prefersReducedMotion()) {
      drawer.style.height = next ? 'auto' : '0';
      drawer.style.opacity = next ? '1' : '0';
      return;
    }

    const vars = mediaPillMorphVars();

    if (next) {
      gsap.set(drawer, { height: 0, opacity: 0 });
      gsap.to(drawer, {
        height: 'auto',
        opacity: 1,
        duration: vars.duration,
        ease: vars.ease,
        onComplete: () => {
          drawer.style.height = 'auto';
        },
      });
    } else {
      gsap.to(drawer, {
        height: 0,
        opacity: 0,
        duration: vars.duration,
        ease: 'power2.in',
        onComplete: () => {
          drawer.style.height = '0';
        },
      });
    }
  }

  /** Programmatic expand / collapse. */
  public expand(): void {
    if (this.getAttribute('expandable') === 'false') return;
    this.setExpanded(true, true);
  }

  public collapse(): void {
    this.setExpanded(false, true);
  }

  private onScrubInput = (event: Event): void => {
    const { value } = (event as CustomEvent<{ value: number }>).detail;
    this.dragging = true;
    this.timeEl.textContent = `${formatTime(value)} / ${formatTime(this.duration())}`;
    if (this.audio && this.lastSrc.length > 0) {
      try {
        this.audio.currentTime = value;
      } catch {
        /* ignore invalid seek while metadata loads */
      }
    }
  };

  private onScrubCommit = (event: Event): void => {
    const { value } = (event as CustomEvent<{ value: number }>).detail;
    this.dragging = false;
    setAttr(this, 'current-time', String(value));
    if (this.audio && this.lastSrc.length > 0) {
      try {
        this.audio.currentTime = value;
      } catch {
        /* ignore */
      }
    }
    this.emit('fx-seek', value);
  };

  private onAudioTime = (): void => {
    if (!this.audio || this.dragging) return;
    setAttr(this, 'current-time', String(Number(this.audio.currentTime.toFixed(2))));
  };

  private onAudioEnded = (): void => {
    this.removeAttribute('playing');
  };

  disconnectedCallback(): void {
    this.stopSim();
    gsap.killTweensOf(this.drawer);
    if (this.audio) {
      this.audio.pause();
      this.audio.removeEventListener('timeupdate', this.onAudioTime);
      this.audio.removeEventListener('ended', this.onAudioEnded);
    }
  }
}

if (!customElements.get('fx-media-pill')) {
  customElements.define('fx-media-pill', FxMediaPill);
}
