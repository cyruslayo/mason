import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion } from '../tokens/motion';
import {
  VIDEO_MOTION,
  videoPlayVars,
  videoRateVars,
} from '../tokens/motion-3z';
import '../atoms/fx-icon';
import '../atoms/fx-slider';

const RATES = [1, 1.25, 1.5, 2] as const;

const formatTime = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .player {
    position: relative;
    width: 100%;
    overflow: hidden;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border-strong);
    background: #050608;
    color: #f7f8f8;
    isolation: isolate;
    outline: none;
  }

  .player:focus-visible {
    box-shadow: var(--fx-ring);
  }

  .stage {
    position: relative;
    width: 100%;
    background:
      radial-gradient(120% 90% at 22% 8%, rgba(94, 106, 210, 0.28), transparent 60%),
      radial-gradient(100% 90% at 92% 100%, rgba(255, 122, 69, 0.16), transparent 62%),
      #050608;
    overflow: hidden;
  }

  .stage[data-aspect="16/9"] { aspect-ratio: 16 / 9; }
  .stage[data-aspect="4/3"] { aspect-ratio: 4 / 3; }
  .stage[data-aspect="1/1"] { aspect-ratio: 1 / 1; }
  .stage[data-aspect="21/9"] { aspect-ratio: 21 / 9; }

  video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    background: #050608;
    display: block;
  }

  /* Author display:block out-specifies the UA [hidden] rule, so the demo-mode
     video (no src) would otherwise sit over the dock and swallow clicks. */
  video[hidden] { display: none; }

  .poster {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    pointer-events: none;
    transition: opacity 300ms ease;
  }

  .poster[hidden] { display: none; }

  .poster[data-dim] { opacity: 0.55; }

  .demo {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }

  .demo[hidden] { display: none; }

  .demo-glow {
    position: absolute;
    width: 46%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(94, 106, 210, 0.5), transparent 68%);
    filter: blur(8px);
    opacity: 0.7;
    will-change: transform;
  }

  .demo-title {
    position: relative;
    z-index: 1;
    max-width: 76%;
    text-align: center;
    font-size: var(--fx-text-lg, 1.125rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    color: rgba(247, 248, 248, 0.92);
    text-shadow: 0 2px 20px rgba(0, 0, 0, 0.6);
  }

  .scrim {
    position: absolute;
    inset: auto 0 0 0;
    height: 42%;
    background: linear-gradient(180deg, transparent, rgba(3, 4, 6, 0.82));
    pointer-events: none;
    opacity: 0;
    transition: opacity 240ms ease;
  }

  .player[data-visible] .scrim { opacity: 1; }

  .spinner {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 34px;
    height: 34px;
    margin: -17px 0 0 -17px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-top-color: transparent;
    opacity: 0;
    pointer-events: none;
    animation: fx-video-spin 0.8s linear infinite;
    transition: opacity 160ms ease;
  }

  .player[data-buffering] .spinner { opacity: 1; }

  @keyframes fx-video-spin {
    to { transform: rotate(360deg); }
  }

  .dock {
    position: absolute;
    inset: auto 10px 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px 11px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(10, 11, 14, 0.72);
    backdrop-filter: blur(14px) saturate(140%);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
    opacity: 0;
    transform: translateY(8px);
    pointer-events: none;
    will-change: opacity, transform;
  }

  .player[data-visible] .dock {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
  }

  .timeline {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .scrub::part(field) { gap: 0; }
  .scrub::part(label) { display: none; }
  .scrub::part(readout) { display: none; }

  .scrub::part(track) {
    height: 4px;
    background: rgba(255, 255, 255, 0.16);
  }

  .scrub::part(fill) {
    background: #f7f8f8;
  }

  .scrub::part(thumb) {
    width: 13px;
    height: 13px;
    margin-top: -6.5px;
    margin-left: -6.5px;
    background: #f7f8f8;
    border-color: rgba(255, 255, 255, 0.5);
  }

  .buffered {
    position: relative;
    height: 2px;
    margin: -3px 0 1px;
    border-radius: var(--fx-radius-pill, 999px);
    background: rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }

  .buffered-fill {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: rgba(255, 255, 255, 0.32);
    transform: scaleX(0);
    transform-origin: left center;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ctl {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: var(--fx-radius-sm, 6px);
    color: rgba(247, 248, 248, 0.88);
    transition: background-color 140ms ease, color 140ms ease;
  }

  .ctl:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
  }

  .ctl:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px rgba(94, 106, 210, 0.8);
  }

  .ctl[hidden] { display: none; }

  .time {
    display: inline-flex;
    gap: 4px;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: 0.02em;
    color: rgba(247, 248, 248, 0.9);
    white-space: nowrap;
  }

  .time-sep { color: rgba(247, 248, 248, 0.45); }

  .spacer { flex: 1; }

  .rate {
    width: auto;
    min-width: 42px;
    padding: 0 8px;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    letter-spacing: 0.01em;
  }

  @media (prefers-reduced-motion: reduce) {
    .dock, .poster, .spinner { transition: none; }
    .spinner { animation-duration: 1.6s; }
  }
`;

const ICONS = {
  play: 'play',
  pause: 'pause',
  muted: 'volume-x',
  volume: 'volume-2',
  fullscreen: 'maximize',
  exitFullscreen: 'minimize',
};

const content = `
  <div class="player" part="player" tabindex="0" role="region" aria-label="Video player">
    <div class="stage" part="stage" data-aspect="16/9">
      <video part="video" playsinline preload="metadata" hidden></video>
      <div class="poster" part="poster" hidden></div>
      <div class="demo" part="demo">
        <span class="demo-glow" aria-hidden="true"></span>
        <span class="demo-title" part="demo-title"></span>
      </div>
      <span class="spinner" aria-hidden="true"></span>
      <div class="scrim" aria-hidden="true"></div>
      <div class="dock" part="dock">
        <div class="timeline">
          <fx-slider class="scrub" part="scrub" min="0" max="100" step="0.1" value="0" aria-label="Seek"></fx-slider>
          <div class="buffered" part="buffered"><span class="buffered-fill"></span></div>
        </div>
        <div class="row">
          <button class="ctl play" type="button" part="play" aria-label="Play"><fx-icon name="${ICONS.play}" size="md"></fx-icon></button>
          <button class="ctl mute" type="button" part="mute" aria-label="Mute"><fx-icon name="${ICONS.volume}" size="md"></fx-icon></button>
          <span class="time" part="time"><span class="cur">00:00</span><span class="time-sep">/</span><span class="dur">00:00</span></span>
          <span class="spacer"></span>
          <button class="ctl rate" type="button" part="rate" aria-label="Playback speed">1×</button>
          <button class="ctl fullscreen" type="button" part="fullscreen" aria-label="Fullscreen"><fx-icon name="${ICONS.fullscreen}" size="md"></fx-icon></button>
        </div>
      </div>
    </div>
    <slot></slot>
  </div>
`;

export class FxVideoPlayer extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['src', 'poster', 'title', 'autoplay', 'loop', 'muted', 'aspect', 'duration'];
  }

  private player!: HTMLDivElement;
  private stage!: HTMLDivElement;
  private video!: HTMLVideoElement;
  private posterEl!: HTMLDivElement;
  private demoEl!: HTMLDivElement;
  private demoTitle!: HTMLSpanElement;
  private scrub!: HTMLElement;
  private bufferedFill!: HTMLElement;
  private playBtn!: HTMLButtonElement;
  private playIcon!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private muteIcon!: HTMLElement;
  private rateBtn!: HTMLButtonElement;
  private fsBtn!: HTMLButtonElement;
  private fsIcon!: HTMLElement;
  private curEl!: HTMLSpanElement;
  private durEl!: HTMLSpanElement;

  private stream: MediaStream | null = null;
  private playing = false;
  private mutedState = false;
  private rateIndex = 0;
  private buffered = 0;
  private currentTime = 0;
  private raf = 0;
  private lastFrame = 0;
  private hideTimer = 0;
  private dragging = false;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.player = this.query<HTMLDivElement>('.player');
    this.stage = this.query<HTMLDivElement>('.stage');
    this.video = this.query<HTMLVideoElement>('video');
    this.posterEl = this.query<HTMLDivElement>('.poster');
    this.demoEl = this.query<HTMLDivElement>('.demo');
    this.demoTitle = this.query<HTMLSpanElement>('.demo-title');
    this.scrub = this.query<HTMLElement>('.scrub');
    this.bufferedFill = this.query<HTMLElement>('.buffered-fill');
    this.playBtn = this.query<HTMLButtonElement>('.play');
    this.playIcon = this.query<HTMLElement>('.play fx-icon');
    this.muteBtn = this.query<HTMLButtonElement>('.mute');
    this.muteIcon = this.query<HTMLElement>('.mute fx-icon');
    this.rateBtn = this.query<HTMLButtonElement>('.rate');
    this.fsBtn = this.query<HTMLButtonElement>('.fullscreen');
    this.fsIcon = this.query<HTMLElement>('.fullscreen fx-icon');
    this.curEl = this.query<HTMLSpanElement>('.cur');
    this.durEl = this.query<HTMLSpanElement>('.dur');

    this.playBtn.addEventListener('click', this.onTogglePlay);
    this.muteBtn.addEventListener('click', this.onToggleMute);
    this.rateBtn.addEventListener('click', this.onCycleRate);
    this.fsBtn.addEventListener('click', this.onToggleFullscreen);

    this.scrub.addEventListener('fx-input', this.onScrubInput);
    this.scrub.addEventListener('fx-change', this.onScrubCommit);

    this.player.addEventListener('keydown', this.onKeyDown);
    this.player.addEventListener('pointermove', this.onPointerActivity);
    this.player.addEventListener('pointerenter', this.onPointerActivity);
    this.player.addEventListener('pointerleave', this.onPointerLeave);
    this.player.addEventListener('focusin', this.onPointerActivity);

    this.video.addEventListener('loadedmetadata', this.onMetadata);
    this.video.addEventListener('timeupdate', this.onNativeTime);
    this.video.addEventListener('progress', this.onNativeProgress);
    this.video.addEventListener('ended', this.onEnded);
    this.video.addEventListener('play', this.onNativePlay);
    this.video.addEventListener('pause', this.onNativePause);
    this.video.addEventListener('waiting', this.onWaiting);
    this.video.addEventListener('playing', this.onPlaying);
    document.addEventListener('fullscreenchange', this.onFullscreenChange);
  }

  disconnectedCallback(): void {
    this.stopLoop();
    window.clearTimeout(this.hideTimer);
    document.removeEventListener('fullscreenchange', this.onFullscreenChange);
    if (this.video) {
      this.video.pause();
    }
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }
  }

  private durationSeconds(): number {
    if (this.video && Number.isFinite(this.video.duration) && this.video.duration > 0) {
      return this.video.duration;
    }
    const raw = Number(this.getAttribute('duration'));
    return Number.isFinite(raw) && raw > 0 ? raw : 90;
  }

  private safeAspect(): string {
    const raw = (this.getAttribute('aspect') ?? '16/9').replace(/\s+/g, '');
    return ['16/9', '4/3', '1/1', '21/9'].includes(raw) ? raw : '16/9';
  }

  private isMuted(): boolean {
    return this.mutedState;
  }

  private hasSource(): boolean {
    return this.stream !== null || Boolean((this.getAttribute('src') ?? '').trim());
  }

  protected sync(): void {
    if (!this.player) return;

    const aspect = this.safeAspect();
    setAttr(this.stage, 'data-aspect', aspect);

    const title = this.getAttribute('title') ?? '';
    this.player.setAttribute('aria-label', title ? `Video player: ${title}` : 'Video player');

    const poster = this.getAttribute('poster') ?? '';
    if (poster) {
      this.posterEl.style.backgroundImage = `url("${poster}")`;
      this.posterEl.hidden = false;
    } else {
      this.posterEl.hidden = true;
    }

    this.mutedState = this.flag('muted') || this.video.muted;
    this.video.loop = this.flag('loop');
    this.video.muted = this.mutedState;

    this.syncSource();

    this.updateDemoVisibility();
    this.updateIcons();
    this.renderTime();
    this.setScrubMax();

    // Controls are always visible at rest (paused); they only auto-hide while
    // actively playing. This also makes the initial dock clickable.
    if (!this.playing) this.showControls();
  }

  private syncSource(): void {
    const src = (this.getAttribute('src') ?? '').trim();

    if (this.stream) {
      this.video.hidden = false;
      if (this.video.srcObject !== this.stream) this.video.srcObject = this.stream;
      return;
    }

    if (src) {
      this.video.hidden = false;
      if (this.video.getAttribute('src') !== src) {
        this.video.src = src;
        this.video.load();
      }
      return;
    }

    // No live source: the demo timer drives the timeline.
    this.video.hidden = true;
  }

  private updateDemoVisibility(): void {
    const useDemo = !this.hasSource();
    this.demoEl.hidden = !useDemo;
    if (useDemo) {
      this.demoTitle.textContent = this.getAttribute('title') ?? 'Demo reel';
      if (this.getAttribute('poster')) this.demoEl.style.opacity = '0';
      else this.demoEl.style.opacity = '';
    } else {
      this.demoEl.style.opacity = '';
    }
  }

  private setScrubMax(): void {
    const duration = this.durationSeconds();
    setAttr(this.scrub, 'max', String(duration));
    if (!this.dragging) {
      setAttr(this.scrub, 'value', String(this.currentTime));
    }
    this.durEl.textContent = formatTime(duration);
    this.curEl.textContent = formatTime(this.currentTime);
  }

  private updateIcons(): void {
    this.playIcon.setAttribute('name', this.playing ? ICONS.pause : ICONS.play);
    this.playBtn.setAttribute('aria-label', this.playing ? 'Pause' : 'Play');
    this.muteIcon.setAttribute('name', this.isMuted() ? ICONS.muted : ICONS.volume);
    this.muteBtn.setAttribute('aria-label', this.isMuted() ? 'Unmute' : 'Mute');
    this.rateBtn.textContent = `${RATES[this.rateIndex]}×`;
    this.fsIcon.setAttribute('name', this.isFullscreen() ? ICONS.exitFullscreen : ICONS.fullscreen);
    this.fsBtn.setAttribute('aria-label', this.isFullscreen() ? 'Exit fullscreen' : 'Fullscreen');
  }

  private renderTime(): void {
    this.curEl.textContent = formatTime(this.currentTime);
    this.durEl.textContent = formatTime(this.durationSeconds());
    const ratio = this.durationSeconds() > 0 ? clamp(this.currentTime / this.durationSeconds(), 0, 1) : 0;
    this.bufferedFill.style.transform = `scaleX(${clamp(this.buffered, ratio, 1)})`;
  }

  private emit(name: string, detail: Record<string, unknown>): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private togglePlay(): void {
    if (this.playing) this.pause();
    else this.play();
  }

  private play(): void {
    if (this.currentTime >= this.durationSeconds() - 0.05) {
      this.currentTime = 0;
    }

    if (this.hasSource()) {
      this.video.muted = this.isMuted();
      void this.video.play().catch(() => {
        this.startDemoLoop();
      });
    } else {
      this.startDemoLoop();
    }
    this.setPlaying(true);
    this.emit('fx-play', { time: this.currentTime });
  }

  private pause(): void {
    if (this.hasSource()) this.video.pause();
    this.stopLoop();
    this.setPlaying(false);
    this.emit('fx-pause', { time: this.currentTime });
  }

  private setPlaying(next: boolean): void {
    this.playing = next;
    this.player.toggleAttribute('data-visible', next ? false : true);
    this.updateIcons();
    this.updateDemoAnimation();
    this.scheduleHide();
    if (!next) this.showControls();
    this.renderTime();
  }

  private startDemoLoop(): void {
    this.stopLoop();
    this.lastFrame = performance.now();
    this.raf = requestAnimationFrame(this.tickDemo);
  }

  private stopLoop(): void {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private tickDemo = (now: number): void => {
    const elapsed = (now - this.lastFrame) / 1000;
    this.lastFrame = now;
    const duration = this.durationSeconds();
    const rate = RATES[this.rateIndex];
    this.currentTime += elapsed * rate;
    this.buffered = Math.min(1, Math.max(this.buffered, this.currentTime / duration + 0.12));

    if (this.currentTime >= duration) {
      if (this.video.loop || this.flag('loop')) {
        this.currentTime = 0;
      } else {
        this.currentTime = duration;
        this.stopLoop();
        this.setPlaying(false);
        this.emit('fx-pause', { time: this.currentTime });
        this.renderTime();
        return;
      }
    }

    setAttr(this.scrub, 'value', String(Number(this.currentTime.toFixed(2))));
    this.renderTime();
    this.raf = requestAnimationFrame(this.tickDemo);
  };

  private updateDemoAnimation(): void {
    if (prefersReducedMotion() || this.demoEl.hidden) return;
    const glow = this.root.querySelector<HTMLElement>('.demo-glow');
    if (!glow) return;
    if (this.playing) {
      gsap.to(glow, {
        scale: 1.18,
        opacity: 0.9,
        duration: 2.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    } else {
      gsap.killTweensOf(glow);
      gsap.to(glow, { scale: 1, opacity: 0.7, duration: 0.4, ease: 'power2.out' });
    }
  }

  private showControls(): void {
    this.player.setAttribute('data-visible', '');
  }

  private scheduleHide(): void {
    window.clearTimeout(this.hideTimer);
    if (!this.playing) {
      this.showControls();
      return;
    }
    this.hideTimer = window.setTimeout(() => {
      if (this.playing && !this.player.contains(document.activeElement)) {
        this.player.removeAttribute('data-visible');
      }
    }, VIDEO_MOTION.idleDelay);
  }

  private onPointerActivity = (): void => {
    this.showControls();
    this.scheduleHide();
  };

  private onPointerLeave = (): void => {
    if (!this.playing) return;
    if (this.player.contains(document.activeElement)) return;
    this.hideTimer = window.setTimeout(() => {
      if (this.playing) this.player.removeAttribute('data-visible');
    }, 700);
  };

  private onTogglePlay = (): void => {
    playTick();
    this.animatePlayButton();
    this.togglePlay();
  };

  private animatePlayButton(): void {
    if (prefersReducedMotion()) return;
    const vars = videoPlayVars();
    gsap.fromTo(
      this.playIcon,
      { scale: 0.82 },
      { scale: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );
  }

  private onToggleMute = (): void => {
    playTick();
    this.mutedState = !this.mutedState;
    this.video.muted = this.mutedState;
    this.toggleAttribute('muted', this.mutedState);
    this.updateIcons();
  };

  private onCycleRate = (): void => {
    playTick();
    this.rateIndex = (this.rateIndex + 1) % RATES.length;
    const rate = RATES[this.rateIndex];
    this.video.playbackRate = rate;
    this.updateIcons();
    this.emit('fx-rate-change', { rate });
    if (prefersReducedMotion()) return;
    const vars = videoRateVars();
    gsap.fromTo(
      this.rateBtn,
      { scale: 0.86 },
      { scale: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
    );
  };

  private isFullscreen(): boolean {
    return document.fullscreenElement === this.player;
  }

  private onToggleFullscreen = (): void => {
    playTick();
    if (this.isFullscreen()) {
      void document.exitFullscreen?.();
    } else if (this.player.requestFullscreen) {
      void this.player.requestFullscreen().catch(() => undefined);
    }
  };

  private onFullscreenChange = (): void => {
    this.updateIcons();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

    switch (event.key) {
      case ' ':
      case 'k':
      case 'K':
        event.preventDefault();
        this.onTogglePlay();
        break;
      case 'm':
      case 'M':
        event.preventDefault();
        this.onToggleMute();
        break;
      case 'f':
      case 'F':
        event.preventDefault();
        this.onToggleFullscreen();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this.seekTo(this.currentTime - 5);
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.seekTo(this.currentTime + 5);
        break;
      default:
        break;
    }
  };

  private seekTo(seconds: number): void {
    const duration = this.durationSeconds();
    this.currentTime = clamp(seconds, 0, duration);
    if (this.hasSource()) {
      try {
        this.video.currentTime = this.currentTime;
      } catch {
        /* seek can fail before metadata */
      }
    }
    setAttr(this.scrub, 'value', String(Number(this.currentTime.toFixed(2))));
    this.renderTime();
    this.emit('fx-seek', { time: this.currentTime });
  }

  private onScrubInput = (event: Event): void => {
    const { value } = (event as CustomEvent<{ value: number }>).detail;
    this.dragging = true;
    this.curEl.textContent = formatTime(value);
  };

  private onScrubCommit = (event: Event): void => {
    const { value } = (event as CustomEvent<{ value: number }>).detail;
    this.dragging = false;
    this.seekTo(value);
  };

  private onMetadata = (): void => {
    this.setScrubMax();
  };

  private onNativeTime = (): void => {
    if (this.dragging) return;
    this.currentTime = this.video.currentTime;
    setAttr(this.scrub, 'value', String(Number(this.currentTime.toFixed(2))));
    this.renderTime();
  };

  private onNativeProgress = (): void => {
    const duration = this.durationSeconds();
    if (this.video.buffered.length > 0 && duration > 0) {
      this.buffered = this.video.buffered.end(this.video.buffered.length - 1) / duration;
      this.renderTime();
    }
  };

  private onNativePlay = (): void => {
    if (this.playing) return;
    this.setPlaying(true);
    this.emit('fx-play', { time: this.currentTime });
  };

  private onNativePause = (): void => {
    if (!this.playing) return;
    this.setPlaying(false);
    this.emit('fx-pause', { time: this.currentTime });
  };

  private onEnded = (): void => {
    if (this.video.loop || this.flag('loop')) return;
    this.setPlaying(false);
    this.emit('fx-pause', { time: this.currentTime });
  };

  private onWaiting = (): void => {
    this.player.setAttribute('data-buffering', '');
  };

  private onPlaying = (): void => {
    this.player.removeAttribute('data-buffering');
  };

  /** Attach a synthetic MediaStream (e.g. canvas.captureStream()) for offline demos. */
  public setStream(stream: MediaStream | null): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
    }
    this.stream = stream;
    if (stream) {
      this.video.hidden = false;
      this.video.srcObject = stream;
      this.video.muted = this.isMuted();
      // Only auto-start when explicitly asked; otherwise stay paused with the
      // controls dock visible so the source is browsable at rest.
      if (this.flag('autoplay')) {
        this.video.play().catch(() => undefined);
      }
    }
    this.updateDemoVisibility();
  }

  public get isPlaying(): boolean {
    return this.playing;
  }

  public get currentSec(): number {
    return this.currentTime;
  }

  public get playbackRate(): number {
    return RATES[this.rateIndex];
  }

  /** Programmatic relative/absolute seek, clamped to the media length. */
  public seek(seconds: number): void {
    this.seekTo(seconds);
  }
}

if (!customElements.get('fx-video-player')) {
  customElements.define('fx-video-player', FxVideoPlayer);
}
