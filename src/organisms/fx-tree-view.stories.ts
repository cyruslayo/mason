import type { Meta, StoryObj } from '@storybook/html-vite';

import { registerBatch8B } from './batch-8b';
import type { FxTreeView, TreeNode } from './fx-tree-view';
import '../tokens/tokens.css';
import { caption, stage, themeMatrix } from '../atoms/story-utils';

registerBatch8B();

const FILE_TREE: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    icon: 'folder',
    badge: '4',
    children: [
      {
        id: 'atoms',
        label: 'atoms',
        icon: 'folder',
        children: [
          { id: 'base.ts', label: 'base.ts', icon: 'code' },
          { id: 'fx-button.ts', label: 'fx-button.ts', icon: 'code' },
          { id: 'fx-badge.ts', label: 'fx-badge.ts', icon: 'code' },
        ],
      },
      {
        id: 'molecules',
        label: 'molecules',
        icon: 'folder',
        children: [
          { id: 'fx-bulk-bar.ts', label: 'fx-bulk-bar.ts', icon: 'code' },
          { id: 'fx-description-list.ts', label: 'fx-description-list.ts', icon: 'code' },
        ],
      },
      {
        id: 'organisms',
        label: 'organisms',
        icon: 'folder',
        children: [
          { id: 'fx-tree-view.ts', label: 'fx-tree-view.ts', icon: 'code', badge: 'New' },
          { id: 'fx-data-table.ts', label: 'fx-data-table.ts', icon: 'code' },
        ],
      },
      { id: 'index.ts', label: 'index.ts', icon: 'file' },
    ],
  },
  {
    id: 'package.json',
    label: 'package.json',
    icon: 'file',
  },
  {
    id: 'README.md',
    label: 'README.md',
    icon: 'file',
  },
];

const LAZY_TREE: TreeNode[] = [
  { id: 'cluster-us', label: 'us-west-2 (Production)', icon: 'folder', hasChildren: true },
  { id: 'cluster-eu', label: 'eu-central-1 (Staging)', icon: 'folder', hasChildren: true },
  { id: 'health-check', label: 'global-health.json', icon: 'file' },
];

const DEEP_TREE: TreeNode[] = [
  {
    id: 'org',
    label: 'Acme Engineering',
    icon: 'folder',
    children: [
      {
        id: 'core',
        label: 'Core Platform',
        icon: 'folder',
        children: [
          {
            id: 'runtime',
            label: 'Runtime & Edge Scheduling Infrastructure Team',
            icon: 'folder',
            children: [
              { id: 'worker-pool', label: 'worker-pool-autoscaler-controller.ts', icon: 'code' },
              { id: 'quota-guard', label: 'tenant-quota-enforcement-middleware.ts', icon: 'code' },
            ],
          },
        ],
      },
    ],
  },
];

const frameTree = (tree: FxTreeView): HTMLDivElement => {
  const frame = document.createElement('div');
  frame.style.cssText =
    'width:100%;max-width:440px;padding:10px;border-radius:var(--fx-radius-lg,14px);border:1px solid var(--fx-border);background:var(--fx-surface);box-sizing:border-box;';
  frame.append(tree);
  return frame;
};

const attachLog = (tree: FxTreeView): HTMLParagraphElement => {
  const log = document.createElement('p');
  log.textContent = 'fx-select / fx-toggle: —';
  log.style.cssText =
    'margin:0;font-family:var(--fx-font-mono);font-size:0.6875rem;color:var(--fx-ink-muted);';

  tree.addEventListener('fx-select', (event) => {
    const detail = (event as CustomEvent<{ selected: string[]; node: TreeNode }>).detail;
    log.textContent = `fx-select: [${detail.selected.join(', ')}] (${detail.node.label})`;
  });
  tree.addEventListener('fx-toggle', (event) => {
    const detail = (event as CustomEvent<{ id: string; expanded: boolean }>).detail;
    log.textContent = `fx-toggle: ${detail.id} -> ${detail.expanded ? 'expanded' : 'collapsed'}`;
  });
  return log;
};

