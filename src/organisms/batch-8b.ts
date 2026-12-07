import '../index';
import { FxBulkBar } from '../molecules/fx-bulk-bar';
import { FxDescriptionList } from '../molecules/fx-description-list';
import { FxTreeView } from './fx-tree-view';

export { FxDescriptionList } from '../molecules/fx-description-list';
export type {
  DescriptionBadgeVariant,
  DescriptionListItem,
  DescriptionListLayout,
} from '../molecules/fx-description-list';

export { FxBulkBar } from '../molecules/fx-bulk-bar';
export type {
  BulkBarAction,
  BulkBarActionVariant,
  BulkBarPosition,
} from '../molecules/fx-bulk-bar';

export { FxTreeView } from './fx-tree-view';
export type { TreeNode, TreeSelectionMode } from './fx-tree-view';

export const BATCH_8B_ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ['fx-description-list', FxDescriptionList],
  ['fx-bulk-bar', FxBulkBar],
  ['fx-tree-view', FxTreeView],
];

export const registerBatch8B = (): void => {
  for (const [tag, ctor] of BATCH_8B_ELEMENTS) {
    if (!customElements.get(tag)) {
      customElements.define(tag, ctor);
    }
  }
};

registerBatch8B();
