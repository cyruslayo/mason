/**
 * Phase 5 Batch 5C registration barrel — Editorial & Interactive Media.
 *
 * Imports the shared `../index` so every Tier 1–3 element and icon is
 * registered alongside this batch's four sections. Each section module also
 * self-registers on import; `registerBatch5C()` is the idempotent entry point
 * for stories and integration tests.
 */

import '../index';

import { FxArticleLayout } from './fx-article-layout';
import { FxBlogGrid } from './fx-blog-grid';
import { FxGallery } from './fx-gallery';
import { FxKanbanBoard } from './fx-kanban-board';

export { FxArticleLayout, FxBlogGrid, FxGallery, FxKanbanBoard };

const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-blog-grid', FxBlogGrid],
  ['fx-article-layout', FxArticleLayout],
  ['fx-gallery', FxGallery],
  ['fx-kanban-board', FxKanbanBoard],
];

export const registerBatch5C = (): void => {
  for (const [name, ctor] of ELEMENTS) {
    if (!customElements.get(name)) customElements.define(name, ctor);
  }
};

registerBatch5C();
