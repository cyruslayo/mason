import { FxElement } from '../atoms/base';
import { gsap } from 'gsap';
import { qrMorphVars } from '../tokens/motion-3z';
import { prefersReducedMotion } from '../tokens/motion';

/* ------------------------------------------------------------------ *
 * Pure-TypeScript ISO/IEC 18004 QR encoder (byte mode, versions 1–10)
 * ------------------------------------------------------------------ */

type Level = 'L' | 'M' | 'Q' | 'H';
type Variant = 'square' | 'rounded' | 'dots';

const LEVELS: readonly Level[] = ['L', 'M', 'Q', 'H'];
const VARIANTS: readonly Variant[] = ['square', 'rounded', 'dots'];

/** 2-bit format indicator per IEC 18004. Index lookup matches `LEVELS`. */
const ECL_FORMAT_BITS: Record<Level, number> = { L: 1, M: 0, Q: 3, H: 2 };

/* Version 1..10 rows (index 0 unused / -1 sentinel), from IEC 18004 Table 9. */
const ECC_CODEWORDS_PER_BLOCK: Readonly<Record<Level, readonly number[]>> = {
  L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18],
  M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
  Q: [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24],
  H: [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28],
};

const NUM_EC_BLOCKS: Readonly<Record<Level, readonly number[]>> = {
  L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4],
  M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
  Q: [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8],
  H: [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8],
};

const getBit = (value: number, index: number): boolean => ((value >>> index) & 1) !== 0;

/** Number of modules available for data + ECC (function patterns removed). */
const numRawDataModules = (version: number): number => {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (version >= 7) result -= 36;
  }
  return result;
};

const numDataCodewords = (version: number, level: Level): number =>
  Math.floor(numRawDataModules(version) / 8) -
  ECC_CODEWORDS_PER_BLOCK[level][version] * NUM_EC_BLOCKS[level][version];

const gfMultiply = (x: number, y: number): number => {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
};