const meta = {
  title: 'Organisms/TreeView',
  tags: ['autodocs'],
  render: () => {
    const wrapper = stage({ align: 'start', gap: '12px' });
    wrapper.style.boxSizing = 'border-box';

    const tree = document.createElement('fx-tree-view') as FxTreeView;
    tree.label = 'Workspace files';
    tree.nodes = FILE_TREE;
    tree.expandedIds = ['src'];
    tree.selectedIds = ['index.ts'];

    wrapper.append(
      caption('WAI-ARIA role="tree" · roving focus · Arrow keys + Home/End + * + type-ahead'),
      frameTree(tree),
      attachLog(tree),
    );
    return wrapper;
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const MultiSelectAndFilter: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '12px' });
    wrapper.style.boxSizing = 'border-box';

    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'Filter nodes (e.g. fx-tree)...';
    input.setAttribute('aria-label', 'Filter tree nodes');
    input.style.cssText =
      'width:100%;max-width:440px;min-height:38px;padding:0 12px;border-radius:var(--fx-radius-sm,6px);border:1px solid var(--fx-border-strong);background:var(--fx-surface-elevated);color:var(--fx-ink);font:inherit;font-size:var(--fx-text-sm);box-sizing:border-box;';

    const tree = document.createElement('fx-tree-view') as FxTreeView;
    tree.label = 'Filterable file tree';
    tree.selection = 'multiple';
    tree.nodes = FILE_TREE;
    tree.expandedIds = ['src', 'organisms'];
    tree.selectedIds = ['fx-tree-view.ts', 'fx-data-table.ts'];

    input.addEventListener('input', () => {
      tree.filter = input.value;
    });

    wrapper.append(
      caption('multi-select + live case-insensitive filter with ancestor auto-expand'),
      input,
      frameTree(tree),
      attachLog(tree),
    );
    return wrapper;
  },
};

export const LazyLoading: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '12px' });
    wrapper.style.boxSizing = 'border-box';

    const tree = document.createElement('fx-tree-view') as FxTreeView;
    tree.label = 'Remote clusters';
    tree.nodes = structuredClone(LAZY_TREE);

    const log = attachLog(tree);
    tree.addEventListener('fx-load-children', (event) => {
      const detail = (
        event as CustomEvent<{
          id: string;
          node: TreeNode;
          resolve: (children: TreeNode[]) => void;
        }>
      ).detail;
      log.textContent = `fx-load-children: loading ${detail.id}...`;
      window.setTimeout(() => {
        detail.resolve([
          { id: `${detail.id}-api`, label: 'api-gateway-01', icon: 'terminal', badge: 'Ready' },
          { id: `${detail.id}-db`, label: 'postgres-primary', icon: 'code', badge: 'Primary' },
        ]);
        log.textContent = `fx-load-children: resolved ${detail.id}`;
      }, 250);
    });

    wrapper.append(
      caption('async lazy-loading via fx-load-children { id, node, resolve }'),
      frameTree(tree),
      log,
    );
    return wrapper;
  },
};

export const DeepHierarchy: Story = {
  render: () => {
    const wrapper = stage({ align: 'start', gap: '12px' });
    wrapper.style.boxSizing = 'border-box';

    const tree = document.createElement('fx-tree-view') as FxTreeView;
    tree.label = 'Deep hierarchy';
    tree.nodes = DEEP_TREE;
    tree.expandedIds = ['org', 'core', 'runtime'];
    tree.selectedIds = ['worker-pool'];

    wrapper.append(
      caption('deep nesting · hairline guides · zero horizontal overflow at 390px'),
      frameTree(tree),
    );
    return wrapper;
  },
};

export const LightDark: Story = {
  render: () =>
    themeMatrix(() => {
      const tree = document.createElement('fx-tree-view') as FxTreeView;
      tree.label = 'Theme preview tree';
      tree.nodes = FILE_TREE;
      tree.expandedIds = ['src', 'organisms'];
      tree.selectedIds = ['fx-tree-view.ts'];
      tree.style.width = '100%';
      return tree;
    }),
};
