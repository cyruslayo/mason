import { gsap } from 'gsap';

import './fx-icon';
import { playError, playSuccess } from '../tokens/audio';
import { duration, prefersReducedMotion, springVars } from '../tokens/motion';
import { FxElement } from './base';
import { fieldStyles, formatBytes, nextUid, setAttr, shakeElement } from './form-utils';

const UPLOAD_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>';

const styles = `
  ${fieldStyles}

  :host {
    display: block;
    width: 100%;
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  .drop {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 132px;
    padding: 22px;
    border-radius: var(--fx-radius-md, 10px);
    border: 1.5px dashed var(--fx-border-strong);
    background: var(--fx-surface-elevated);
    text-align: center;
    cursor: pointer;
    will-change: transform;
    transition:
      border-color 160ms ease,
      background-color 160ms ease,
      box-shadow 160ms ease;
    -webkit-tap-highlight-color: transparent;
  }

  .drop:hover:not([data-disabled]) {
    border-color: var(--fx-ink-muted);
  }

  .drop[data-dragging] {
    border-color: var(--fx-accent);
    background: color-mix(in srgb, var(--fx-accent) 7%, var(--fx-surface-elevated));
    box-shadow: var(--fx-ring);
  }

  .drop:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .drop[data-error] {
    border-color: var(--fx-danger);
  }

  .drop[data-disabled] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .upload {
    color: var(--fx-ink-muted);
  }

  .drop[data-dragging] .upload {
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .prompt {
    margin: 0;
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-ink);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
  }

  .browse {
    color: var(--fx-accent-text, var(--fx-accent));
    font-weight: var(--fx-weight-medium, 500);
  }

  .hint {
    margin: 0;
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    letter-spacing: 0.01em;
  }

  .hint:empty {
    display: none;
  }

  .picker {
    display: none;
  }

  .files {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .files:empty {
    display: none;
  }

  .file {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 8px 7px 11px;
    border-radius: var(--fx-radius-sm, 6px);
    background: var(--fx-surface-hover);
    border: 1px solid var(--fx-border);
  }

  .file-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--fx-text-sm, 0.8125rem);
    color: var(--fx-ink);
  }

  .file-size {
    flex: none;
    font-family: var(--fx-font-mono);
    font-size: var(--fx-text-xs, 0.6875rem);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
    color: var(--fx-ink-muted);
    letter-spacing: 0.02em;
  }

  .remove {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: var(--fx-radius-sm, 6px);
    color: var(--fx-ink-muted);
    transition: background-color 140ms ease, color 140ms ease;
  }

  .remove:hover:not(:disabled) {
    background: var(--fx-highlight);
    color: var(--fx-danger);
  }

  .remove:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }
`;

const content = `
  <div class="field" part="field">
    <label class="label" part="label"></label>
    <div class="drop" part="dropzone" role="button" tabindex="0">
      <fx-icon class="upload" size="lg"></fx-icon>
      <p class="prompt"><span class="browse">Browse</span> or drop files here</p>
      <p class="hint"></p>
      <input class="picker" part="picker" type="file" />
    </div>
    <span class="helper" part="helper" aria-live="polite"></span>
    <ul class="files" part="files"></ul>
  </div>
`;

export class FxFileInput extends FxElement {
  static get observedAttributes(): string[] {
    return ['label', 'accept', 'multiple', 'max-size', 'disabled', 'error'];
  }

  private labelEl!: HTMLLabelElement;
  private drop!: HTMLDivElement;
  private icon!: HTMLElement;
  private hintEl!: HTMLParagraphElement;
  private picker!: HTMLInputElement;
  private helperEl!: HTMLSpanElement;
  private listEl!: HTMLUListElement;
  private dropId = '';
  private selected: File[] = [];
  private shakeTween: gsap.core.Tween | null = null;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.labelEl = this.query<HTMLLabelElement>('.label');
    this.drop = this.query<HTMLDivElement>('.drop');
    this.icon = this.query<HTMLElement>('.upload');
    this.hintEl = this.query<HTMLParagraphElement>('.hint');
    this.picker = this.query<HTMLInputElement>('.picker');
    this.helperEl = this.query<HTMLSpanElement>('.helper');
    this.listEl = this.query<HTMLUListElement>('.files');

    this.dropId = nextUid('fx-file');
    this.drop.id = this.dropId;
    this.labelEl.htmlFor = this.dropId;
    this.icon.innerHTML = UPLOAD_ICON;

