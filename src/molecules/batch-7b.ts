/**
 * Isolated Batch 7B registration barrel (Touch Lists, Sheets & Gestures).
 *
 * Imports `../index` first so all base atoms/molecules/tokens are registered,
 * then idempotently registers the 6 new Batch 7B custom elements without
 * touching `src/index.ts`.
 */

import '../index';

import { FxList } from './fx-list';
import { FxListItem } from './fx-list-item';
import { FxSwipeRow, type SwipeAction, type SwipeActionVariant } from './fx-swipe-row';
import { FxActionSheet, type ActionSheetItem } from './fx-action-sheet';
import { FxPullToRefresh } from './fx-pull-to-refresh';
import { FxCarousel } from '../organisms/fx-carousel';

export const registerBatch7B = (): void => {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get('fx-list')) customElements.define('fx-list', FxList);
  if (!customElements.get('fx-list-item')) customElements.define('fx-list-item', FxListItem);
  if (!customElements.get('fx-swipe-row')) customElements.define('fx-swipe-row', FxSwipeRow);
  if (!customElements.get('fx-action-sheet')) customElements.define('fx-action-sheet', FxActionSheet);
  if (!customElements.get('fx-pull-to-refresh')) {
    customElements.define('fx-pull-to-refresh', FxPullToRefresh);
  }
  if (!customElements.get('fx-carousel')) customElements.define('fx-carousel', FxCarousel);
};

registerBatch7B();

export {
  FxList,
  FxListItem,
  FxSwipeRow,
  FxActionSheet,
  FxPullToRefresh,
  FxCarousel,
};

export type { SwipeAction, SwipeActionVariant, ActionSheetItem };
