import type { Meta, StoryObj } from '@storybook/html-vite';

import '../molecules/batch-3z';
import type { FxRichTextEditor } from '../molecules/fx-rich-text-editor';
import '../tokens/tokens.css';
import { caption, row, setFlag, stage, themeMatrix } from '../atoms/story-utils';

interface RteArgs {
  label: string;
  placeholder: string;
  value: string;
  minHeight: string;
  maxlength: number;
  readonly: boolean;
  disabled: boolean;
}

const create = (args: RteArgs): FxRichTextEditor => {
  const node = document.createElement('fx-rich-text-editor') as FxRichTextEditor;
  node.setAttribute('label', args.label);
  node.setAttribute('placeholder', args.placeholder);
  node.setAttribute('min-height', args.minHeight);
  if (args.value) node.setAttribute('value', args.value);
  if (args.maxlength > 0) node.setAttribute('maxlength', String(args.maxlength));
  setFlag(node, 'readonly', args.readonly);
  setFlag(node, 'disabled', args.disabled);
  node.style.width = '100%';
  return node;
};

const button = (label: string, onClick: () => void): HTMLElement => {
  const node = document.createElement('fx-button');
  node.setAttribute('variant', 'secondary');
  node.setAttribute('size', 'sm');
  node.textContent = label;
  node.addEventListener('click', onClick);
  return node;
};

const output = (): HTMLPreElement => {
  const node = document.createElement('pre');
  node.style.margin = '0';
  node.style.padding = '12px';
  node.style.borderRadius = '10px';
  node.style.border = '1px solid var(--fx-border)';
  node.style.background = 'var(--fx-surface-elevated)';
  node.style.color = 'var(--fx-ink-muted)';
  node.style.fontFamily = 'var(--fx-font-mono)';
  node.style.fontSize = '0.6875rem';
  node.style.lineHeight = '1.5';
  node.style.whiteSpace = 'pre-wrap';
  node.style.minHeight = '1.5em';
  node.textContent = '—';
  return node;
};

const SAMPLE = `<p>Precision <strong>Darkroom</strong> is the <em>static</em> layer. Motion is <u>tactile</u>.</p><ul><li>Hairlines, not borders</li><li>One accent voice</li></ul><blockquote>Sound is a garnish.</blockquote>`;

const base: RteArgs = {
  label: 'Comment',
  placeholder: 'Write something...',
  value: '',
  minHeight: '160px',
  maxlength: 0,
  readonly: false,
  disabled: false,
};

const meta = {
  title: 'Molecules/Rich Text Editor',
  tags: ['autodocs'],
  render: (args) => {
    const wrapper = stage({ align: 'stretch' });
    wrapper.append(create(args));
    return wrapper;
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    value: { control: 'text' },
    minHeight: { control: 'text' },
    maxlength: { control: { type: 'number' } },
    readonly: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: base,
} satisfies Meta<RteArgs>;

export default meta;
type Story = StoryObj<RteArgs>;

export const Default: Story = {};

export const Prefilled: Story = {
  args: { value: SAMPLE },
};

export const WithCounter: Story = {
  args: { label: 'Bio', maxlength: 280, placeholder: 'Tell us about yourself…' },
};

export const MarkdownExport: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    const node = create({ ...base, value: SAMPLE });
    const md = output();
    const html = output();

    const controls = row('8px');
    controls.append(
      button('getMarkdown()', () => {
        md.textContent = node.getMarkdown();
      }),
      button('getHtml()', () => {
        html.textContent = node.getHtml();
      }),
    );

    node.addEventListener('fx-input', () => {
      md.textContent = node.getMarkdown();
    });

    wrapper.append(
      caption('DOM → Markdown serializer · toolbar, shortcuts and lists'),
      node,
      controls,
      caption('markdown'),
      md,
      caption('sanitized html'),
      html,
    );
    return wrapper;
  },
};

export const MaliciousPaste: Story = {
  render: () => {
    const wrapper = stage({ align: 'stretch' });
    const node = create({ ...base });
    const result = output();

    const payload = `<p>Hello <strong>world</strong><script>alert('xss')</script></p>
<img src=x onerror="alert('xss')">
<a href="javascript:alert('xss')">bad link</a>
<a href="https://safe.example.com">safe link</a>
<iframe src="https://evil.example.com"></iframe>`;

    const controls = row('8px');
    controls.append(
      button('Simulate malicious paste', () => {
        // Fire a synthetic paste event carrying hostile HTML.
        const data = new DataTransfer();
        data.setData('text/html', payload);
        data.setData('text/plain', 'Hello world');
        const event = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
        node.shadowRoot?.querySelector('.editable')?.dispatchEvent(event);
        result.textContent = node.getHtml() || '(empty)';
      }),
    );

    wrapper.append(
      caption('paste is sanitized: <script>, <iframe>, on* handlers and javascript: URLs are stripped'),
      node,
      controls,
      caption('resulting html'),
      result,
    );
    return wrapper;
  },
};

export const Readonly: Story = {
  args: { value: SAMPLE, readonly: true },
};

export const Disabled: Story = {
  args: { value: SAMPLE, disabled: true },
};

export const Themes: Story = {
  render: () =>
    themeMatrix(() => {
      const column = document.createElement('div');
      column.style.display = 'flex';
      column.style.flexDirection = 'column';
      column.style.gap = '14px';
      column.style.width = '100%';
      column.append(
        create({ ...base, label: 'Comment', value: SAMPLE }),
        create({ ...base, label: 'Empty', placeholder: 'Write something...' }),
      );
      return column;
    }),
};