    this.drop.addEventListener('click', this.onClick);
    this.drop.addEventListener('keydown', this.onKeyDown);
    this.drop.addEventListener('dragenter', this.onDragOver);
    this.drop.addEventListener('dragover', this.onDragOver);
    this.drop.addEventListener('dragleave', this.onDragLeave);
    this.drop.addEventListener('drop', this.onDrop);
    this.picker.addEventListener('click', this.onPickerClick);
    this.picker.addEventListener('change', this.onPickerChange);
  }

  public get files(): File[] {
    return [...this.selected];
  }

  private maxSize(): number | null {
    const raw = Number(this.getAttribute('max-size'));
    return Number.isFinite(raw) && raw > 0 ? raw : null;
  }

  private accepts(file: File): boolean {
    const accept = (this.getAttribute('accept') ?? '').trim();
    if (!accept) return true;

    const name = file.name.toLowerCase();
    const type = (file.type || '').toLowerCase();

    return accept
      .split(',')
      .map((token) => token.trim().toLowerCase())
      .filter(Boolean)
      .some((token) => {
        if (token.startsWith('.')) return name.endsWith(token);
        if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
        return type === token;
      });
  }

  private validate(files: File[]): { accepted: File[]; error: string } {
    const max = this.maxSize();
    const accepted: File[] = [];
    let error = '';

    for (const file of files) {
      if (!this.accepts(file)) {
        error = error || `"${file.name}" isn't an accepted file type.`;
        continue;
      }
      if (max !== null && file.size > max) {
        error = error || `"${file.name}" is larger than ${formatBytes(max)}.`;
        continue;
      }
      accepted.push(file);
    }

    return { accepted, error };
  }

  private ingest(files: File[], playSuccessSound: boolean): void {
    if (this.flag('disabled') || files.length === 0) return;

    const { accepted, error } = this.validate(files);
    const next = this.flag('multiple') ? [...this.selected, ...accepted] : accepted.slice(0, 1);

    if (error) {
      setAttr(this, 'error', error);
      this.shakeTween = shakeElement(this.drop);
      playError();
    } else if (accepted.length > 0) {
      this.removeAttribute('error');
    }

    if (accepted.length > 0) {
      this.selected = next;
      this.renderFiles();
      this.emitChange();
      if (playSuccessSound) {
        playSuccess();
        this.pulse();
      }
    }
  }

  private emitChange(): void {
    this.dispatchEvent(
      new CustomEvent('fx-change', {
        detail: { files: this.files },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private renderFiles(): void {
    this.listEl.innerHTML = '';

    for (const file of this.selected) {
      const item = document.createElement('li');
      item.className = 'file';

      const name = document.createElement('span');
      name.className = 'file-name';
      name.textContent = file.name;
      name.title = file.name;

      const size = document.createElement('span');
      size.className = 'file-size';
      size.textContent = formatBytes(file.size);

      const remove = document.createElement('button');
      remove.className = 'remove';
      remove.type = 'button';
      remove.setAttribute('aria-label', `Remove ${file.name}`);
      remove.innerHTML = '<fx-icon name="close" size="xs"></fx-icon>';
      remove.addEventListener('click', (event) => {
        event.stopPropagation();
        this.removeFile(file);
      });

      item.append(name, size, remove);
      this.listEl.append(item);
    }
  }

  private removeFile(file: File): void {
    this.selected = this.selected.filter((existing) => existing !== file);
    this.removeAttribute('error');
    this.renderFiles();
    this.emitChange();
  }

  private pulse(): void {
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      this.drop,
      { scale: 1.02 },
      { scale: 1, duration: duration('normal'), ease: 'power2.out' },
    );
  }

  private animateDrag(active: boolean): void {
    this.drop.toggleAttribute('data-dragging', active);
    if (prefersReducedMotion()) {
      gsap.set(this.drop, { scale: 1 });
      return;
    }
    const spring = active ? springVars('snappy') : springVars('tactile');
    gsap.to(this.drop, {
      scale: active ? 1.015 : 1,
      duration: spring.duration,
      ease: spring.ease,
      overwrite: 'auto',
    });
  }

  private openPicker(): void {
    if (this.flag('disabled')) return;
    this.picker.click();
  }

  private onClick = (event: MouseEvent): void => {
    if (event.target === this.picker) return;
    this.openPicker();
  };

  /** The picker lives inside the dropzone; its click must not re-enter openPicker. */
  private onPickerClick = (event: MouseEvent): void => {
    event.stopPropagation();
  };

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.openPicker();
  };

  private onDragOver = (event: DragEvent): void => {
    if (this.flag('disabled')) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    this.animateDrag(true);
  };

  private onDragLeave = (event: DragEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && this.drop.contains(next)) return;
    this.animateDrag(false);
  };

  private onDrop = (event: DragEvent): void => {
    if (this.flag('disabled')) return;
    event.preventDefault();
    this.animateDrag(false);
    const files = event.dataTransfer ? Array.from(event.dataTransfer.files) : [];
    this.ingest(files, true);
  };

  private onPickerChange = (): void => {
    const files = Array.from(this.picker.files ?? []);
    this.ingest(files, false);
    this.picker.value = '';
  };

  protected sync(): void {
    if (!this.drop) return;

    const label = this.getAttribute('label') ?? '';
    const accept = this.getAttribute('accept') ?? '';
    const multiple = this.flag('multiple');
    const disabled = this.flag('disabled');
    const error = this.getAttribute('error') ?? '';
    const max = this.maxSize();

    this.labelEl.textContent = label;
    this.labelEl.hidden = label.length === 0;

    this.picker.accept = accept;
    this.picker.multiple = multiple;
    this.picker.disabled = disabled;

    const parts: string[] = [];
    if (accept) parts.push(accept.replace(/,/g, ', '));
    if (max !== null) parts.push(`up to ${formatBytes(max)}`);
    if (multiple) parts.push('multiple files');
    this.hintEl.textContent = parts.join(' · ');

    this.drop.tabIndex = disabled ? -1 : 0;
    this.drop.setAttribute('aria-disabled', String(disabled));
    this.drop.setAttribute('aria-invalid', String(error.length > 0));
    this.drop.setAttribute('aria-label', label || 'File upload');
    this.drop.toggleAttribute('data-disabled', disabled);
    this.drop.toggleAttribute('data-error', error.length > 0);

    this.helperEl.toggleAttribute('data-error', error.length > 0);
    this.helperEl.textContent = error;
  }

  disconnectedCallback(): void {
    this.shakeTween?.kill();
    gsap.killTweensOf(this.drop);
  }
}

if (!customElements.get('fx-file-input')) {
  customElements.define('fx-file-input', FxFileInput);
}
