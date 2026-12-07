export type Tier = 'Atoms' | 'Molecules & Controls' | 'Organisms' | 'Sections';

export type Subpath =
  | 'mason/icons'
  | 'mason/atoms'
  | 'mason/dashboard'
  | 'mason/mobile'
  | 'mason/molecules'
  | 'mason/organisms'
  | 'mason/sections';

export interface ComponentSpec {
  tag: keyof HTMLElementTagNameMap;
  title: string;
  tier: Tier;
  category: string;
  summary: string;
  subpath: Subpath;
  storybookId: string;
  hasAgentState?: boolean;
  htmlSnippet?: string;
  mount: (stage: HTMLElement) => void | (() => void);
}

export interface ComponentMeta extends ComponentSpec {
  htmlSnippet: string;
  esmSnippet: string;
}
