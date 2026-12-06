import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-5c';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

interface KanbanArgs {
  draggable: boolean;
  showAdd: boolean;
}

const daysFromNow = (days: number): string =>
  new Date(Date.now() + days * 86_400_000).toISOString();

const columns = [
  {
    id: 'backlog',
    title: 'Backlog',
    color: '#6b7075',
    cards: [
      {
        id: 'k-1',
        title: 'Audit focus rings across Tier 3',
        description: 'Check every interactive element against the ring token.',
        tag: 'A11y',
        priority: 'medium',
        assignees: [{ name: 'Mara Vasquez' }],
        dueDate: daysFromNow(6),
      },
      {
        id: 'k-2',
        title: 'Draft the motion sidecar migration',
        description: 'Fold batch-specific presets back into the canonical tokens.',
        tag: 'Refactor',
        priority: 'low',
        assignees: [{ name: 'Devon Park' }],
      },
      {
        id: 'k-3',
        title: 'Offline SVG plates for the gallery',
        tag: 'Assets',
        priority: 'low',
        assignees: [{ name: 'Lena Fischer' }, { name: 'Sam Okoro' }],
      },
    ],
  },
  {
    id: 'progress',
    title: 'In Progress',
    color: '#5e6ad2',
    limit: 3,
    cards: [
      {
        id: 'k-4',
        title: 'Keyboard drag-and-drop for the board',
        description: 'Space to grab, arrows to move, Space to commit, Escape to cancel.',
        tag: 'Interaction',
        priority: 'high',
        assignees: [{ name: 'Priya Nair' }, { name: 'Mara Vasquez' }],
        dueDate: daysFromNow(2),
      },
      {
        id: 'k-5',
        title: 'Lightbox arrow-key navigation',
        description: 'Wire ← / → to step through plates without losing focus.',
        tag: 'Interaction',
        priority: 'medium',
        assignees: [{ name: 'Devon Park' }],
        dueDate: daysFromNow(3),
      },
      {
        id: 'k-6',
        title: 'Reading progress interpolation',
        description: 'Clamp 0–100 and settle on outQuart.',
        tag: 'Motion',
        priority: 'medium',
        assignees: [{ name: 'Sam Okoro' }],
      },
      {
        id: 'k-7',
        title: 'WIP limit warning badges',
        description: 'Surface over-limit columns without blocking the drop.',
        tag: 'Board',
        priority: 'high',
        assignees: [{ name: 'Lena Fischer' }],
        dueDate: daysFromNow(1),
      },
    ],
  },
  {
    id: 'review',
    title: 'Review',
    color: '#f5a623',
    cards: [
      {
        id: 'k-8',
        title: 'Chip filter radio semantics',
        description: 'Keep an active chip selected instead of toggling it off.',
        tag: 'Review',
        priority: 'low',
        assignees: [{ name: 'Mara Vasquez' }],
      },
      {
        id: 'k-9',
        title: 'TOC indicator glide',
        description: 'Verify the accent bar tracks the active heading on resize.',
        tag: 'Motion',
        priority: 'medium',
        assignees: [{ name: 'Devon Park' }, { name: 'Priya Nair' }],
        dueDate: daysFromNow(4),
      },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    color: '#30a46c',
    cards: [
      {
        id: 'k-10',
        title: 'Editorial index pagination',
        description: 'Filtering resets to page one and rebuilds the page list.',
        tag: 'Shipped',
        priority: 'low',
        assignees: [{ name: 'Sam Okoro' }],
      },
      {
        id: 'k-11',
        title: 'Reduced-motion polaroid angles',
        description: 'Prints rest flat with zero travel when motion is reduced.',
        tag: 'Shipped',
        priority: 'low',
        assignees: [{ name: 'Lena Fischer' }],
      },
    ],
  },
];

const create = (args: KanbanArgs): HTMLElement => {
  const board = document.createElement('fx-kanban-board');
  board.setAttribute('columns', JSON.stringify(columns));
  board.setAttribute('draggable-cards', String(args.draggable));
  board.setAttribute('show-add', String(args.showAdd));
  board.style.width = '100%';
  return board;
};

const eventLog = (host: EventTarget): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'last event: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  host.addEventListener('fx-card-move', (event) => {
    const detail = (event as CustomEvent<{
      cardId: string;
      fromColumnId: string;
      toColumnId: string;
      toIndex: number;
    }>).detail;
    output.textContent =
      `fx-card-move: { cardId: "${detail.cardId}", ` +
      `from: "${detail.fromColumnId}", to: "${detail.toColumnId}", toIndex: ${detail.toIndex} }`;
  });
  host.addEventListener('fx-card-click', (event) => {
    const detail = (event as CustomEvent<{ card: { id: string } }>).detail;
    output.textContent = `fx-card-click: { card: "${detail.card.id}" }`;
  });
  host.addEventListener('fx-add-card', (event) => {
    const detail = (event as CustomEvent<{ columnId: string }>).detail;
    output.textContent = `fx-add-card: { columnId: "${detail.columnId}" }`;
  });
  return output;
};

const base: KanbanArgs = { draggable: true, showAdd: true };

const meta = {
  title: 'Sections/Kanban Board',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch', gap: '16px' });
    wrapper.style.maxWidth = '1200px';
    const board = create(args);
    wrapper.append(
      caption('Space to grab · ← → between columns · ↑ ↓ reorder · Space to drop · Esc cancels'),
      board,
      eventLog(board),
    );
    return wrapper;
  },
  argTypes: {
    draggable: { control: 'boolean' },
    showAdd: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<KanbanArgs>;

export default meta;
type Story = StoryObj<KanbanArgs>;

export const Default: Story = {};

export const ReadOnly: Story = {
  args: { draggable: false },
};

export const NoAdd: Story = {
  args: { showAdd: false },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.width = '100%';
      column.append(create(base));
      return column;
    }),
};