const rsComputeDivisor = (degree: number): number[] => {
  const result = new Array<number>(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < degree; j += 1) {
      result[j] = gfMultiply(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMultiply(root, 0x02);
  }
  return result;
};

const rsComputeRemainder = (data: readonly number[], divisor: readonly number[]): number[] => {
  const result = divisor.map(() => 0);
  for (const byte of data) {
    const factor = byte ^ (result.shift() as number);
    result.push(0);
    divisor.forEach((coef, index) => {
      result[index] ^= gfMultiply(coef, factor);
    });
  }
  return result;
};

interface QrMatrix {
  size: number;
  modules: boolean[][];
}

class QrEncoder {
  private readonly version: number;
  private readonly level: Level;
  private readonly size: number;
  private readonly modules: boolean[][];
  private readonly isFunction: boolean[][];

  constructor(version: number, level: Level) {
    this.version = version;
    this.level = level;
    this.size = version * 4 + 17;
    this.modules = Array.from({ length: this.size }, () =>
      new Array<boolean>(this.size).fill(false),
    );
    this.isFunction = Array.from({ length: this.size }, () =>
      new Array<boolean>(this.size).fill(false),
    );
  }

  private setFunction(x: number, y: number, dark: boolean): void {
    this.modules[y][x] = dark;
    this.isFunction[y][x] = true;
  }

  private drawFinder(cx: number, cy: number): void {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || x >= this.size || y < 0 || y >= this.size) continue;
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        this.setFunction(x, y, dist !== 2 && dist !== 4);
      }
    }
  }

  private alignmentPositions(): number[] {
    if (this.version === 1) return [];
    const numAlign = Math.floor(this.version / 7) + 2;
    const step =
      this.version === 32
        ? 26
        : Math.ceil((this.version * 4 + 4) / (numAlign * 2 - 2)) * 2;
    const result = [6];
    for (let pos = this.size - 7; result.length < numAlign; pos -= step) {
      result.splice(1, 0, pos);
    }
    return result;
  }

  private drawAlignment(): void {
    const positions = this.alignmentPositions();
    const count = positions.length;
    for (let i = 0; i < count; i += 1) {
      for (let j = 0; j < count; j += 1) {
        if (
          (i === 0 && j === 0) ||
          (i === 0 && j === count - 1) ||
          (i === count - 1 && j === 0)
        ) {
          continue;
        }
        const cx = positions[i];
        const cy = positions[j];
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            const dist = Math.max(Math.abs(dx), Math.abs(dy));
            this.setFunction(cx + dx, cy + dy, dist !== 1);
          }
        }
      }
    }
  }

  private drawTiming(): void {
    for (let i = 0; i < this.size; i += 1) {
      if (!this.isFunction[6][i]) this.setFunction(i, 6, i % 2 === 0);
      if (!this.isFunction[i][6]) this.setFunction(6, i, i % 2 === 0);
    }
  }

  private drawFormat(mask: number): void {
    const data = (ECL_FORMAT_BITS[this.level] << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i += 1) {
      rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    const bits = ((data << 10) | rem) ^ 0x5412;

    for (let i = 0; i <= 5; i += 1) this.setFunction(8, i, getBit(bits, i));
    this.setFunction(8, 7, getBit(bits, 6));
    this.setFunction(8, 8, getBit(bits, 7));
    this.setFunction(7, 8, getBit(bits, 8));
    for (let i = 9; i < 15; i += 1) this.setFunction(14 - i, 8, getBit(bits, i));

    for (let i = 0; i < 8; i += 1) this.setFunction(this.size - 1 - i, 8, getBit(bits, i));
    for (let i = 8; i < 15; i += 1) this.setFunction(8, this.size - 15 + i, getBit(bits, i));
    this.setFunction(8, this.size - 8, true);
  }

  private drawVersionBits(): void {
    if (this.version < 7) return;
    let rem = this.version;
    for (let i = 0; i < 12; i += 1) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    }
    const bits = (this.version << 12) | rem;
    for (let i = 0; i < 18; i += 1) {
      const bit = getBit(bits, i);
      const a = this.size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      this.setFunction(a, b, bit);
      this.setFunction(b, a, bit);
    }
  }

  private drawFunctionPatterns(): void {
    this.drawTiming();
    this.drawFinder(3, 3);
    this.drawFinder(this.size - 4, 3);
    this.drawFinder(3, this.size - 4);
    this.drawAlignment();
    this.drawFormat(0);
    this.drawVersionBits();
  }

  private drawCodewords(data: readonly number[]): void {
    let i = 0;
    for (let right = this.size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < this.size; vert += 1) {
        for (let j = 0; j < 2; j += 1) {
          const x = right - j;
          const upward = ((right + 1) & 2) === 0;
          const y = upward ? this.size - 1 - vert : vert;
          if (!this.isFunction[y][x] && i < data.length * 8) {
            this.modules[y][x] = getBit(data[i >>> 3], 7 - (i & 7));
            i += 1;
          }
        }
      }
    }
  }

  private static maskBit(mask: number, x: number, y: number): boolean {
    switch (mask) {
      case 0:
        return (x + y) % 2 === 0;
      case 1:
        return y % 2 === 0;
      case 2:
        return x % 3 === 0;
      case 3:
        return (x + y) % 3 === 0;
      case 4:
        return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
      case 5:
        return ((x * y) % 2) + ((x * y) % 3) === 0;
      case 6:
        return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
      case 7:
        return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
      default:
        return false;
    }
  }

  private applyMask(mask: number): void {
    for (let y = 0; y < this.size; y += 1) {
      for (let x = 0; x < this.size; x += 1) {
        if (this.isFunction[y][x]) continue;
        if (QrEncoder.maskBit(mask, x, y)) this.modules[y][x] = !this.modules[y][x];
      }
    }
  }

  private penalty(): number {
    const size = this.size;
    const modules = this.modules;
    let score = 0;

    // Rule 1 — runs of 5+ same-colour modules in rows and columns.
    for (let y = 0; y < size; y += 1) {
      let run = 1;
      for (let x = 1; x < size; x += 1) {
        if (modules[y][x] === modules[y][x - 1]) {
          run += 1;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let x = 0; x < size; x += 1) {
      let run = 1;
      for (let y = 1; y < size; y += 1) {
        if (modules[y][x] === modules[y - 1][x]) {
          run += 1;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }

    // Rule 2 — 2x2 blocks of one colour.
    for (let y = 0; y < size - 1; y += 1) {
      for (let x = 0; x < size - 1; x += 1) {
        const c = modules[y][x];
        if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) {
          score += 3;
        }
      }
    }

    // Rule 3 — finder-like 1:1:3:1:1 patterns with four-module light guard.
    const pattern = [true, false, true, true, true, false, true];
    const matchesPattern = (get: (i: number) => boolean, start: number): boolean => {
      for (let k = 0; k < pattern.length; k += 1) {
        if (get(start + k) !== pattern[k]) return false;
      }
      return true;
    };
    const guarded = (get: (i: number) => boolean, start: number, sizeLimit: number): boolean => {
      if (start >= 4) {
        let ok = true;
        for (let k = 1; k <= 4; k += 1) {
          if (get(start - k)) {
            ok = false;
            break;
          }
        }
        if (ok) return true;
      }
      if (start + 7 + 4 <= sizeLimit) {
        let ok = true;
        for (let k = 0; k < 4; k += 1) {
          if (get(start + 7 + k)) {
            ok = false;
            break;
          }
        }
        if (ok) return true;
      }
      return false;
    };

    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x + 7 <= size; x += 1) {
        if (matchesPattern((i) => modules[y][i], x) && guarded((i) => modules[y][i], x, size)) {
          score += 40;
        }
      }
    }
    for (let x = 0; x < size; x += 1) {
      for (let y = 0; y + 7 <= size; y += 1) {
        if (matchesPattern((i) => modules[i][x], y) && guarded((i) => modules[i][x], y, size)) {
          score += 40;
        }
      }
    }

    // Rule 4 — balance of dark vs light.
    let dark = 0;
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) if (modules[y][x]) dark += 1;
    }
    const total = size * size;
    const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
    score += Math.max(0, k) * 10;

    return score;
  }

  build(): QrMatrix {
    this.drawFunctionPatterns();
    const data = this.encodeData();
    this.drawCodewords(data);

    let bestMask = 0;
    let bestPenalty = Number.POSITIVE_INFINITY;
    for (let mask = 0; mask < 8; mask += 1) {
      this.applyMask(mask);
      this.drawFormat(mask);
      const penalty = this.penalty();
      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestMask = mask;
      }
      this.applyMask(mask); // undo (XOR is its own inverse)
    }

    this.applyMask(bestMask);
    this.drawFormat(bestMask);

    return { size: this.size, modules: this.modules };
  }

  private encodeData(): number[] {
    const bits: number[] = [];
    const pushBits = (value: number, length: number): void => {
      for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
    };

    const text = this.text;
    const bytes = new TextEncoder().encode(text);
    const dataCodewords = numDataCodewords(this.version, this.level);
    const capacityBits = dataCodewords * 8;

    pushBits(0b0100, 4); // byte mode
    pushBits(bytes.length, this.version <= 9 ? 8 : 16);
    for (const byte of bytes) pushBits(byte, 8);

    const terminator = Math.min(4, capacityBits - bits.length);
    pushBits(0, terminator);
    while (bits.length % 8 !== 0) bits.push(0);

    const data: number[] = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
      data.push(byte);
    }
    for (let pad = 0xec; data.length < dataCodewords; pad ^= 0xec ^ 0x11) {
      data.push(pad);
    }

    return addEccAndInterleave(data, this.version, this.level);
  }

  private text = '';

  setText(value: string): this {
    this.text = value;
    return this;
  }
}

