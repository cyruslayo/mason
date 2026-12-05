import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import '../atoms/fx-badge';
import '../atoms/fx-copy-button';

/** Strip leading/trailing blank lines and the common indent of slotted text. */
const normalizeText = (raw: string): string => {
  const lines = raw.replace(/\r\n?/g, '\n').split('\n');
  while (lines.length > 0 && lines[0].trim() === '') lines.shift();
  while (lines.length > 0 && lines[lines.length - 1].trim() === '') lines.pop();

  const indents = lines
    .filter((line) => line.trim().length > 0)
    .map((line) => (line.match(/^[ \t]*/) ?? [''])[0].length);
  const common = indents.length > 0 ? Math.min(...indents) : 0;

  return lines.map((line) => line.slice(common)).join('\n');
};

const styles = `
  :host {
    display: block;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .block {
    border: 1px solid var(--fx-border);
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-elevated);
    color: var(--fx-ink);
    overflow: hidden;
  }

  .header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 8px 7px 12px;
    border-bottom: 1px solid var(--fx-border);
    background: color-mix(in srgb, var(--fx-ink) 3%, transparent);
  }

  .filename {
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    letter-spacing: 0.01em;
    color: var(--fx-ink-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .filename:empty { display: none; }

  .lang[hidden] { display: none; }

  .spacer { flex: 1; }

  .copy { flex: none; }

  .copy::part(button) {
    height: 26px;
    padding: 0 9px;
    border-radius: var(--fx-radius-sm, 6px);
    border-color: transparent;
    background: transparent;
  }

  .copy::part(button):hover {
    border-color: var(--fx-border-strong);
    background: var(--fx-surface-hover);
  }

  .pre {
    margin: 0;
    padding: 12px 0;
    overflow: auto;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.6;
    tab-size: 2;
  }

  .code { display: block; }

  .line {
    display: block;
    min-height: 1.6em;
    padding: 0 16px;
    white-space: pre;
  }

  .line.highlight {
    background: color-mix(in srgb, var(--fx-accent) 12%, transparent);
    box-shadow: inset 2px 0 0 var(--fx-accent);
  }

  .ln {
    display: inline-block;
    width: calc(var(--_ln-w, 2ch) + 0.75em);
    margin-right: 14px;
    text-align: right;
    color: var(--fx-ink-muted);
    opacity: 0.6;
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    user-select: none;
    -webkit-user-select: none;
  }
`;

const content = `
  <div class="block" part="block">
    <div class="header" part="header">
      <span class="filename" part="filename"></span>
      <fx-badge class="lang" part="language" size="sm" variant="accent" hidden></fx-badge>
      <span class="spacer"></span>
      <fx-copy-button class="copy" part="copy"></fx-copy-button>
    </div>
    <pre class="pre" part="pre"><code class="code" part="code"></code></pre>
  </div>
`;

export class FxCodeBlock extends FxElement {
  static get observedAttributes(): string[] {
    return ['code', 'language', 'filename', 'line-numbers', 'highlight'];
  }

  private blockEl!: HTMLDivElement;
  private filenameEl!: HTMLSpanElement;
  private langEl!: HTMLElement;
  private copyEl!: HTMLElement;
  private codeEl!: HTMLElement;
  private lastSignature = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.blockEl = this.query<HTMLDivElement>('.block');
    this.filenameEl = this.query<HTMLSpanElement>('.filename');
    this.langEl = this.query<HTMLElement>('.lang');
    this.copyEl = this.query<HTMLElement>('.copy');
    this.codeEl = this.query<HTMLElement>('.code');
  }

  private resolveCode(): string {
    const attribute = this.getAttribute('code');
    if (attribute !== null) return attribute.replace(/\r\n?/g, '\n');
    return normalizeText(this.textContent ?? '');
  }

  protected sync(): void {
    if (!this.codeEl) return;

    const code = this.resolveCode();
    const filename = this.getAttribute('filename') ?? '';
    const language = this.getAttribute('language') ?? '';
    const showNumbers = this.flag('line-numbers');
    const highlightRaw = this.getAttribute('highlight') ?? '';

    this.filenameEl.textContent = filename;
    this.langEl.textContent = language;
    this.langEl.hidden = language.length === 0;

    setAttr(this.copyEl, 'value', code);

    const signature = `${showNumbers ? '1' : '0'}|${highlightRaw}|${code}`;
    if (signature === this.lastSignature) return;
    this.lastSignature = signature;

    this.render(code, showNumbers, this.parseHighlight(highlightRaw));
  }

  private parseHighlight(raw: string): Set<number> {
    const set = new Set<number>();
    for (const part of raw.split(',')) {
      const value = Number.parseInt(part.trim(), 10);
      if (Number.isFinite(value) && value > 0) set.add(value);
    }
    return set;
  }

  private render(code: string, showNumbers: boolean, highlight: Set<number>): void {
    const lines = code.length > 0 ? code.split('\n') : [];
    this.blockEl.style.setProperty('--_ln-w', `${String(lines.length).length}ch`);

    const fragment = document.createDocumentFragment();

    lines.forEach((text, index) => {
      const line = document.createElement('div');
      line.className = 'line';
      if (highlight.has(index + 1)) line.classList.add('highlight');

      if (showNumbers) {
        const number = document.createElement('span');
        number.className = 'ln';
        number.textContent = String(index + 1);
        number.setAttribute('aria-hidden', 'true');
        line.append(number);
      }

      const body = document.createElement('span');
      body.className = 'text';
      body.textContent = text.length > 0 ? text : ' ';
      line.append(body);

      fragment.append(line);
    });

    this.codeEl.replaceChildren(fragment);
  }
}

if (!customElements.get('fx-code-block')) {
  customElements.define('fx-code-block', FxCodeBlock);
}
