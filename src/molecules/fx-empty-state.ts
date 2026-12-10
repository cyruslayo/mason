import { FxElement } from '../atoms/base';
import '../atoms/fx-surface';
import '../atoms/fx-icon';

const styles = `
  :host {
    display: block;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  .surface {
    width: 100%;
  }

  .frame {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 44px 28px;
    border: 1px dashed var(--fx-border-strong);
    border-radius: var(--fx-radius-md, 10px);
    text-align: center;
  }

  :host([compact]) .frame {
    gap: 8px;
    padding: 24px 18px;
  }

  .visual {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--fx-ink-muted);
    opacity: 0.8;
  }

  .visual[hidden] {
    display: none;
  }

  :host([compact]) .visual {
    opacity: 0.7;
  }

  .title {
    margin: 0;
    font-size: var(--fx-text-md, 0.9375rem);
    font-weight: var(--fx-weight-semibold, 600);
    letter-spacing: var(--fx-tracking-tight, -0.011em);
    line-height: 1.4;
    color: var(--fx-ink);
  }

  :host([compact]) .title {
    font-size: var(--fx-text-sm, 0.8125rem);
  }

  .title:empty { display: none; }

  .description {
    margin: 0;
    max-width: 42ch;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.55;
    color: var(--fx-ink-muted);
  }

  :host([compact]) .description {
    font-size: var(--fx-text-xs, 0.6875rem);
  }

  .description:empty { display: none; }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 4px;
  }

  .actions[data-empty] { display: none; }
`;

const content = `
  <fx-surface class="surface" elevation="0" padding="none" radius="md" bordered="false">
    <div class="frame" part="frame">
      <div class="visual" part="visual" hidden>
        <slot name="visual"></slot>
      </div>
      <p class="title" part="title"></p>
      <p class="description" part="description"></p>
      <div class="actions" part="actions" data-empty><slot name="actions"></slot></div>
    </div>
  </fx-surface>
`;

/**
 * Empty / zero-state panel with heading, description and an optional action row.
 *
 * `icon="none"` or `icon=""` (and omitting `icon`) renders no built-in glyph and
 * leaves no empty gap. `icon-library` forwards to the internal `<fx-icon>` so
 * registered libraries resolve cleanly; `slot="visual"` replaces the built-in
 * glyph entirely.
 */
export class FxEmptyState extends FxElement {
  static get observedAttributes(): string[] {
    return ['icon', 'icon-library', 'heading', 'title', 'description', 'compact'];
  }

  public get heading(): string {
    return this.getAttribute('heading') ?? '';
  }

  public set heading(next: string) {
    if (next) this.setAttribute('heading', next);
    else this.removeAttribute('heading');
  }

  /** Icon library forwarded to the internal `<fx-icon library="...">`. */
  public get iconLibrary(): string {
    return this.getAttribute('icon-library') ?? '';
  }

  public set iconLibrary(next: string) {
    if (next) this.setAttribute('icon-library', next);
    else this.removeAttribute('icon-library');
  }

  private visualEl!: HTMLDivElement;
  private visualSlot!: HTMLSlotElement;
  private glyph: HTMLElement | null = null;
  private titleEl!: HTMLParagraphElement;
  private descriptionEl!: HTMLParagraphElement;
  private actionsEl!: HTMLDivElement;
  private actionsSlot!: HTMLSlotElement;

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.visualEl = this.query<HTMLDivElement>('.visual');
    this.visualSlot = this.query<HTMLSlotElement>('slot[name="visual"]');
    this.titleEl = this.query<HTMLParagraphElement>('.title');
    this.descriptionEl = this.query<HTMLParagraphElement>('.description');
    this.actionsEl = this.query<HTMLDivElement>('.actions');
    this.actionsSlot = this.query<HTMLSlotElement>('slot[name="actions"]');

    this.actionsSlot.addEventListener('slotchange', this.refreshActions);
    this.visualSlot.addEventListener('slotchange', this.onVisualSlotChange);
  }

  protected sync(): void {
    if (!this.titleEl) return;

    const rawIcon = this.getAttribute('icon');
    const suppressIcon = rawIcon === null || rawIcon.trim() === '' || rawIcon === 'none';

    if (suppressIcon) {
      this.glyph?.remove();
      this.glyph = null;
    } else {
      if (!this.glyph) {
        this.glyph = document.createElement('fx-icon');
        this.glyph.className = 'glyph';
        this.glyph.setAttribute('part', 'glyph');
        this.visualEl.prepend(this.glyph);
      }
      this.glyph.setAttribute('name', rawIcon);
      this.glyph.setAttribute('size', this.flag('compact') ? 'lg' : 'xl');
      const library = this.getAttribute('icon-library');
      if (library) this.glyph.setAttribute('library', library);
      else this.glyph.removeAttribute('library');
    }

    this.titleEl.textContent =
      this.getAttribute('heading') || this.getAttribute('title') || '';
    this.descriptionEl.textContent = this.getAttribute('description') ?? '';

    this.refreshActions();
    this.refreshVisual();
  }

  private onVisualSlotChange = (): void => {
    this.refreshVisual();
  };

  private hasSlottedVisual(): boolean {
    return this.visualSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
  }

  private refreshVisual(): void {
    const hasSlotted = this.hasSlottedVisual();
    if (this.glyph) this.glyph.toggleAttribute('hidden', hasSlotted);
    this.visualEl.hidden = !this.glyph && !hasSlotted;
  }

  private refreshActions = (): void => {
    const hasActions = this.actionsSlot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    this.actionsEl.toggleAttribute('data-empty', !hasActions);
  };
}

if (!customElements.get('fx-empty-state')) {
  customElements.define('fx-empty-state', FxEmptyState);
}