const addEccAndInterleave = (
  data: readonly number[],
  version: number,
  level: Level,
): number[] => {
  const numBlocks = NUM_EC_BLOCKS[level][version];
  const blockEccLen = ECC_CODEWORDS_PER_BLOCK[level][version];
  const rawCodewords = Math.floor(numRawDataModules(version) / 8);
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  const shortBlockLen = Math.floor(rawCodewords / numBlocks);

  const divisor = rsComputeDivisor(blockEccLen);
  const blocks: number[][] = [];
  for (let i = 0, k = 0; i < numBlocks; i += 1) {
    const dat = data.slice(
      k,
      k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1),
    );
    k += dat.length;
    const ecc = rsComputeRemainder(dat, divisor);
    const block = dat.slice();
    if (i < numShortBlocks) block.push(0);
    blocks.push(block.concat(ecc));
  }

  const result: number[] = [];
  for (let i = 0; i < blocks[0].length; i += 1) {
    blocks.forEach((block, j) => {
      if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks) {
        result.push(block[i]);
      }
    });
  }
  return result;
};

const byteCapacity = (version: number, level: Level): number => {
  const capacityBits = numDataCodewords(version, level) * 8;
  const headerBits = 4 + (version <= 9 ? 8 : 16);
  return Math.max(0, Math.floor((capacityBits - headerBits) / 8));
};

