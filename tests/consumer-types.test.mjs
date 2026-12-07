import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('external TypeScript consumer passes strict + skipLibCheck: false across all 11 subpaths', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-consumer-types-'));
  try {
    const nmDir = path.join(tmpDir, 'node_modules');
    fs.mkdirSync(nmDir, { recursive: true });
    fs.mkdirSync(path.join(nmDir, '@cylayo'), { recursive: true });

    fs.symlinkSync(root, path.join(nmDir, 'mason-design-system'), 'junction');
    fs.symlinkSync(
      path.join(root, 'node_modules', '@cylayo', 'weaver-core'),
      path.join(nmDir, '@cylayo', 'weaver-core'),
      'junction',
    );
    fs.symlinkSync(
      path.join(root, 'node_modules', '@cylayo', 'weaver-web'),
      path.join(nmDir, '@cylayo', 'weaver-web'),
      'junction',
    );
    fs.symlinkSync(
      path.join(root, 'node_modules', 'gsap'),
      path.join(nmDir, 'gsap'),
      'junction',
    );

    fs.writeFileSync(
      path.join(tmpDir, 'package.json'),
      JSON.stringify({ name: 'mason-consumer-check', private: true, type: 'module' }, null, 2),
    );

    fs.writeFileSync(
      path.join(tmpDir, 'tsconfig.json'),
      JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2023',
            module: 'ESNext',
            moduleResolution: 'bundler',
            lib: ['ES2023', 'DOM'],
            strict: true,
            skipLibCheck: false,
            noEmit: true,
          },
          include: ['index.ts'],
        },
        null,
        2,
      ),
    );

    fs.writeFileSync(
      path.join(tmpDir, 'index.ts'),
      `import {
  confirmDialog as rootConfirmDialog,
  FxPopover as RootPopover,
  FxSelect as RootSelect,
  FxConfirmDialog as RootConfirmDialog,
  FxDescriptionList as RootDescriptionList,
  FxBulkBar as RootBulkBar,
  FxTreeView as RootTreeView,
} from 'mason-design-system';
import 'mason-design-system/react';
import { onFxEvent } from 'mason-design-system/react';
import { createSpring } from 'mason-design-system/kinetic';
import { registerLucideLibrary } from 'mason-design-system/icons';
import { FxButton } from 'mason-design-system/atoms';
import { FxCard } from 'mason-design-system/molecules';
import { FxChart } from 'mason-design-system/organisms';
import {
  FxStatCard,
  FxPopover,
  FxSelect,
  FxConfirmDialog,
  confirmDialog,
  FxDescriptionList,
  FxBulkBar,
  FxTreeView,
} from 'mason-design-system/dashboard';
import {
  FxAppShell,
  FxBottomNav,
  FxFab,
  FxSwipeRow,
  FxActionSheet,
  FxPullToRefresh,
  FxCarousel,
} from 'mason-design-system/mobile';
import { FxKanbanBoard } from 'mason-design-system/sections';
import { createMasonWebRuntime } from 'mason-design-system/weaver';
import { getMasonPrompt, MASON_CATALOGS } from 'mason-design-system/weaver/catalogs';

const btn: FxButton = document.createElement('fx-button');
const chart: FxChart = document.createElement('fx-chart');
const shader = document.createElement('fx-shader-surface');
const kanban: FxKanbanBoard = document.createElement('fx-kanban-board');
const appShell: FxAppShell = document.createElement('fx-app-shell');
const bottomNav: FxBottomNav = document.createElement('fx-bottom-nav');
const fab: FxFab = document.createElement('fx-fab');
const swipeRow: FxSwipeRow = document.createElement('fx-swipe-row');
const actionSheet: FxActionSheet = document.createElement('fx-action-sheet');
const ptr: FxPullToRefresh = document.createElement('fx-pull-to-refresh');
const carousel: FxCarousel = document.createElement('fx-carousel');
const popover: FxPopover = document.createElement('fx-popover');
const selectEl: FxSelect = document.createElement('fx-select');
const confirmEl: FxConfirmDialog = document.createElement('fx-confirm-dialog');
const descList: FxDescriptionList = document.createElement('fx-description-list');
const bulkBar: FxBulkBar = document.createElement('fx-bulk-bar');
const treeView: FxTreeView = document.createElement('fx-tree-view');
const prompt = getMasonPrompt('dashboard');
const mobilePrompt = getMasonPrompt('mobile');

void [createSpring, registerLucideLibrary, FxCard, FxStatCard, createMasonWebRuntime, MASON_CATALOGS, btn, chart, shader, kanban, appShell, bottomNav, fab, swipeRow, actionSheet, ptr, carousel, popover, selectEl, confirmEl, descList, bulkBar, treeView, confirmDialog, rootConfirmDialog, RootPopover, RootSelect, RootConfirmDialog, RootDescriptionList, RootBulkBar, RootTreeView, prompt, mobilePrompt, onFxEvent];
`,
    );

    const tscPath = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');
    try {
      execFileSync(process.execPath, [tscPath, '--project', path.join(tmpDir, 'tsconfig.json')], {
        cwd: tmpDir,
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      assert.fail(`tsc failed:\n${err.stdout ?? ''}\n${err.stderr ?? ''}`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('mason-design-system/react compiles cleanly in a React 19 JSX .tsx consumer with skipLibCheck: false', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mason-react-jsx-'));
  try {
    const nmDir = path.join(tmpDir, 'node_modules');
    fs.mkdirSync(nmDir, { recursive: true });
    fs.symlinkSync(root, path.join(nmDir, 'mason-design-system'), 'junction');

    fs.writeFileSync(
      path.join(tmpDir, 'package.json'),
      JSON.stringify({ name: 'mason-react-jsx-check', private: true, type: 'module' }, null, 2),
    );

    fs.writeFileSync(
      path.join(tmpDir, 'react-shim.d.ts'),
      `declare module 'react' {
  export type ReactNode = unknown;
}
declare module 'react/jsx-runtime' {
  import type { JSX as ReactJSX } from 'react';
  export function jsx(type: unknown, props: unknown): unknown;
  export function jsxs(type: unknown, props: unknown): unknown;
  export const Fragment: unique symbol;
  export type { ReactJSX as JSX };
}
`,
    );

    fs.writeFileSync(
      path.join(tmpDir, 'tsconfig.json'),
      JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2023',
            module: 'ESNext',
            moduleResolution: 'bundler',
            lib: ['ES2023', 'DOM'],
            jsx: 'react-jsx',
            strict: true,
            skipLibCheck: false,
            noEmit: true,
          },
          include: ['react-shim.d.ts', 'App.tsx'],
        },
        null,
        2,
      ),
    );

    fs.writeFileSync(
      path.join(tmpDir, 'App.tsx'),
      `import 'mason-design-system/react';

export function App() {
  return (
    <fx-app-shell mode="auto" show-bottom-nav="mobile">
      <fx-button variant="primary">Deploy</fx-button>
      <fx-tree-view label="Files" onfx-select={(e) => console.log(e.detail)}></fx-tree-view>
      <fx-confirm-dialog heading="Delete?" variant="danger"></fx-confirm-dialog>
    </fx-app-shell>
  );
}
`,
    );

    const tscPath = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');
    try {
      execFileSync(process.execPath, [tscPath, '--project', path.join(tmpDir, 'tsconfig.json')], {
        cwd: tmpDir,
        encoding: 'utf8',
        stdio: 'pipe',
      });
    } catch (err) {
      assert.fail(`React JSX tsc failed:\n${err.stdout ?? ''}\n${err.stderr ?? ''}`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
