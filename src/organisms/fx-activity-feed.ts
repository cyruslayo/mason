import { gsap } from 'gsap';

import { FxElement } from '../atoms/base';
import { setAttr } from '../atoms/form-utils';
import { activityEntryVars } from '../tokens/motion';
import '../atoms/fx-avatar';
import '../atoms/fx-time';
import '../atoms/fx-badge';
import '../atoms/fx-icon';

type Density = 'default' | 'compact';
type BadgeVariant = 'default' | 'accent' | 'success' | 'warning' | 'danger';

interface Attachment {
  name: string;
  size?: string;
}

interface FeedItem {
  id: string;
  actor: string;
  avatar?: string;
  action: string;
  target?: string;
  detail?: string;
  timestamp: string;
  badge?: string;
  badgeVariant?: BadgeVariant;
  icon?: string;
  attachments: Attachment[];
}

const DENSITIES: readonly Density[] = ['default', 'compact'];
const BADGE_VARIANTS: readonly BadgeVariant[] = [
  'default',
  'accent',
  'success',
  'warning',
  'danger',
];

const parseItems = (raw: string | null): FeedItem[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry, index): FeedItem[] => {
      if (entry === null || typeof entry !== 'object') return [];
      const candidate = entry as Partial<FeedItem>;
      if (typeof candidate.actor !== 'string' && typeof candidate.action !== 'string') return [];

      const attachments = Array.isArray(candidate.attachments)
        ? candidate.attachments.flatMap((raw): Attachment[] => {
            if (raw === null || typeof raw !== 'object') return [];
            const file = raw as Partial<Attachment>;
            if (typeof file.name !== 'string') return [];
            return [{ name: file.name, size: typeof file.size === 'string' ? file.size : undefined }];
          })
        : [];

      return [
        {
          id: typeof candidate.id === 'string' && candidate.id ? candidate.id : `item-${index}`,
          actor: typeof candidate.actor === 'string' ? candidate.actor : 'Unknown',
          avatar: typeof candidate.avatar === 'string' ? candidate.avatar : undefined,
          action: typeof candidate.action === 'string' ? candidate.action : '',
          target: typeof candidate.target === 'string' ? candidate.target : undefined,
          detail: typeof candidate.detail === 'string' ? candidate.detail : undefined,
          timestamp: typeof candidate.timestamp === 'string' ? candidate.timestamp : '',
          badge: typeof candidate.badge === 'string' ? candidate.badge : undefined,
          badgeVariant: BADGE_VARIANTS.includes(candidate.badgeVariant as BadgeVariant)
            ? (candidate.badgeVariant as BadgeVariant)
            : undefined,
          icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
          attachments,
        },
      ];
    });
  } catch {
    return [];
  }
};

const styles = `
  :host {
    --_rail: var(--fx-border);
    --_node: 32px;
    --_dot: 26px;
    --_gap: 12px;
    --_pad: 12px;

    display: block;
    width: 100%;
    min-width: 0;
  }

  :host([hidden]) { display: none; }

  :host([density="compact"]) {
    --_gap: 8px;
    --_pad: 8px;
  }

  .feed {
    position: relative;
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .item {
    position: relative;
    display: flex;
    gap: var(--_gap);
    padding-bottom: var(--_pad);
    min-width: 0;
    will-change: transform, opacity;
  }

  .item:last-child { padding-bottom: 0; }

  /* Vertical rail behind the node column. */
  .item[data-connector]::before {
    content: "";
    position: absolute;
    left: calc(var(--_node) / 2);
    top: var(--_node);
    bottom: calc(var(--_pad) * -1);
    width: 1px;
    transform: translateX(-0.5px);
    background: var(--_rail);
  }

  .item[data-connector]:last-child::before { display: none; }

  .node {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--_node);
    height: var(--_node);
    flex: none;
  }

  .node fx-avatar { pointer-events: none; }

  .node-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--_dot);
    height: var(--_dot);
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border-strong);
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink-muted);
  }

  .node-icon[hidden] { display: none !important; }

  .node-icon fx-icon { color: inherit; }

  .content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    flex: 1;
    padding-top: 3px;
  }

  .head {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 5px 6px;
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.4;
    color: var(--fx-ink-muted);
  }

  .actor {
    font-weight: var(--fx-weight-semibold, 600);
    color: var(--fx-ink);
  }

  .target {
    font-weight: var(--fx-weight-medium, 500);
    color: var(--fx-ink);
    border-radius: var(--fx-radius-sm, 6px);
    padding: 0 2px;
    margin: 0 -2px;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
  }

  .target:hover {
    background: var(--fx-highlight);
    color: var(--fx-accent-text, var(--fx-accent));
  }

  .target:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .time {
    font-size: var(--fx-text-xs, 0.6875rem);
    color: var(--fx-ink-muted);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  .detail {
    font-size: var(--fx-text-sm, 0.8125rem);
    line-height: 1.5;
    color: var(--fx-ink-muted);
    overflow-wrap: anywhere;
  }

  .detail:empty { display: none; }

  .attachments {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 2px;
  }

  .attachments[hidden] { display: none !important; }

  .attachment {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    padding: 4px 9px 4px 7px;
    border-radius: var(--fx-radius-pill, 999px);
    border: 1px solid var(--fx-border);
    background: var(--fx-surface-elevated, #121316);
    color: var(--fx-ink);
    font-size: var(--fx-text-xs, 0.6875rem);
    line-height: 1.3;
    cursor: pointer;
    transition: background-color 140ms ease, border-color 140ms ease;
  }

  .attachment:hover {
    background: var(--fx-surface-hover);
    border-color: var(--fx-border-strong);
  }

  .attachment:focus-visible {
    outline: none;
    box-shadow: var(--fx-ring);
  }

  .attachment fx-icon { color: var(--fx-ink-muted); flex: none; }

  .attachment-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 220px;
  }

  .attachment-size {
    color: var(--fx-ink-muted);
    font-variant-numeric: var(--fx-numeric, tabular-nums);
  }

  .attachment-size:empty { display: none; }

  .custom[hidden] { display: none !important; }

  @media (prefers-reduced-motion: reduce) {
    .target,
    .attachment { transition: none; }
  }
`;