const encodeQr = (text: string, level: Level): QrMatrix => {
  const bytes = new TextEncoder().encode(text);
  const fits = (version: number): boolean => {
    const capacityBits = numDataCodewords(version, level) * 8;
    const ccBits = version <= 9 ? 8 : 16;
    return 4 + ccBits + bytes.length * 8 <= capacityBits;
  };

  let chosen = 0;
  for (let version = 1; version <= 10; version += 1) {
    if (fits(version)) {
      chosen = version;
      break;
    }
  }

  // Too large for version 10: trim the string (by encoded byte length) to the
  // largest prefix that still fits, so we always emit a valid, decodable code.
  if (chosen === 0) {
    chosen = 10;
    const maxBytes = byteCapacity(10, level);
    let prefix = '';
    let used = 0;
    for (const char of text) {
      const size = new TextEncoder().encode(char).length;
      if (used + size > maxBytes) break;
      prefix += char;
      used += size;
    }
    return new QrEncoder(chosen, level).setText(prefix).build();
  }

  return new QrEncoder(chosen, level).setText(text).build();
};

/* ------------------------------------------------------------------ *
 * Rendering
 * ------------------------------------------------------------------ */

const buildSvgMarkup = (
  matrix: QrMatrix,
  quiet: number,
  variant: Variant,
): { markup: string; total: number } => {
  const total = matrix.size + quiet * 2;
  const { size, modules } = matrix;

  if (variant === 'square') {
    let path = '';
    for (let y = 0; y < size; y += 1) {
      let x = 0;
      while (x < size) {
        if (modules[y][x]) {
          let run = 1;
          while (x + run < size && modules[y][x + run]) run += 1;
          path += `M${x + quiet} ${y + quiet}h${run}v1h-${run}z`;
          x += run;
        } else {
          x += 1;
        }
      }
    }
    return {
      markup: `<path class="module" d="${path}" fill="currentColor"/>`,
      total,
    };
  }

  const radius = variant === 'dots' ? 0.5 : 0.28;
  let nodes = '';
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!modules[y][x]) continue;
      if (variant === 'dots') {
        nodes += `<circle cx="${x + quiet + 0.5}" cy="${y + quiet + 0.5}" r="0.44"/>`;
      } else {
        nodes += `<rect x="${x + quiet + 0.06}" y="${y + quiet + 0.06}" width="0.88" height="0.88" rx="${radius}"/>`;
      }
    }
  }
  return { markup: `<g class="module" fill="currentColor">${nodes}</g>`, total };
};

const styles = `
  :host {
    display: inline-flex;
    vertical-align: middle;
    max-width: 100%;
  }

  :host([hidden]) { display: none; }

  .qr {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 10px;
    border-radius: var(--fx-radius-lg, 14px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    box-sizing: border-box;
  }

  svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  .logo {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22%;
    aspect-ratio: 1;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
    border: 1px solid var(--fx-border);
    padding: 6px;
    box-sizing: border-box;
    overflow: hidden;
  }

  .logo[hidden] { display: none; }

  .logo ::slotted(*) {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    display: block;
  }

  @media (prefers-reduced-motion: reduce) {
    svg { transition: none; }
  }
`;

const content = `
  <div class="qr" part="container">
    <svg class="matrix" part="svg" role="img"></svg>
    <div class="logo" part="logo" hidden><slot name="logo"></slot></div>
  </div>
`;

