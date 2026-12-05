import type { Meta, StoryObj } from '@storybook/html-vite';

import './batch-3c';
import '../tokens/tokens.css';
import { caption, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface CodeArgs {
  code: string;
  language: string;
  filename: string;
  lineNumbers: boolean;
  highlight: string;
}

const TS_SNIPPET = `export const debounce = <T extends (...args: never[]) => void>(
  fn: T,
  ms = 200,
): ((...args: Parameters<T>) => void) => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
};`;

const BASH_SNIPPET = `# install and build the static edition
npm install --include=dev
npx tsc --noEmit
npm run build-storybook

node scratch-tools/serve.mjs storybook-static 6107`;

const create = (args: CodeArgs): HTMLElement => {
  const node = document.createElement('fx-code-block');
  node.setAttribute('code', args.code);
  if (args.language) node.setAttribute('language', args.language);
  if (args.filename) node.setAttribute('filename', args.filename);
  setFlag(node, 'line-numbers', args.lineNumbers);
  if (args.highlight) node.setAttribute('highlight', args.highlight);
  node.style.width = '100%';
  return node;
};

const log = (node: HTMLElement): HTMLElement => {
  const output = document.createElement('p');
  output.textContent = 'fx-copy: —';
  output.style.margin = '0';
  output.style.fontFamily = 'var(--fx-font-mono)';
  output.style.fontSize = '0.6875rem';
  output.style.color = 'var(--fx-ink-muted)';

  node.addEventListener('fx-copy', (event) => {
    const detail = (event as CustomEvent<{ copied: boolean }>).detail;
    output.textContent = `fx-copy: { copied: ${detail.copied} }`;
  });

  return output;
};

const base: CodeArgs = {
  code: TS_SNIPPET,
  language: 'ts',
  filename: 'debounce.ts',
  lineNumbers: true,
  highlight: '',
};

const meta = {
  title: 'Molecules/Code Block',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    const node = create(args);
    wrapper.append(node, log(node));
    return wrapper;
  },
  argTypes: {
    code: { control: 'text' },
    language: { control: 'text' },
    filename: { control: 'text' },
    lineNumbers: { control: 'boolean' },
    highlight: { control: 'text' },
  },
  args: base,
} satisfies Meta<CodeArgs>;

export default meta;
type Story = StoryObj<CodeArgs>;

export const Default: Story = {};

export const Highlighted: Story = {
  args: { highlight: '2,4,9' },
};

export const WithoutLineNumbers: Story = {
  args: { lineNumbers: false, highlight: '' },
};

export const Bash: Story = {
  args: {
    code: BASH_SNIPPET,
    language: 'bash',
    filename: 'build.sh',
    lineNumbers: true,
    highlight: '2',
  },
};

export const FallbackText: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });

    const node = document.createElement('fx-code-block');
    node.setAttribute('language', 'ts');
    node.setAttribute('filename', 'slotted.ts');
    node.setAttribute('line-numbers', '');
    node.textContent = `
      const greet = (name: string): string => {
        return \`hello, \${name}\`;
      };

      greet('mason');
    `;
    node.style.width = '100%';

    wrapper.append(caption('code read from the default slot when the code attribute is absent'), node);
    return wrapper;
  },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() =>
      create({
        code: TS_SNIPPET,
        language: 'ts',
        filename: 'debounce.ts',
        lineNumbers: true,
        highlight: '2,4',
      }),
    ),
};
