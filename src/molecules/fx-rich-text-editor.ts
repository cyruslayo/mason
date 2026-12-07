import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { playTick } from '../tokens/audio';
import { prefersReducedMotion, rtePressVars } from '../tokens/motion';
import { gsap } from 'gsap';
import '../atoms/fx-icon';
import '../atoms/fx-kbd';

const ALLOWED_TAGS = new Set([
  'p',
  'div',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'del',
  'strike',
  'code',
  'pre',
  'blockquote',
  'ul',
  'ol',
  'li',
  'a',
  'h1',
  'h2',
  'h3',
  'h4',
  'hr',
  'span',
]);

const DROP_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'form',
  'input',
  'textarea',
  'button',
  'select',
  'option',
  'svg',
  'math',
  'link',
  'meta',
  'base',
  'img',
  'video',
  'audio',
  'canvas',
  'frame',
  'frameset',
  'noscript',
  'template',
]);

const SAFE_URL = /^(https?:|mailto:|tel:|\/|#|\.|[\w-]+@)/i;

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const copyClean = (source: Node, target: Node, doc: Document): void => {
  for (const child of Array.from(source.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      target.appendChild(doc.createTextNode(child.textContent ?? ''));
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;

    const el = child as Element;
    const tag = el.tagName.toLowerCase();
    if (DROP_TAGS.has(tag)) continue;
    if (!ALLOWED_TAGS.has(tag)) {
      copyClean(el, target, doc);
      continue;
    }

    const cleanEl = doc.createElement(tag);

    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on') || name === 'style' || name === 'srcdoc') continue;

      if (tag === 'a') {
        if (name === 'href') {
          const url = attr.value.trim();
          if (url && SAFE_URL.test(url) && !/^javascript:/i.test(url)) {
            cleanEl.setAttribute('href', url);
          }
        } else if (name === 'title' || name === 'target' || name === 'rel') {
          cleanEl.setAttribute(name, attr.value);
        }
      }
    }

    copyClean(el, cleanEl, doc);
    target.appendChild(cleanEl);
  }
};

const sanitizeHtml = (input: string | null): string => {
  if (!input) return '';
  const doc = new DOMParser().parseFromString(`<div>${input}</div>`, 'text/html');
  const source = doc.body.firstElementChild;
  const out = document.createElement('div');
  if (source) copyClean(source, out, doc);
  return out.innerHTML;
};

const inlineMarkdown = (node: Node): string => {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  const inner = Array.from(el.childNodes).map(inlineMarkdown).join('');

  switch (tag) {
    case 'strong':
    case 'b':
      return inner.trim() ? `**${inner}**` : inner;
    case 'em':
    case 'i':
      return inner.trim() ? `*${inner}*` : inner;
    case 'u':
      return inner.trim() ? `<u>${inner}</u>` : inner;
    case 's':
    case 'del':
    case 'strike':
      return inner.trim() ? `~~${inner}~~` : inner;
    case 'code':
      return `\`${el.textContent ?? ''}\``;
    case 'br':
      return '\n';
    case 'a': {
      const href = el.getAttribute('href') ?? '';
      return inner.trim() ? `[${inner}](${href})` : inner;
    }
    default:
      return inner;
  }
};

const blockMarkdown = (node: Node): string => {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    return text;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as Element;
  const tag = el.tagName.toLowerCase();

  switch (tag) {
    case 'h1':
      return `# ${inlineMarkdown(el).trim()}\n\n`;
    case 'h2':
      return `## ${inlineMarkdown(el).trim()}\n\n`;
    case 'h3':
      return `### ${inlineMarkdown(el).trim()}\n\n`;
    case 'h4':
      return `#### ${inlineMarkdown(el).trim()}\n\n`;
    case 'blockquote': {
      const body = Array.from(el.childNodes)
        .map(blockMarkdown)
        .join('')
        .replace(/\n+$/, '');
      const quoted = body
        .split('\n')
        .map((line) => (line.trim() ? `> ${line}` : '>'))
        .join('\n');
      return `${quoted}\n\n`;
    }
    case 'ul': {
      const items = Array.from(el.children)
        .filter((child) => child.tagName.toLowerCase() === 'li')
        .map((li) => `- ${inlineMarkdown(li).trim()}`);
      return `${items.join('\n')}\n\n`;
    }
    case 'ol': {
      const items = Array.from(el.children)
        .filter((child) => child.tagName.toLowerCase() === 'li')
        .map((li, index) => `${index + 1}. ${inlineMarkdown(li).trim()}`);
      return `${items.join('\n')}\n\n`;
    }
    case 'pre': {
      const code = (el.textContent ?? '').replace(/\n+$/, '');
      return `\`\`\`\n${code}\n\`\`\`\n\n`;
    }
    case 'hr':
      return '---\n\n';
    default:
      return Array.from(el.childNodes)
        .map((child) =>
          child.nodeType === Node.ELEMENT_NODE &&
          ['ul', 'ol', 'blockquote', 'pre', 'h1', 'h2', 'h3', 'h4'].includes(
            (child as Element).tagName.toLowerCase(),
          )
            ? blockMarkdown(child)
            : inlineMarkdown(child),
        )
        .join('');
  }
};

const toMarkdown = (root: HTMLElement): string => {
  const blocks: string[] = [];
  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = (node as Element).tagName.toLowerCase();
      if (['h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'blockquote', 'pre', 'hr'].includes(tag)) {
        blocks.push(blockMarkdown(node));
      } else {
        const text = blockMarkdown(node).trim();
        blocks.push(text || '');
      }
      continue;
    }
    const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (text) blocks.push(text);
  }
  return blocks
    .filter((block) => block.length > 0)
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const styles = `
  :host {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .editor {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .label {
    font-size: var(--fx-text-sm, 0.8125rem);
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink-muted);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .label:empty { display: none; }

  .frame {
    border: 1px solid var(--fx-border-strong);
    border-radius: var(--fx-radius-lg, 14px);
    background: var(--fx-surface-elevated);
    overflow: hidden;
    transition: border-color 160ms ease, box-shadow 160ms ease;
  }

  .frame[data-focused] {
    border-color: var(--fx-accent);
    box-shadow: var(--fx-ring);
  }

  .frame[data-disabled] {
    opacity: 0.55;
  }

  .toolbar {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 6px 8px;
    border-bottom: 1px solid var(--fx-border);
    background: color-mix(in srgb, var(--fx-ink) 3%, transparent);
    flex-wrap: wrap;
  }

  .tool {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted);
    transition: background-color 140ms ease, color 140ms ease;
  }

  .tool:hover:not(:disabled) {
    background: var(--fx-highlight);
    color: var(--fx-ink);
  }

  .tool[data-active] {
    background: color-mix(in srgb, var(--fx-accent) 18%, transparent);
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .tool:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .tool:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .sep {
    width: 1px;
    height: 16px;
    margin: 0 4px;
    background: var(--fx-border-strong);
    flex: none;
  }

  .surface {
    position: relative;
    display: flex;
  }

  .editable {
    flex: 1;
    min-width: 0;
    padding: 14px 16px;
    color: var(--fx-ink);
    font-size: var(--fx-text-md, 0.9375rem);
    line-height: 1.65;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    outline: none;
    overflow-wrap: anywhere;
    caret-color: var(--fx-accent);
  }

  .editable:empty::before,
  .surface[data-empty] .editable::before {
    content: attr(data-placeholder);
    color: var(--fx-ink-muted);
    opacity: 0.75;
    pointer-events: none;
  }

  .editable p { margin: 0 0 0.7em; }
  .editable p:last-child { margin-bottom: 0; }

  .editable h1,
  .editable h2,
  .editable h3 {
    margin: 0.8em 0 0.4em;
    line-height: 1.25;
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .editable blockquote {
    margin: 0 0 0.7em;
    padding: 2px 0 2px 12px;
    border-left: 2px solid var(--fx-accent);
    color: var(--fx-ink-muted);
  }

  .editable ul,
  .editable ol {
    margin: 0 0 0.7em;
    padding-left: 22px;
  }

  .editable li { margin: 2px 0; }

  .editable a {
    color: var(--fx-accent-text, var(--fx-accent));
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .editable code {
    padding: 1px 5px;
    border-radius: var(--fx-radius-sm, 6px);
    background: var(--fx-surface-hover);
    border: 1px solid var(--fx-border);
    font-family: var(--fx-font-mono);
    font-size: 0.85em;
  }

  .editable pre {
    margin: 0 0 0.7em;
    padding: 10px 12px;
    border-radius: var(--fx-radius-md, 10px);
    background: var(--fx-surface-hover);
    border: 1px solid var(--fx-border);
    overflow-x: auto;
  }

  .editable pre code {
    padding: 0;
    border: 0;
    background: none;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 0 16px 10px;
  }

  .hint {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    letter-spacing: 0.01em;
  }

  .hint[hidden] { display: none; }

  .counter {
    margin-left: auto;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    color: var(--fx-ink-muted);
    letter-spacing: 0.02em;
  }

  .counter[data-over] { color: var(--fx-danger); }

  .counter[hidden] { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .frame, .tool { transition: none; }
  }
`;

const TOOLS: ReadonlyArray<{
  cmd: string;
  icon: string;
  label: string;
  group: number;
  shortcut?: string;
}> = [
  { cmd: 'bold', icon: 'bold', label: 'Bold', group: 0, shortcut: 'B' },
  { cmd: 'italic', icon: 'italic', label: 'Italic', group: 0, shortcut: 'I' },
  { cmd: 'underline', icon: 'underline', label: 'Underline', group: 0, shortcut: 'U' },
  { cmd: 'code', icon: 'code', label: 'Inline code', group: 1 },
  { cmd: 'list', icon: 'list', label: 'Bulleted list', group: 1 },
  { cmd: 'quote', icon: 'quote', label: 'Quote', group: 1 },
  { cmd: 'link', icon: 'link', label: 'Link', group: 1 },
  { cmd: 'undo', icon: 'undo', label: 'Undo', group: 2 },
  { cmd: 'redo', icon: 'redo', label: 'Redo', group: 2 },
];

const toolMarkup = (): string => {
  let markup = '';
  let lastGroup = -1;
  for (const tool of TOOLS) {
    if (lastGroup !== -1 && tool.group !== lastGroup) {
      markup += '<span class="sep" aria-hidden="true"></span>';
    }
    lastGroup = tool.group;
    markup += `<button class="tool" type="button" data-cmd="${tool.cmd}" aria-label="${tool.label}" aria-pressed="false"><fx-icon name="${tool.icon}" size="sm"></fx-icon></button>`;
  }
  return markup;
};

const content = (): string => `
  <div class="editor">
    <span class="label" part="label"></span>
    <div class="frame" part="frame">
      <div class="toolbar" part="toolbar" role="toolbar" aria-label="Formatting">${toolMarkup()}</div>
      <div class="surface" part="surface">
        <div class="editable" part="editable" contenteditable="true" role="textbox"
             aria-multiline="true" spellcheck="true" data-placeholder="Write something..."></div>
      </div>
      <div class="footer" part="footer">
        <span class="hint" part="hint">Ctrl/Cmd + B · I · U · Z</span>
        <span class="counter" part="counter" hidden></span>
      </div>
    </div>
  </div>
`;

export class FxRichTextEditor extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['label', 'placeholder', 'value', 'min-height', 'maxlength', 'readonly', 'disabled'];
  }

  private frame!: HTMLDivElement;
  private toolbar!: HTMLDivElement;
  private editable!: HTMLDivElement;
  private surface!: HTMLDivElement;
  private labelEl!: HTMLSpanElement;
  private counterEl!: HTMLSpanElement;
  private tools: HTMLButtonElement[] = [];
  private changeBaseline = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content();
  }

  protected init(): void {
    this.frame = this.query<HTMLDivElement>('.frame');
    this.toolbar = this.query<HTMLDivElement>('.toolbar');
    this.editable = this.query<HTMLDivElement>('.editable');
    this.surface = this.query<HTMLDivElement>('.surface');
    this.labelEl = this.query<HTMLSpanElement>('.label');
    this.counterEl = this.query<HTMLSpanElement>('.counter');
    this.tools = Array.from(this.root.querySelectorAll<HTMLButtonElement>('.tool'));

    this.toolbar.addEventListener('mousedown', this.onToolbarMouseDown);
    this.toolbar.addEventListener('click', this.onToolbarClick as EventListener);
    this.editable.addEventListener('input', this.onInput);
    this.editable.addEventListener('keydown', this.onEditorKeyDown);
    this.editable.addEventListener('paste', this.onPaste as EventListener);
    this.editable.addEventListener('focus', this.onFocus);
    this.editable.addEventListener('blur', this.onBlur);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener('selectionchange', this.onSelectionChange);
  }

  disconnectedCallback(): void {
    document.removeEventListener('selectionchange', this.onSelectionChange);
    gsap.killTweensOf(this.tools);
  }

  private isDisabled(): boolean {
    return this.flag('disabled');
  }

  private isReadonly(): boolean {
    return this.flag('readonly');
  }

  private minHeight(): string {
    const raw = this.getAttribute('min-height');
    return raw && raw.trim().length > 0 ? raw : '160px';
  }

  private maxlength(): number {
    const raw = Number(this.getAttribute('maxlength'));
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0;
  }

  protected sync(): void {
    if (!this.frame) return;

    const disabled = this.isDisabled();
    const readonly = this.isReadonly();
    const label = this.getAttribute('label') ?? '';
    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    this.editable.setAttribute('data-placeholder', this.getAttribute('placeholder') ?? 'Write something...');
    this.editable.style.minHeight = this.minHeight();

    const editable = !disabled && !readonly;
    this.editable.setAttribute('contenteditable', editable ? 'true' : 'false');
    this.editable.setAttribute('aria-disabled', String(disabled));
    this.editable.setAttribute('aria-readonly', String(readonly));
    if (label) this.editable.setAttribute('aria-label', label);
    else this.editable.removeAttribute('aria-label');

    this.frame.toggleAttribute('data-disabled', disabled);
    for (const tool of this.tools) tool.disabled = !editable;

    this.syncContent();
    this.updateEmpty();
    this.updateCounter();
  }

  private syncContent(): void {
    const incoming = sanitizeHtml(this.getAttribute('value'));
    const current = sanitizeHtml(this.editable.innerHTML);
    if (incoming === current) return;
    this.editable.innerHTML = incoming;
  }

  private updateEmpty(): void {
    const text = (this.editable.textContent ?? '').trim();
    const hasNodes = this.editable.children.length > 0;
    this.surface.toggleAttribute('data-empty', text.length === 0 && !hasNodes);
  }

  private updateCounter(): void {
    const max = this.maxlength();
    if (max === 0) {
      this.counterEl.hidden = true;
      return;
    }
    const length = this.getText().length;
    this.counterEl.hidden = false;
    this.counterEl.textContent = `${length} / ${max}`;
    this.counterEl.toggleAttribute('data-over', length > max);
  }

  private dispatch(name: string, detail: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
  }

  private readHtml(): string {
    return sanitizeHtml(this.editable.innerHTML);
  }

  private onInput = (): void => {
    const html = this.readHtml();
    setAttr(this, 'value', html);
    this.updateEmpty();
    this.updateCounter();
    this.updateToolbarState();
    this.dispatch('fx-input', { html, text: this.getText() });
  };

  private onFocus = (): void => {
    this.frame.setAttribute('data-focused', '');
    this.changeBaseline = this.readHtml();
    this.updateToolbarState();
  };

  private onBlur = (): void => {
    this.frame.removeAttribute('data-focused');
    this.clearToolbarState();
    const html = this.readHtml();
    if (html !== this.changeBaseline) {
      this.changeBaseline = html;
      this.dispatch('fx-change', { html, text: this.getText() });
    }
  };

  private onToolbarMouseDown = (event: MouseEvent): void => {
    // Keep the selection inside the editable while a tool is pressed.
    event.preventDefault();
  };

  private onToolbarClick = (event: MouseEvent): void => {
    if (this.isDisabled() || this.isReadonly()) return;
    const target = event.target as HTMLElement | null;
    const button = target?.closest<HTMLButtonElement>('.tool');
    if (!button) return;
    const cmd = button.dataset.cmd;
    if (!cmd) return;
    this.editable.focus();
    this.applyCommand(cmd);
    playTick();
    this.animatePress(button);
  };

  private animatePress(button: HTMLButtonElement): void {
    if (prefersReducedMotion()) return;
    const vars = rtePressVars();
    gsap.fromTo(
      button,
      { scale: 1 },
      { scale: 0.9, duration: 0.08, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' },
    );
    gsap.to(button, { scale: 1, duration: vars.duration, ease: vars.ease, delay: 0.09 });
  }

  private applyCommand(cmd: string): void {
    switch (cmd) {
      case 'bold':
      case 'italic':
      case 'underline':
        document.execCommand(cmd, false);
        break;
      case 'list':
        document.execCommand('insertUnorderedList', false);
        break;
      case 'undo':
      case 'redo':
        document.execCommand(cmd, false);
        break;
      case 'quote':
        this.toggleBlockquote();
        break;
      case 'code':
        this.toggleInlineCode();
        break;
      case 'link':
        this.toggleLink();
        break;
      default:
        break;
    }

    this.handleAfterCommand();
  }

  private handleAfterCommand(): void {
    const html = this.readHtml();
    setAttr(this, 'value', html);
    this.updateEmpty();
    this.updateCounter();
    this.updateToolbarState();
    this.dispatch('fx-input', { html, text: this.getText() });
  }

  private selectionElement(): HTMLElement | null {
    const selection = document.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    const node = selection.anchorNode;
    if (!node) return null;
    const element =
      node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    if (!element || element === this.editable) return this.editable;
    if (!this.editable.contains(element)) return null;
    return element;
  }

  private toggleBlockquote(): void {
    const element = this.selectionElement();
    const inside = element?.closest('blockquote');
    document.execCommand('formatBlock', false, inside ? 'p' : 'blockquote');
  }

  private toggleInlineCode(): void {
    const element = this.selectionElement();
    const code = element?.closest('code');
    if (code && this.editable.contains(code)) {
      const parent = code.parentNode;
      if (!parent) return;
      while (code.firstChild) parent.insertBefore(code.firstChild, code);
      parent.removeChild(code);
      return;
    }
    const selection = document.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (range.collapsed) return;
    const codeEl = document.createElement('code');
    codeEl.textContent = range.toString();
    range.deleteContents();
    range.insertNode(codeEl);
    range.setStartAfter(codeEl);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  private toggleLink(): void {
    const element = this.selectionElement();
    const anchor = element?.closest('a');
    if (anchor && this.editable.contains(anchor)) {
      document.execCommand('unlink', false);
      return;
    }
    const selection = document.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.getRangeAt(0).collapsed) return;
    const text = selection.toString().trim();
    const href = /^(https?:|mailto:|tel:)/i.test(text) ? text : 'https://example.com';
    document.execCommand('createLink', false, href);
  }

  private onEditorKeyDown = (event: KeyboardEvent): void => {
    if (this.isDisabled() || this.isReadonly()) return;
    const meta = event.metaKey || event.ctrlKey;
    if (!meta) return;

    const key = event.key.toLowerCase();
    if (key === 'b' || key === 'i' || key === 'u') {
      event.preventDefault();
      this.applyCommand(key === 'b' ? 'bold' : key === 'i' ? 'italic' : 'underline');
      playTick();
      return;
    }
    if (key === 'z') {
      event.preventDefault();
      document.execCommand(event.shiftKey ? 'redo' : 'undo', false);
      this.handleAfterCommand();
    }
  };

  private onPaste = (event: ClipboardEvent): void => {
    if (this.isDisabled() || this.isReadonly()) return;
    const data = event.clipboardData;
    if (!data) return;
    event.preventDefault();

    const html = data.getData('text/html');
    const text = data.getData('text/plain');
    const source = html && html.trim().length > 0 ? html : escapeHtml(text).replace(/\n/g, '<br>');
    const clean = sanitizeHtml(source) || escapeHtml(text);

    // `execCommand('insertHTML')` only works when the editable owns a selection.
    // A programmatic paste (or one fired while focus is elsewhere) can arrive
    // with no caret, so seed a collapsed range at the end of the content first.
    this.ensureSelection();

    const inserted = document.execCommand('insertHTML', false, clean);
    if (!inserted) {
      const selection = document.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        const template = document.createElement('template');
        template.innerHTML = clean;
        const fragment = template.content;
        const last = fragment.lastChild;
        range.insertNode(fragment);
        if (last) range.setStartAfter(last);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        this.editable.insertAdjacentHTML('beforeend', clean);
      }
    }
    this.handleAfterCommand();
  };

  /** Guarantee a collapsed caret inside the editable before paste/command. */
  private ensureSelection(): void {
    const selection = document.getSelection();
    const hasCaret =
      selection &&
      selection.rangeCount > 0 &&
      this.editable.contains(selection.getRangeAt(0).commonAncestorContainer);
    if (hasCaret) return;

    this.editable.focus({ preventScroll: true });
    const range = document.createRange();
    range.selectNodeContents(this.editable);
    range.collapse(false);
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  private onSelectionChange = (): void => {
    this.updateToolbarState();
  };

  private updateToolbarState(): void {
    if (!this.editable) return;
    const element = this.selectionElement();
    if (!element) {
      this.clearToolbarState();
      return;
    }

    const state: Record<string, boolean> = {
      bold: false,
      italic: false,
      underline: false,
      code: Boolean(element.closest('code')) && this.editable.contains(element),
      quote: Boolean(element.closest('blockquote')) && this.editable.contains(element),
      link: Boolean(element.closest('a')) && this.editable.contains(element),
    };

    try {
      state.list = document.queryCommandState('insertUnorderedList');
      state.bold = document.queryCommandState('bold');
      state.italic = document.queryCommandState('italic');
      state.underline = document.queryCommandState('underline');
    } catch {
      // queryCommandState can throw if the document has no focused editable.
    }

    for (const tool of this.tools) {
      const cmd = tool.dataset.cmd ?? '';
      const active = state[cmd] === true;
      tool.toggleAttribute('data-active', active);
      tool.setAttribute('aria-pressed', String(active));
    }
  }

  private clearToolbarState(): void {
    for (const tool of this.tools) {
      tool.removeAttribute('data-active');
      tool.setAttribute('aria-pressed', 'false');
    }
  }

  public getHtml(): string {
    return this.readHtml();
  }

  public getText(): string {
    return (this.editable.innerText ?? this.editable.textContent ?? '')
      .replace(/\u00a0/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  public getMarkdown(): string {
    return toMarkdown(this.editable);
  }

  public focus(): void {
    this.editable.focus();
  }
}

if (!customElements.get('fx-rich-text-editor')) {
  customElements.define('fx-rich-text-editor', FxRichTextEditor);
}