export class FxQrCode extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['value', 'size', 'level', 'variant', 'quiet-zone', 'label'];
  }

  private container!: HTMLDivElement;
  private svg!: SVGSVGElement;
  private logoEl!: HTMLDivElement;
  private logoSlot!: HTMLSlotElement;
  private lastValue: string | null = null;
  private lastSignature = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.container = this.query<HTMLDivElement>('.qr');
    this.svg = this.query<SVGSVGElement>('.matrix');
    this.logoEl = this.query<HTMLDivElement>('.logo');
    this.logoSlot = this.query<HTMLSlotElement>('slot[name="logo"]');
    this.logoSlot.addEventListener('slotchange', this.onLogoChange);
  }

  private sizePx(): number {
    const raw = Number(this.getAttribute('size'));
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 180;
  }

  private level(): Level {
    const raw = this.getAttribute('level');
    return LEVELS.includes(raw as Level) ? (raw as Level) : 'M';
  }

  private variant(): Variant {
    const raw = this.getAttribute('variant');
    return VARIANTS.includes(raw as Variant) ? (raw as Variant) : 'rounded';
  }

  private quiet(): number {
    const raw = Number(this.getAttribute('quiet-zone'));
    return Number.isFinite(raw) && raw >= 0 ? Math.min(8, Math.floor(raw)) : 2;
  }

  private hasLogo(): boolean {
    return this.logoSlot.assignedNodes({ flatten: true }).some((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) return true;
      return (node.textContent ?? '').trim().length > 0;
    });
  }

  private onLogoChange = (): void => {
    this.render();
  };

  protected sync(): void {
    if (!this.svg) return;
    this.render();
  }

  private effectiveLevel(): Level {
    if (this.hasLogo() && this.getAttribute('level') !== 'H') return 'H';
    return this.level();
  }

  private render(): void {
    const size = this.sizePx();
    const quiet = this.quiet();
    const variant = this.variant();
    const level = this.effectiveLevel();
    const value = this.getAttribute('value') ?? '';
    const label = this.getAttribute('label') ?? `QR code${value ? `: ${value}` : ''}`;

    this.container.style.width = `${size}px`;
    this.container.style.height = `${size}px`;

    const logoPresent = this.hasLogo();
    this.logoEl.hidden = !logoPresent;
    this.toggleAttribute('data-logo', logoPresent);

    const signature = `${value}|${level}|${variant}|${quiet}`;
    const changed = this.lastValue !== value;

    // The accessible name tracks `label`/`value` even when the matrix itself is
    // unchanged, so only the expensive path below is gated on the signature.
    this.svg.setAttribute('aria-label', label);
    if (signature === this.lastSignature) return;
    this.lastSignature = signature;
    this.lastValue = value;

    const matrix = encodeQr(value, level);
    const { markup, total } = buildSvgMarkup(matrix, quiet, variant);

    this.svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
    this.svg.setAttribute('width', String(size));
    this.svg.setAttribute('height', String(size));
    this.svg.setAttribute('shape-rendering', variant === 'square' ? 'crispEdges' : 'geometricPrecision');
    this.svg.setAttribute('role', 'img');
    this.svg.innerHTML = `<rect class="bg" width="${total}" height="${total}" fill="var(--fx-surface-elevated)"/>${markup}`;

    if (changed && !prefersReducedMotion()) {
      const vars = qrMorphVars();
      gsap.fromTo(
        this.svg,
        { scale: 0.97, opacity: 0.6, transformOrigin: 'center center' },
        { scale: 1, opacity: 1, duration: vars.duration, ease: vars.ease, overwrite: 'auto' },
      );
    } else if (changed) {
      gsap.set(this.svg, { clearProps: 'transform,opacity' });
    }
  }

  public get value(): string {
    return this.getAttribute('value') ?? '';
  }

  public set value(next: string) {
    this.setAttribute('value', next);
  }

  /** PNG/vector-ready data URL of the current matrix (SVG source). */
  public toDataUrl(): string {
    const clone = this.svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    // Resolve the token to a literal so the export is self-contained.
    const ink = getComputedStyle(this).getPropertyValue('--fx-ink').trim() || '#111214';
    const surface =
      getComputedStyle(this).getPropertyValue('--fx-surface-elevated').trim() || '#ffffff';
    const bg = clone.querySelector('.bg');
    if (bg) bg.setAttribute('fill', surface);
    clone.querySelectorAll<SVGElement>('.module').forEach((node) => {
      node.setAttribute('fill', ink);
      node.style.color = ink;
    });
    clone.style.color = ink;
    const serialized = new XMLSerializer().serializeToString(clone);

    const bytes = new TextEncoder().encode(serialized);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return `data:image/svg+xml;base64,${btoa(binary)}`;
  }
}

if (!customElements.get('fx-qr-code')) {
  customElements.define('fx-qr-code', FxQrCode);
}
