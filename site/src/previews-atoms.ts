import type { ComponentSpec } from './catalog-types';
import { DEMO_AVATAR_A, DEMO_AVATAR_B, DEMO_COVER_1 } from './demo-assets';

const row = (...children: HTMLElement[]): HTMLDivElement => {
  const wrap = document.createElement('div');
  wrap.className = 'preview-row';
  wrap.append(...children);
  return wrap;
};

const stack = (...children: HTMLElement[]): HTMLDivElement => {
  const wrap = document.createElement('div');
  wrap.className = 'preview-stack';
  wrap.append(...children);
  return wrap;
};

export const ATOM_SPECS: ComponentSpec[] = [
  {
    tag: 'fx-avatar',
    title: 'Avatar',
    tier: 'Atoms',
    category: 'Identity & Media',
    summary: 'User or agent portrait with automatic initials fallback and shape/size variants.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-avatar--default',
    htmlSnippet: '<fx-avatar name="Cyrus Layo" size="lg"></fx-avatar>',
    mount(stage) {
      const a = document.createElement('fx-avatar');
      a.setAttribute('src', DEMO_AVATAR_A);
      a.setAttribute('name', 'Cyrus Layo');
      a.setAttribute('size', 'lg');

      const b = document.createElement('fx-avatar');
      b.setAttribute('name', 'Ada Lovelace');
      b.setAttribute('size', 'md');

      const c = document.createElement('fx-avatar');
      c.setAttribute('src', DEMO_AVATAR_B);
      c.setAttribute('name', 'Alex Kim');
      c.setAttribute('shape', 'square');
      c.setAttribute('size', 'md');

      stage.append(row(a, b, c));
    },
  },
  {
    tag: 'fx-badge',
    title: 'Badge',
    tier: 'Atoms',
    category: 'Status & Labels',
    summary: 'Compact status pill with optional live indicator dot and tonal variants.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-badge--default',
    htmlSnippet: '<fx-badge variant="accent" dot>Live</fx-badge>',
    mount(stage) {
      const specs: Array<[string, string, boolean]> = [
        ['accent', 'v1.1.0', true],
        ['success', 'Healthy', true],
        ['warning', 'Pending', false],
        ['danger', 'Blocked', false],
        ['neutral', 'Draft', false],
      ];
      stage.append(
        row(
          ...specs.map(([variant, label, dot]) => {
            const el = document.createElement('fx-badge');
            el.setAttribute('variant', variant);
            if (dot) el.setAttribute('dot', '');
            el.textContent = label;
            return el;
          }),
        ),
      );
    },
  },
  {
    tag: 'fx-button',
    title: 'Button',
    tier: 'Atoms',
    category: 'Actions',
    summary: 'Tactile button with Flash-style press physics, magnetic hover option, and loading state.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-button--primary',
    htmlSnippet: '<fx-button variant="primary" magnetic>Deploy</fx-button>',
    mount(stage) {
      const primary = document.createElement('fx-button');
      primary.setAttribute('variant', 'primary');
      primary.setAttribute('magnetic', '');
      primary.textContent = 'Deploy Release';

      const secondary = document.createElement('fx-button');
      secondary.setAttribute('variant', 'secondary');
      secondary.textContent = 'Preview';

      const ghost = document.createElement('fx-button');
      ghost.setAttribute('variant', 'ghost');
      ghost.textContent = 'Cancel';

      const danger = document.createElement('fx-button');
      danger.setAttribute('variant', 'danger');
      danger.textContent = 'Revoke';

      stage.append(row(primary, secondary, ghost, danger));
    },
  },
  {
    tag: 'fx-checkbox',
    title: 'Checkbox',
    tier: 'Atoms',
    category: 'Selection',
    summary: 'Accessible checkbox with animated stroke check, indeterminate state, and label.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-checkbox--default',
    htmlSnippet: '<fx-checkbox checked label="Enable telemetry"></fx-checkbox>',
    mount(stage) {
      const c1 = document.createElement('fx-checkbox');
      c1.setAttribute('checked', '');
      c1.setAttribute('label', 'Include source maps');

      const c2 = document.createElement('fx-checkbox');
      c2.setAttribute('indeterminate', '');
      c2.setAttribute('label', 'Partial selection');

      const c3 = document.createElement('fx-checkbox');
      c3.setAttribute('label', 'Strict CSP mode');

      stage.append(stack(c1, c2, c3));
    },
  },
  {
    tag: 'fx-chip',
    title: 'Chip',
    tier: 'Atoms',
    category: 'Status & Labels',
    summary: 'Selectable or removable filter pill for tags, filters, and compact metadata.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-chip--default',
    htmlSnippet: '<fx-chip selectable selected>TypeScript</fx-chip>',
    mount(stage) {
      const a = document.createElement('fx-chip');
      a.setAttribute('selectable', '');
      a.setAttribute('selected', '');
      a.textContent = 'Web Components';

      const b = document.createElement('fx-chip');
      b.setAttribute('selectable', '');
      b.textContent = 'OKLCH';

      const c = document.createElement('fx-chip');
      c.setAttribute('removable', '');
      c.textContent = 'Shadow DOM';

      stage.append(row(a, b, c));
    },
  },
  {
    tag: 'fx-close-button',
    title: 'CloseButton',
    tier: 'Atoms',
    category: 'Actions',
    summary: 'Dedicated dismiss trigger with consistent hit target and keyboard focus ring.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-closebutton--default',
    htmlSnippet: '<fx-close-button label="Close panel"></fx-close-button>',
    mount(stage) {
      const sm = document.createElement('fx-close-button');
      sm.setAttribute('size', 'sm');
      sm.setAttribute('label', 'Close small');

      const md = document.createElement('fx-close-button');
      md.setAttribute('size', 'md');
      md.setAttribute('label', 'Close medium');

      const lg = document.createElement('fx-close-button');
      lg.setAttribute('size', 'lg');
      lg.setAttribute('label', 'Close large');

      stage.append(row(sm, md, lg));
    },
  },
  {
    tag: 'fx-code',
    title: 'Code',
    tier: 'Atoms',
    category: 'Typography & Docs',
    summary: 'Inline monospace code token with optional one-click copy.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-code--default',
    htmlSnippet: '<fx-code copyable>npm run build:pages</fx-code>',
    mount(stage) {
      const a = document.createElement('fx-code');
      a.setAttribute('copyable', '');
      a.textContent = 'npm run build:pages';

      const b = document.createElement('fx-code');
      b.textContent = '--fx-accent';

      stage.append(row(a, b));
    },
  },
  {
    tag: 'fx-color-swatch',
    title: 'Color Swatch',
    tier: 'Atoms',
    category: 'Selection',
    summary: 'Tactile color chip with selected ring and accessible label.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-color-swatch--default',
    htmlSnippet: '<fx-color-swatch color="#6366f1" label="Indigo" selected></fx-color-swatch>',
    mount(stage) {
      const colors = [
        ['#6366f1', 'Indigo', true],
        ['#10b981', 'Emerald', false],
        ['#ef4444', 'Vermilion', false],
        ['#f59e0b', 'Amber', false],
        ['#06b6d4', 'Cyan', false],
      ] as const;
      stage.append(
        row(
          ...colors.map(([color, label, selected]) => {
            const sw = document.createElement('fx-color-swatch');
            sw.setAttribute('color', color);
            sw.setAttribute('label', label);
            if (selected) sw.setAttribute('selected', '');
            return sw;
          }),
        ),
      );
    },
  },
  {
    tag: 'fx-copy-button',
    title: 'CopyButton',
    tier: 'Atoms',
    category: 'Actions',
    summary: 'Copies a string to the clipboard and morphs into a confirmation state.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-copybutton--default',
    htmlSnippet: '<fx-copy-button value="https://mason.ui" label="Copy URL"></fx-copy-button>',
    mount(stage) {
      const btn = document.createElement('fx-copy-button');
      btn.setAttribute('value', 'npx mason-design-system init');
      btn.setAttribute('label', 'Copy command');
      stage.append(row(btn));
    },
  },
  {
    tag: 'fx-divider',
    title: 'Divider',
    tier: 'Atoms',
    category: 'Layout',
    summary: 'Hairline horizontal or vertical separator with optional centered label.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-divider--default',
    htmlSnippet: '<fx-divider label="Or continue with"></fx-divider>',
    mount(stage) {
      const d1 = document.createElement('fx-divider');
      const d2 = document.createElement('fx-divider');
      d2.setAttribute('label', 'Section Break');
      const box = stack(d1, d2);
      box.style.width = '100%';
      stage.append(box);
    },
  },
  {
    tag: 'fx-file-input',
    title: 'File Input',
    tier: 'Atoms',
    category: 'Forms',
    summary: 'Drag-and-drop file dropzone with accept filters and size validation.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-file-input--default',
    htmlSnippet: '<fx-file-input label="Upload bundle" accept=".json,.svg"></fx-file-input>',
    mount(stage) {
      const el = document.createElement('fx-file-input');
      el.setAttribute('label', 'Upload design tokens');
      el.setAttribute('accept', '.json,.css');
      el.setAttribute('multiple', '');
      el.style.width = '100%';
      el.style.maxWidth = '420px';
      stage.append(el);
    },
  },
  {
    tag: 'fx-icon-button',
    title: 'IconButton',
    tier: 'Atoms',
    category: 'Actions',
    summary: 'Square or circular icon trigger with accessible label and magnetic option.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-iconbutton--default',
    htmlSnippet: '<fx-icon-button label="Settings" variant="secondary"><fx-icon name="settings"></fx-icon></fx-icon-button>',
    mount(stage) {
      const specs: Array<[string, string, string]> = [
        ['primary', 'sparkles', 'Sparkles'],
        ['secondary', 'sliders', 'Tune'],
        ['ghost', 'search', 'Search'],
      ];
      stage.append(
        row(
          ...specs.map(([variant, iconName, label]) => {
            const btn = document.createElement('fx-icon-button');
            btn.setAttribute('variant', variant);
            btn.setAttribute('label', label);
            const icon = document.createElement('fx-icon');
            icon.setAttribute('name', iconName);
            btn.append(icon);
            return btn;
          }),
        ),
      );
    },
  },
  {
    tag: 'fx-icon',
    title: 'Icon',
    tier: 'Atoms',
    category: 'Identity & Media',
    summary: '3-tier hybrid icon primitive supporting 77 Core, 7 Brand, and 2,506 offline Lucide SVGs.',
    subpath: 'mason/icons',
    storybookId: 'atoms-icon--default',
    htmlSnippet: '<fx-icon name="lucide:sparkles" size="lg"></fx-icon>',
    mount(stage) {
      const names = ['sparkles', 'lucide:sparkles', 'lucide:rocket', 'lucide:layers', 'brand:github'];
      stage.append(
        row(
          ...names.map((name) => {
            const icon = document.createElement('fx-icon');
            icon.setAttribute('name', name);
            icon.setAttribute('size', 'lg');
            icon.setAttribute('label', name);
            return icon;
          }),
        ),
      );
    },
  },
  {
    tag: 'fx-image',
    title: 'Image',
    tier: 'Atoms',
    category: 'Identity & Media',
    summary: 'Aspect-locked media frame with object-fit, radius, and smooth reveal.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-image--default',
    htmlSnippet: '<fx-image src="./cover.svg" alt="Cover" aspect="16/9" radius="md"></fx-image>',
    mount(stage) {
      const img = document.createElement('fx-image');
      img.setAttribute('src', DEMO_COVER_1);
      img.setAttribute('alt', 'Precision Darkroom surface');
      img.setAttribute('aspect', '16/9');
      img.setAttribute('radius', 'md');
      img.style.width = 'min(360px, 100%)';
      stage.append(img);
    },
  },
  {
    tag: 'fx-input',
    title: 'Input',
    tier: 'Atoms',
    category: 'Forms',
    summary: 'Single-line text input with label, helper text, and error states.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-input--default',
    htmlSnippet: '<fx-input label="Workspace" placeholder="mason-prod"></fx-input>',
    mount(stage) {
      const input = document.createElement('fx-input');
      input.setAttribute('label', 'Project slug');
      input.setAttribute('placeholder', 'mason-explorer');
      input.setAttribute('helper', 'Lowercase letters and hyphens only.');
      input.style.width = 'min(320px, 100%)';
      stage.append(input);
    },
  },
  {
    tag: 'fx-kbd',
    title: 'Kbd',
    tier: 'Atoms',
    category: 'Typography & Docs',
    summary: 'Physical keycap badge for keyboard shortcuts.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-kbd--default',
    htmlSnippet: '<fx-kbd>⌘K</fx-kbd>',
    mount(stage) {
      const keys = ['⌘', 'K', 'Shift', 'Enter'];
      stage.append(
        row(
          ...keys.map((k) => {
            const el = document.createElement('fx-kbd');
            el.textContent = k;
            return el;
          }),
        ),
      );
    },
  },
  {
    tag: 'fx-label',
    title: 'Label',
    tier: 'Atoms',
    category: 'Forms',
    summary: 'Form label with required indicator, helper hint, and error state.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-label--default',
    htmlSnippet: '<fx-label required helper="Used for API auth">API Key</fx-label>',
    mount(stage) {
      const lbl = document.createElement('fx-label');
      lbl.setAttribute('required', '');
      lbl.setAttribute('helper', 'Scoped to read-only Explorer builds.');
      lbl.textContent = 'Deployment Token';
      stage.append(lbl);
    },
  },
  {
    tag: 'fx-link',
    title: 'Link',
    tier: 'Atoms',
    category: 'Typography & Docs',
    summary: 'Styled anchor with underline animation and external icon support.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-link--default',
    htmlSnippet: '<fx-link href="./storybook/" external>Open Storybook</fx-link>',
    mount(stage) {
      const a = document.createElement('fx-link');
      a.setAttribute('href', '#/overview');
      a.textContent = 'Overview';

      const b = document.createElement('fx-link');
      b.setAttribute('href', './storybook/');
      b.setAttribute('external', '');
      b.textContent = 'Storybook Docs';

      stage.append(row(a, b));
    },
  },
  {
    tag: 'fx-meter',
    title: 'Meter',
    tier: 'Atoms',
    category: 'Feedback & Telemetry',
    summary: 'Segmented or continuous gauge for capacity, quota, and latency thresholds.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-meter--default',
    htmlSnippet: '<fx-meter value="72" max="100" label="Token budget"></fx-meter>',
    mount(stage) {
      const m = document.createElement('fx-meter');
      m.setAttribute('value', '74');
      m.setAttribute('max', '100');
      m.setAttribute('segments', '12');
      m.setAttribute('low', '40');
      m.setAttribute('high', '85');
      m.setAttribute('label', 'Bundle budget');
      m.style.width = 'min(320px, 100%)';
      stage.append(m);
    },
  },
  {
    tag: 'fx-number-flow',
    title: 'NumberFlow',
    tier: 'Atoms',
    category: 'Feedback & Telemetry',
    summary: 'Animated tabular-numeral counter that smoothly interpolates numeric changes.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-numberflow--default',
    htmlSnippet: '<fx-number-flow value="108" suffix=" tags"></fx-number-flow>',
    mount(stage) {
      const nf = document.createElement('fx-number-flow');
      nf.setAttribute('value', '108');
      nf.setAttribute('suffix', ' tags');
      nf.style.fontSize = '2rem';
      nf.style.fontWeight = '600';

      const btn = document.createElement('fx-button');
      btn.setAttribute('size', 'sm');
      btn.textContent = 'Randomize';
      btn.addEventListener('click', () => {
        nf.setAttribute('value', String(Math.floor(100 + Math.random() * 900)));
      });

      stage.append(row(nf, btn));
    },
  },
  {
    tag: 'fx-number-input',
    title: 'Number Input',
    tier: 'Atoms',
    category: 'Forms',
    summary: 'Numeric stepper input with min/max bounds and unit suffix.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-number-input--default',
    htmlSnippet: '<fx-number-input label="Concurrency" value="4" min="1" max="16" unit="workers"></fx-number-input>',
    mount(stage) {
      const el = document.createElement('fx-number-input');
      el.setAttribute('label', 'Spring stiffness');
      el.setAttribute('value', '280');
      el.setAttribute('min', '50');
      el.setAttribute('max', '600');
      el.setAttribute('step', '10');
      el.setAttribute('unit', 'N/m');
      el.style.width = '240px';
      stage.append(el);
    },
  },
  {
    tag: 'fx-otp-input',
    title: 'OTP Input',
    tier: 'Atoms',
    category: 'Forms',
    summary: 'Multi-slot verification code input with paste and keyboard navigation.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-otp-input--default',
    htmlSnippet: '<fx-otp-input length="6" label="Verification code"></fx-otp-input>',
    mount(stage) {
      const el = document.createElement('fx-otp-input');
      el.setAttribute('length', '6');
      el.setAttribute('value', '428');
      el.setAttribute('label', 'Two-factor code');
      stage.append(el);
    },
  },
  {
    tag: 'fx-password-input',
    title: 'Password Input',
    tier: 'Atoms',
    category: 'Forms',
    summary: 'Secret input with visibility toggle and validation helper.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-password-input--default',
    htmlSnippet: '<fx-password-input label="Access key" revealable></fx-password-input>',
    mount(stage) {
      const el = document.createElement('fx-password-input');
      el.setAttribute('label', 'Signing secret');
      el.setAttribute('value', 'mason-oklch-2026');
      el.setAttribute('revealable', '');
      el.style.width = 'min(300px, 100%)';
      stage.append(el);
    },
  },
  {
    tag: 'fx-progress-ring',
    title: 'ProgressRing',
    tier: 'Atoms',
    category: 'Feedback & Telemetry',
    summary: 'Circular SVG progress indicator with numeric readout.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-progressring--default',
    htmlSnippet: '<fx-progress-ring value="78" show-value></fx-progress-ring>',
    mount(stage) {
      const r1 = document.createElement('fx-progress-ring');
      r1.setAttribute('value', '78');
      r1.setAttribute('show-value', '');

      const r2 = document.createElement('fx-progress-ring');
      r2.setAttribute('value', '94');
      r2.setAttribute('variant', 'success');
      r2.setAttribute('show-value', '');

      stage.append(row(r1, r2));
    },
  },
  {
    tag: 'fx-progress',
    title: 'Progress',
    tier: 'Atoms',
    category: 'Feedback & Telemetry',
    summary: 'Linear progress bar with determinate and indeterminate shimmer modes.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-progress--default',
    htmlSnippet: '<fx-progress value="68" label="Uploading assets" show-value></fx-progress>',
    mount(stage) {
      const p1 = document.createElement('fx-progress');
      p1.setAttribute('value', '68');
      p1.setAttribute('label', 'Build pipeline');
      p1.setAttribute('show-value', '');

      const p2 = document.createElement('fx-progress');
      p2.setAttribute('indeterminate', '');
      p2.setAttribute('label', 'Syncing icons');

      const box = stack(p1, p2);
      box.style.width = '100%';
      box.style.maxWidth = '360px';
      stage.append(box);
    },
  },
  {
    tag: 'fx-radio-group',
    title: 'Radio Group',
    tier: 'Atoms',
    category: 'Selection',
    summary: 'Arrow-key navigable radio group managing mutually exclusive `<fx-radio>` items.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-radio-group--vertical',
    htmlSnippet: '<fx-radio-group value="edge"><fx-radio value="edge" label="Edge"></fx-radio></fx-radio-group>',
    mount(stage) {
      const rg = document.createElement('fx-radio-group');
      rg.setAttribute('value', 'darkroom');
      for (const [val, label] of [
        ['darkroom', 'Precision Darkroom'],
        ['kinetic', 'Kinetic Flash'],
        ['editorial', 'Editorial Light'],
      ]) {
        const r = document.createElement('fx-radio');
        r.setAttribute('value', val);
        r.setAttribute('label', label);
        rg.append(r);
      }
      stage.append(rg);
    },
  },
  {
    tag: 'fx-radio',
    title: 'Radio',
    tier: 'Atoms',
    category: 'Selection',
    summary: 'Individual radio option designed for composition inside `<fx-radio-group>`.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-radio-group--vertical',
    htmlSnippet: '<fx-radio value="fast" label="Fast mode" checked></fx-radio>',
    mount(stage) {
      const rg = document.createElement('fx-radio-group');
      rg.setAttribute('value', 'a');
      rg.setAttribute('orientation', 'horizontal');
      const r1 = document.createElement('fx-radio');
      r1.setAttribute('value', 'a');
      r1.setAttribute('label', 'Option A');
      const r2 = document.createElement('fx-radio');
      r2.setAttribute('value', 'b');
      r2.setAttribute('label', 'Option B');
      rg.append(r1, r2);
      stage.append(rg);
    },
  },
  {
    tag: 'fx-shader-surface',
    title: 'Shader Surface',
    tier: 'Atoms',
    category: 'Surfaces & FX',
    summary: 'GPU-style atmospheric backdrop with Aurora Pulse, Mesh Drift, and Scanline variants.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-shader-surface--default',
    htmlSnippet: '<fx-shader-surface variant="aurora-pulse" interactive>Hero</fx-shader-surface>',
    mount(stage) {
      const surf = document.createElement('fx-shader-surface');
      surf.setAttribute('variant', 'aurora-pulse');
      surf.setAttribute('interactive', '');
      surf.setAttribute('radius', 'lg');
      surf.style.width = '100%';
      surf.style.maxWidth = '480px';
      surf.style.minHeight = '140px';
      surf.style.padding = '24px';
      const title = document.createElement('div');
      title.style.fontWeight = '600';
      title.textContent = 'Aurora Pulse Shader Surface';
      const sub = document.createElement('div');
      sub.style.color = 'var(--fx-ink-muted)';
      sub.style.marginTop = '6px';
      sub.textContent = 'Interactive pointer-reactive gradient field.';
      surf.append(title, sub);
      stage.append(surf);
    },
  },
  {
    tag: 'fx-skeleton',
    title: 'Skeleton',
    tier: 'Atoms',
    category: 'Feedback & Telemetry',
    summary: 'Shimmer placeholder matching text, card, and avatar geometry.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-skeleton--default',
    htmlSnippet: '<fx-skeleton variant="text" lines="3" animated></fx-skeleton>',
    mount(stage) {
      const s1 = document.createElement('fx-skeleton');
      s1.setAttribute('variant', 'circle');
      s1.setAttribute('width', '44px');
      s1.setAttribute('height', '44px');
      s1.setAttribute('animated', '');

      const s2 = document.createElement('fx-skeleton');
      s2.setAttribute('variant', 'text');
      s2.setAttribute('lines', '3');
      s2.setAttribute('animated', '');
      s2.style.width = '280px';

      stage.append(row(s1, s2));
    },
  },
  {
    tag: 'fx-slider',
    title: 'Slider',
    tier: 'Atoms',
    category: 'Forms',
    summary: 'Tactile range slider with optional thermal heat track and unit readout.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-slider--default',
    htmlSnippet: '<fx-slider label="Stroke" min="1" max="3" step="0.25" value="1.5" unit="px"></fx-slider>',
    mount(stage) {
      const s = document.createElement('fx-slider');
      s.setAttribute('label', 'Icon stroke');
      s.setAttribute('min', '1');
      s.setAttribute('max', '2.5');
      s.setAttribute('step', '0.25');
      s.setAttribute('value', '1.5');
      s.setAttribute('unit', 'px');
      s.setAttribute('heat', '');
      s.style.width = 'min(320px, 100%)';
      stage.append(s);
    },
  },
  {
    tag: 'fx-spinner',
    title: 'Spinner',
    tier: 'Atoms',
    category: 'Feedback & Telemetry',
    summary: 'Lightweight SVG activity spinner with ring and pulse variants.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-spinner--default',
    htmlSnippet: '<fx-spinner size="md" label="Loading"></fx-spinner>',
    mount(stage) {
      const sm = document.createElement('fx-spinner');
      sm.setAttribute('size', 'sm');
      const md = document.createElement('fx-spinner');
      md.setAttribute('size', 'md');
      const lg = document.createElement('fx-spinner');
      lg.setAttribute('size', 'lg');
      stage.append(row(sm, md, lg));
    },
  },
  {
    tag: 'fx-status-dot',
    title: 'Status Dot',
    tier: 'Atoms',
    category: 'Status & Labels',
    summary: 'Semantic health indicator with optional pulse ring.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-status-dot--default',
    htmlSnippet: '<fx-status-dot status="online" pulse label="Operational"></fx-status-dot>',
    mount(stage) {
      const items: Array<[string, string, boolean]> = [
        ['online', 'Operational', true],
        ['warning', 'Degraded', false],
        ['error', 'Outage', false],
        ['offline', 'Offline', false],
      ];
      stage.append(
        row(
          ...items.map(([status, label, pulse]) => {
            const d = document.createElement('fx-status-dot');
            d.setAttribute('status', status);
            d.setAttribute('label', label);
            if (pulse) d.setAttribute('pulse', '');
            return d;
          }),
        ),
      );
    },
  },
  {
    tag: 'fx-surface',
    title: 'Surface',
    tier: 'Atoms',
    category: 'Surfaces & FX',
    summary: 'Elevation container with OKLCH borders and A2UI `agent-state` support.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-surface--default',
    hasAgentState: true,
    htmlSnippet: '<fx-surface elevation="2" padding="md" bordered>Surface content</fx-surface>',
    mount(stage) {
      const s = document.createElement('fx-surface');
      s.setAttribute('elevation', '2');
      s.setAttribute('padding', 'lg');
      s.setAttribute('radius', 'md');
      s.setAttribute('bordered', '');
      s.style.width = '100%';
      s.style.maxWidth = '420px';
      const p = document.createElement('p');
      p.style.margin = '0';
      p.textContent = 'Elevated surface container supporting A2UI agent-state transitions.';
      s.append(p);
      stage.append(s);
    },
  },
  {
    tag: 'fx-textarea',
    title: 'Textarea',
    tier: 'Atoms',
    category: 'Forms',
    summary: 'Multi-line text input with autogrow, character limit, and helper text.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-textarea--default',
    htmlSnippet: '<fx-textarea label="Release notes" autogrow rows="3"></fx-textarea>',
    mount(stage) {
      const ta = document.createElement('fx-textarea');
      ta.setAttribute('label', 'Prompt instructions');
      ta.setAttribute('placeholder', 'Describe the target layout...');
      ta.setAttribute('rows', '3');
      ta.setAttribute('autogrow', '');
      ta.style.width = 'min(360px, 100%)';
      stage.append(ta);
    },
  },
  {
    tag: 'fx-time',
    title: 'Time',
    tier: 'Atoms',
    category: 'Typography & Docs',
    summary: 'Semantic `<time>` formatter with relative, date, and live-updating modes.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-time--default',
    htmlSnippet: '<fx-time datetime="2026-12-07T10:00:00Z" format="relative"></fx-time>',
    mount(stage) {
      const t1 = document.createElement('fx-time');
      t1.setAttribute('datetime', new Date(Date.now() - 120_000).toISOString());
      t1.setAttribute('format', 'relative');

      const t2 = document.createElement('fx-time');
      t2.setAttribute('datetime', '2026-12-07T12:00:00Z');
      t2.setAttribute('format', 'datetime');

      stage.append(row(t1, t2));
    },
  },
  {
    tag: 'fx-toggle',
    title: 'Toggle',
    tier: 'Atoms',
    category: 'Selection',
    summary: 'Spring-damped boolean switch with accessible label.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-toggle--off',
    htmlSnippet: '<fx-toggle checked label="Reduced motion"></fx-toggle>',
    mount(stage) {
      const t1 = document.createElement('fx-toggle');
      t1.setAttribute('checked', '');
      t1.setAttribute('label', 'OKLCH materiality');

      const t2 = document.createElement('fx-toggle');
      t2.setAttribute('label', 'Audio micro-ticks');

      stage.append(row(t1, t2));
    },
  },
  {
    tag: 'fx-tooltip',
    title: 'Tooltip',
    tier: 'Atoms',
    category: 'Overlays',
    summary: 'Top-layer popover tooltip anchored to its slotted trigger.',
    subpath: 'mason/atoms',
    storybookId: 'atoms-tooltip--default',
    htmlSnippet: '<fx-tooltip text="Build & publish"><fx-button>Hover me</fx-button></fx-tooltip>',
    mount(stage) {
      const tip = document.createElement('fx-tooltip');
      tip.setAttribute('text', 'Opens Storybook in a new view');
      tip.setAttribute('placement', 'top');
      const btn = document.createElement('fx-button');
      btn.setAttribute('variant', 'secondary');
      btn.textContent = 'Hover for tooltip';
      tip.append(btn);
      stage.append(tip);
    },
  },
  {
    tag: 'fx-fab',
    title: 'Floating Action Button',
    tier: 'Atoms',
    category: 'Actions',
    summary: 'Thumb-zone floating action button with extended pill mode and speed-dial menu.',
    subpath: 'mason/mobile',
    storybookId: 'atoms-fab--default',
    htmlSnippet: '<fx-fab icon="plus" label="Compose" extended variant="accent"></fx-fab>',
    mount(stage) {
      const fab1 = document.createElement('fx-fab');
      fab1.setAttribute('icon', 'plus');
      fab1.setAttribute('label', 'Add');
      fab1.style.position = 'static';

      const fab2 = document.createElement('fx-fab');
      fab2.setAttribute('icon', 'sparkles');
      fab2.setAttribute('label', 'New Action');
      fab2.setAttribute('extended', '');
      fab2.style.position = 'static';

      const fab3 = document.createElement('fx-fab');
      fab3.setAttribute('icon', 'layers');
      fab3.setAttribute('label', 'Speed Dial');
      fab3.setAttribute(
        'actions',
        JSON.stringify([
          { id: 'note', label: 'New note', icon: 'edit' },
          { id: 'task', label: 'New task', icon: 'check-square' },
        ]),
      );
      fab3.style.position = 'static';

      stage.append(row(fab1, fab2, fab3));
    },
  },
];