const content = `
  <ol class="feed" part="feed" role="list"></ol>
  <div class="custom" part="custom" hidden><slot></slot></div>
`;

export class FxActivityFeed extends FxElement {
  static override readonly delegatesFocus: boolean = false;

  static get observedAttributes(): string[] {
    return ['items', 'density', 'show-connectors'];
  }

  private feed!: HTMLOListElement;
  private customEl!: HTMLDivElement;
  private slotEl!: HTMLSlotElement;
  private renderedIds = '';

  protected styles(): string {
    return styles;
  }

  protected content(): string {
    return content;
  }

  protected init(): void {
    this.feed = this.query<HTMLOListElement>('.feed');
    this.customEl = this.query<HTMLDivElement>('.custom');
    this.slotEl = this.query<HTMLSlotElement>('slot');

    this.feed.addEventListener('click', this.onClick);
    this.slotEl.addEventListener('slotchange', this.onSlotChange);
  }

  private safeDensity(): Density {
    const raw = this.getAttribute('density');
    return DENSITIES.includes(raw as Density) ? (raw as Density) : 'default';
  }

  protected sync(): void {
    if (!this.feed) return;

    const density = this.safeDensity();
    if (this.getAttribute('density') !== density) setAttr(this, 'density', density);

    const items = parseItems(this.getAttribute('items'));
    const signature = JSON.stringify(items);
    if (signature !== this.renderedIds) {
      this.renderedIds = signature;
      this.render(items);
    }

    const connectorsOn = this.getAttribute('show-connectors') !== 'false';
    for (const item of this.feed.querySelectorAll<HTMLLIElement>('.item')) {
      if (connectorsOn) item.setAttribute('data-connector', '');
      else item.removeAttribute('data-connector');
    }
  }

