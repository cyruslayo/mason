/**
 * Tier 0 audio tokens.
 *
 * Zero-asset micro-sounds synthesised with the Web Audio API — no files, no
 * network, no Howler. Everything is deliberately tiny (per-voice peaks around
 * 0.03–0.06 gain) so clicks read as hardware tactility, never as UI noise.
 */

import { prefersReducedMotion } from './motion';

let muted = false;
let context: AudioContext | null = null;
let master: GainNode | null = null;

const getContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;

  if (!context) {
    const Ctor = window.AudioContext;
    if (!Ctor) return null;
    context = new Ctor();
    master = context.createGain();
    master.gain.value = 1;
    master.connect(context.destination);
  }

  if (context.state === 'suspended') {
    void context.resume();
  }

  return context;
};

const canPlay = (): boolean => !muted && !prefersReducedMotion();

/** Tiny noise bed used for the crisp “switch contact” part of a click. */
const noiseBuffer = (ctx: AudioContext, seconds: number): AudioBuffer => {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.6;
  }
  return buffer;
};

interface ToneOptions {
  frequency: number;
  endFrequency?: number;
  type?: OscillatorType;
  peak?: number;
  attack?: number;
  decay: number;
  delay?: number;
}

const tone = (ctx: AudioContext, options: ToneOptions): void => {
  const {
    frequency,
    endFrequency,
    type = 'sine',
    peak = 0.04,
    attack = 0.004,
    decay,
    delay = 0,
  } = options;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency && endFrequency !== frequency) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(1, endFrequency),
      now + decay,
    );
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

  osc.connect(gain).connect(master as GainNode);
  osc.start(now);
  osc.stop(now + decay + 0.02);
};

const click = (ctx: AudioContext, options: { peak?: number; cutoff?: number; delay?: number } = {}): void => {
  const { peak = 0.03, cutoff = 3200, delay = 0 } = options;
  const now = ctx.currentTime + delay;

  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx, 0.03);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = cutoff;
  filter.Q.value = 1.2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

  source.connect(filter).connect(gain).connect(master as GainNode);
  source.start(now);
  source.stop(now + 0.04);
};

/** Instant press / release feedback. */
export const playTick = (): void => {
  if (!canPlay()) return;
  const ctx = getContext();
  if (!ctx) return;
  click(ctx, { peak: 0.028, cutoff: 3400 });
};

/** Switch flip. `on` glides up, `off` glides down. */
export const playToggle = (on: boolean): void => {
  if (!canPlay()) return;
  const ctx = getContext();
  if (!ctx) return;

  click(ctx, { peak: 0.02, cutoff: 2600 });
  tone(ctx, {
    frequency: on ? 520 : 620,
    endFrequency: on ? 740 : 430,
    type: 'triangle',
    peak: 0.035,
    decay: 0.1,
    delay: 0.008,
  });
};

/** Confirmation chime — a clean rising fourth. */
export const playSuccess = (): void => {
  if (!canPlay()) return;
  const ctx = getContext();
  if (!ctx) return;

  tone(ctx, { frequency: 784, peak: 0.038, decay: 0.12, type: 'sine' });
  tone(ctx, {
    frequency: 1174.7,
    peak: 0.032,
    decay: 0.16,
    delay: 0.07,
    type: 'sine',
  });
};

/** Damped low thud for invalid input. */
export const playError = (): void => {
  if (!canPlay()) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 720;
  filter.connect(master as GainNode);

  const voices = [
    { frequency: 190, decay: 0.16 },
    { frequency: 146, decay: 0.19 },
  ];

  for (const voice of voices) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(voice.frequency, now);
    osc.frequency.exponentialRampToValueAtTime(
      voice.frequency * 0.82,
      now + voice.decay,
    );
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + voice.decay);
    osc.connect(gain).connect(filter);
    osc.start(now);
    osc.stop(now + voice.decay + 0.02);
  }
};

/** Global mute switch. Persists for the lifetime of the page. */
export const setMuted = (value: boolean): void => {
  muted = value;
  if (master) master.gain.value = value ? 0 : 1;
};

export const toggleMuted = (): boolean => {
  setMuted(!muted);
  return muted;
};

export const isMuted = (): boolean => muted;