  private render(items: FeedItem[]): void {
    this.feed.replaceChildren();

    if (items.length === 0) {
      this.refreshSlot();
      return;
    }

    const fragment = document.createDocumentFragment();

    items.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'item';
      li.setAttribute('role', 'listitem');
      li.setAttribute('part', 'item');
      li.dataset.id = item.id;

      const node = document.createElement('div');
      node.className = 'node';
      node.setAttribute('part', 'node');

      const avatar = document.createElement('fx-avatar');
      avatar.setAttribute('size', 'sm');
      avatar.setAttribute('name', item.actor);
      if (item.avatar) avatar.setAttribute('src', item.avatar);

      const nodeIcon = document.createElement('span');
      nodeIcon.className = 'node-icon';
      nodeIcon.hidden = true;
      const glyph = document.createElement('fx-icon');
      glyph.setAttribute('size', 'sm');
      nodeIcon.append(glyph);

      if (item.icon) {
        glyph.setAttribute('name', item.icon);
        nodeIcon.hidden = false;
        avatar.hidden = true;
      }

      node.append(avatar, nodeIcon);

      const content = document.createElement('div');
      content.className = 'content';
      content.setAttribute('part', 'content');

      const head = document.createElement('div');
      head.className = 'head';
      const actor = document.createElement('span');
      actor.className = 'actor';
      actor.textContent = item.actor;
      head.append(actor);

      const action = document.createElement('span');
      action.className = 'action';
      action.textContent = item.action;
      head.append(action);

      if (item.target) {
        const target = document.createElement('button');
        target.type = 'button';
        target.className = 'target';
        target.dataset.target = '';
        target.dataset.id = item.id;
        target.textContent = item.target;
        head.append(target);
      }

      const meta = document.createElement('div');
      meta.className = 'meta';

      if (item.badge) {
        const badge = document.createElement('fx-badge');
        badge.setAttribute('size', 'sm');
        badge.setAttribute('variant', item.badgeVariant ?? 'default');
        badge.textContent = item.badge;
        meta.append(badge);
      }

      if (item.timestamp) {
        const time = document.createElement('fx-time');
        time.className = 'time';
        time.setAttribute('datetime', item.timestamp);
        time.setAttribute('format', 'relative');
        meta.append(time);
      }

      if (meta.childElementCount > 0) head.append(meta);

      content.append(head);

      if (item.detail) {
        const detail = document.createElement('div');
        detail.className = 'detail';
        detail.textContent = item.detail;
        content.append(detail);
      }

      if (item.attachments.length > 0) {
        const list = document.createElement('div');
        list.className = 'attachments';
        for (const file of item.attachments) {
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'attachment';
          pill.dataset.attachment = file.name;
          pill.dataset.id = item.id;

          const icon = document.createElement('fx-icon');
          icon.setAttribute('name', 'file');
          icon.setAttribute('size', 'xs');

          const name = document.createElement('span');
          name.className = 'attachment-name';
          name.textContent = file.name;

          const size = document.createElement('span');
          size.className = 'attachment-size';
          size.textContent = file.size ?? '';

          pill.append(icon, name, size);
          list.append(pill);
        }
        content.append(list);
      }

      li.append(node, content);
      fragment.append(li);
    });

    this.feed.append(fragment);
    this.refreshSlot();
    this.animateIn();
  }

  private animateIn(): void {
    const rows = Array.from(this.feed.querySelectorAll<HTMLLIElement>('.item'));
    if (rows.length === 0) return;

    const vars = activityEntryVars();
    if (vars.travel === 0) {
      gsap.set(rows, { opacity: 1, y: 0 });
      return;
    }

    gsap.fromTo(
      rows,
      { opacity: 0, y: vars.travel },
      {
        opacity: 1,
        y: 0,
        duration: vars.duration,
        ease: vars.ease,
        stagger: vars.stagger,
        overwrite: 'auto',
      },
    );
  }

  private refreshSlot(): void {
    const hasItems = this.feed.childElementCount > 0;
    const hasCustom = this.slotEl
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);
    // The default slot is the override shown only when no JSON items exist.
    this.customEl.hidden = !(hasCustom && !hasItems);
  }

  private emit(kind: 'target' | 'attachment', id: string, extra?: Attachment): void {
    this.dispatchEvent(
      new CustomEvent('fx-item-click', {
        detail: { id, kind, ...(extra ? { attachment: extra } : {}) },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onClick = (event: MouseEvent): void => {
    const path = event.composedPath().filter((node): node is Node => node instanceof Node);
    const targetBtn = path.find(
      (node): node is HTMLButtonElement =>
        node instanceof HTMLButtonElement && node.classList.contains('target'),
    );
    if (targetBtn) {
      this.emit('target', targetBtn.dataset.id ?? '');
      return;
    }
    const attachmentBtn = path.find(
      (node): node is HTMLButtonElement =>
        node instanceof HTMLButtonElement && node.classList.contains('attachment'),
    );
    if (attachmentBtn) {
      const name = attachmentBtn.dataset.attachment ?? '';
      this.emit('attachment', attachmentBtn.dataset.id ?? '', { name });
    }
  };

  private onSlotChange = (): void => {
    this.refreshSlot();
  };

  disconnectedCallback(): void {
    gsap.killTweensOf(this.feed.querySelectorAll('.item'));
  }
}

if (!customElements.get('fx-activity-feed')) {
  customElements.define('fx-activity-feed', FxActivityFeed);
}
