/**
 * Pure-Node ESM mirror of Mason's three A2UI v0.9.1 catalog packs, theme
 * schema, golden examples, and prompt/runtime helpers.
 *
 * Kept DOM-free so `examples/agent-studio/server/*` can run directly in Node
 * without importing custom element classes.
 */

import {
  createA2UIV091Producer,
  createBasicCatalogV091Registration,
  createWeaverRuntime,
  defineCatalog,
  generateA2UIV091Prompt,
} from '@cylayo/weaver-core';

export const MASON_CORE_CATALOG_ID = 'https://mason.dev/a2ui/v0.9/core';
export const MASON_DASHBOARD_CATALOG_ID = 'https://mason.dev/a2ui/v0.9/dashboard';
export const MASON_EDITORIAL_CATALOG_ID = 'https://mason.dev/a2ui/v0.9/editorial';

export const MASON_THEME_SCHEMA = {
  type: 'object',
  description:
    'Optional surface theme. Use primaryColor to retune every accent-derived glow and radius to retune panels.',
  properties: {
    mode: {
      type: 'string',
      enum: ['dark', 'light'],
      description: 'Preferred colour mode for the surface.',
    },
    primaryColor: {
      type: 'string',
      pattern: '^#[0-9a-fA-F]{6}$',
      description: 'Primary accent as a #RRGGBB hex value.',
    },
    radius: {
      type: 'string',
      enum: ['sm', 'md', 'lg'],
      description: 'Panel radius scale.',
    },
  },
  additionalProperties: false,
};

const CHILD_LIST = { $ref: 'common_types.json#/$defs/ChildList' };
const COMPONENT_ID = { $ref: 'common_types.json#/$defs/ComponentId' };
const ACTION = { $ref: 'common_types.json#/$defs/Action' };
const DYN_STRING = { $ref: 'common_types.json#/$defs/DynamicString' };
const DYN_NUMBER = { $ref: 'common_types.json#/$defs/DynamicNumber' };
const DYN_BOOLEAN = { $ref: 'common_types.json#/$defs/DynamicBoolean' };

const WEIGHT = {
  type: 'number',
  description: 'Flex-grow weight when this is a direct child of a Row or Column.',
};

const AGENT_STATE = {
  type: 'string',
  enum: ['idle', 'thinking', 'streaming', 'updated', 'needs-approval'],
  description: 'Agent lifecycle state; drives the surface shimmer and aria-busy.',
};

const THEME_MODE = {
  type: 'string',
  enum: ['dark', 'light'],
  description: 'Colour mode applied to this container via data-theme.',
};

const ALIGN_ROW = {
  type: 'string',
  enum: ['start', 'center', 'end', 'stretch'],
  description: 'Cross-axis alignment of children.',
  default: 'stretch',
};

const JUSTIFY = {
  type: 'string',
  enum: ['start', 'center', 'end', 'spaceBetween', 'spaceAround', 'spaceEvenly', 'stretch'],
  description: 'Main-axis distribution of children.',
  default: 'start',
};

const bindableArray = (items) => ({
  oneOf: [
    { $ref: 'common_types.json#/$defs/DataBinding' },
    { type: 'array', items },
  ],
  description: 'An array literal or a DataBinding path to an array; Core hydrates it before render.',
});

const objectShape = (properties, required = []) => ({
  type: 'object',
  properties,
  ...(required.length > 0 ? { required: [...required] } : {}),
  additionalProperties: true,
});

const basicSchema = createBasicCatalogV091Registration().schema;
const basicDefs = basicSchema.$defs;
const clone = (value) => structuredClone(value);

const buildCatalog = (catalogId, title, description, components) => ({
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: catalogId,
  title,
  description,
  catalogId,
  components,
  functions: clone(basicSchema.functions ?? {}),
  $defs: {
    CatalogComponentCommon: clone(basicDefs.CatalogComponentCommon),
    commonTypes: clone(basicDefs.commonTypes),
    basicFunctions: clone(basicDefs.basicFunctions),
    theme: MASON_THEME_SCHEMA,
  },
});

const component = (name, description, properties, required) => ({
  type: 'object',
  description,
  properties: {
    id: { type: 'string', description: 'Unique component id within the surface.' },
    component: { const: name },
    weight: WEIGHT,
    ...properties,
  },
  required: [...required],
  additionalProperties: false,
});

const basePrimitives = () => ({
  Column: component(
    'Column',
    'Vertical stack of children. The surface root is normally a Column.',
    {
      children: CHILD_LIST,
      justify: JUSTIFY,
      align: ALIGN_ROW,
      themeMode: THEME_MODE,
    },
    ['id', 'component', 'children'],
  ),
  Row: component(
    'Row',
    'Horizontal flex row of children, aligned along one main axis.',
    {
      children: CHILD_LIST,
      justify: JUSTIFY,
      align: ALIGN_ROW,
    },
    ['id', 'component', 'children'],
  ),
  Card: component(
    'Card',
    'Elevated surface with a hairline border holding exactly one child (wrap multiple children in a Column or Row).',
    {
      child: COMPONENT_ID,
      elevation: { type: 'string', enum: ['0', '1', '2'], description: 'Elevation plane.', default: '1' },
      interactive: { type: 'boolean', description: 'Adds hover lift and pointer sheen.' },
      agentState: AGENT_STATE,
    },
    ['id', 'component', 'child'],
  ),
  Text: component(
    'Text',
    'Read-only text. Use a heading variant for titles and body for paragraphs.',
    {
      text: DYN_STRING,
      variant: {
        type: 'string',
        enum: ['h1', 'h2', 'h3', 'h4', 'h5', 'caption', 'body'],
        description: 'Visual hierarchy of the text.',
        default: 'body',
      },
    },
    ['id', 'component', 'text'],
  ),
  Button: component(
    'Button',
    'Clickable button whose click dispatches the declared action. Its child is usually a Text.',
    {
      child: COMPONENT_ID,
      action: ACTION,
      variant: {
        type: 'string',
        enum: ['default', 'primary', 'secondary', 'ghost'],
        description: 'Button emphasis.',
        default: 'default',
      },
      disabled: { type: 'boolean', description: 'Prevents clicks and dims the button.' },
    },
    ['id', 'component', 'child', 'action'],
  ),
  Badge: component(
    'Badge',
    'Small status pill for labels and counts.',
    {
      text: DYN_STRING,
      variant: {
        type: 'string',
        enum: ['default', 'accent', 'success', 'warning', 'danger'],
        description: 'Semantic colour of the badge.',
        default: 'default',
      },
      dot: { type: 'boolean', description: 'Shows a leading status dot.' },
    },
    ['id', 'component', 'text'],
  ),
  Divider: component(
    'Divider',
    'A 1px hairline separating sections.',
    {
      orientation: {
        type: 'string',
        enum: ['horizontal', 'vertical'],
        description: 'Hairline orientation.',
        default: 'horizontal',
      },
    },
    ['id', 'component'],
  ),
});

const listPrimitive = () =>
  component(
    'List',
    'Ordered list that renders its children in sequence. Use a ChildList template to bind an array.',
    {
      children: CHILD_LIST,
      direction: {
        type: 'string',
        enum: ['vertical', 'horizontal'],
        description: 'List flow direction.',
        default: 'vertical',
      },
    },
    ['id', 'component', 'children'],
  );

export const masonCoreCatalog = defineCatalog(
  buildCatalog(
    MASON_CORE_CATALOG_ID,
    'Mason Core',
    'Mason core UI pack: layout, display, inputs and actions.',
    {
      ...basePrimitives(),
      Surface: component(
        'Surface',
        'Canonical resting panel. Hosts arbitrary children on one elevation plane.',
        {
          children: CHILD_LIST,
          elevation: { type: 'string', enum: ['0', '1', '2'], description: 'Elevation plane.', default: '1' },
          padding: { type: 'string', enum: ['none', 'sm', 'md', 'lg'], description: 'Inner padding scale.', default: 'md' },
          agentState: AGENT_STATE,
          themeMode: THEME_MODE,
        },
        ['id', 'component', 'children'],
      ),
      Tabs: component(
        'Tabs',
        'Tabbed container. Each tab has a title and one child component shown when selected.',
        {
          tabs: {
            type: 'array',
            minItems: 1,
            description: 'Ordered tabs, each a title plus a child component id.',
            items: objectShape({ title: DYN_STRING, child: COMPONENT_ID }, ['title', 'child']),
          },
        },
        ['id', 'component', 'tabs'],
      ),
      Modal: component(
        'Modal',
        'Dialog opened by clicking its trigger and showing the content component.',
        { trigger: COMPONENT_ID, content: COMPONENT_ID },
        ['id', 'component', 'trigger', 'content'],
      ),
      Alert: component(
        'Alert',
        'Inline banner with a title and message, styled by variant.',
        {
          title: DYN_STRING,
          description: DYN_STRING,
          variant: { type: 'string', enum: ['info', 'success', 'warning', 'danger'], description: 'Semantic tone of the alert.', default: 'info' },
        },
        ['id', 'component', 'title'],
      ),
      Progress: component(
        'Progress',
        'Determinate progress bar for a value out of max.',
        {
          value: DYN_NUMBER,
          max: { type: 'number', description: 'Upper bound of the value.', default: 100 },
          label: DYN_STRING,
          variant: { type: 'string', enum: ['accent', 'success', 'warning', 'danger'], description: 'Fill colour intent.', default: 'accent' },
        },
        ['id', 'component', 'value'],
      ),
      Icon: component(
        'Icon',
        'Icon glyph by name. Supports core names (search), brand:* and lucide:* names.',
        {
          name: DYN_STRING,
          size: { type: 'string', enum: ['xs', 'sm', 'md', 'lg', 'xl'], description: 'Glyph size.', default: 'md' },
        },
        ['id', 'component', 'name'],
      ),
      EmptyState: component(
        'EmptyState',
        'Placeholder shown when a collection has no items.',
        { icon: DYN_STRING, title: DYN_STRING, description: DYN_STRING },
        ['id', 'component', 'title'],
      ),
      TextField: component(
        'TextField',
        'Single-line or multi-line text input. Bind value to a data path to make it live.',
        {
          label: DYN_STRING,
          value: DYN_STRING,
          placeholder: DYN_STRING,
          variant: { type: 'string', enum: ['shortText', 'longText', 'number', 'obscured'], description: 'Input flavour.', default: 'shortText' },
        },
        ['id', 'component', 'label'],
      ),
      CheckBox: component(
        'CheckBox',
        'Boolean toggle with a label. Bind value to a boolean data path.',
        { label: DYN_STRING, value: DYN_BOOLEAN },
        ['id', 'component', 'label', 'value'],
      ),
      Select: component(
        'Select',
        'Dropdown select. Bind value to a string data path and provide options.',
        {
          label: DYN_STRING,
          placeholder: DYN_STRING,
          value: DYN_STRING,
          options: {
            type: 'array',
            description: 'Selectable options.',
            items: objectShape({ label: DYN_STRING, value: { type: 'string' } }, ['label', 'value']),
          },
        },
        ['id', 'component', 'options', 'value'],
      ),
      DatePicker: component(
        'DatePicker',
        'Date picker. Bind value to an ISO date string data path.',
        { label: DYN_STRING, value: DYN_STRING, placeholder: DYN_STRING },
        ['id', 'component', 'value'],
      ),
      Slider: component(
        'Slider',
        'Range slider. Bind value to a numeric data path between min and max.',
        {
          label: DYN_STRING,
          value: DYN_NUMBER,
          min: { type: 'number', description: 'Lower bound.', default: 0 },
          max: { type: 'number', description: 'Upper bound.' },
          step: { type: 'number', description: 'Increment step.' },
        },
        ['id', 'component', 'value', 'max'],
      ),
    },
  ),
);

export const masonDashboardCatalog = defineCatalog(
  buildCatalog(
    MASON_DASHBOARD_CATALOG_ID,
    'Mason Dashboard',
    'Mason dashboard pack: KPI tiles, charts, tables, gauges and feeds.',
    {
      ...basePrimitives(),
      List: listPrimitive(),
      StatCard: component(
        'StatCard',
        'KPI tile with a label, big value and optional delta trend.',
        {
          label: DYN_STRING,
          value: DYN_NUMBER,
          prefix: DYN_STRING,
          suffix: DYN_STRING,
          decimals: { type: 'number', description: 'Decimal places shown.', default: 0 },
          delta: DYN_STRING,
          trend: { type: 'string', enum: ['up', 'down', 'neutral'], description: 'Direction of the delta.', default: 'neutral' },
          sparkline: { type: 'string', description: 'Comma-separated sparkline values, e.g. "4,7,6,9".' },
          agentState: AGENT_STATE,
        },
        ['id', 'component', 'label', 'value'],
      ),
      DataTable: component(
        'DataTable',
        'Read-only data grid. Columns are fixed; rows may be a literal array or a DataBinding path to an array.',
        {
          columns: {
            type: 'array',
            description: 'Column definitions; not bindable.',
            items: objectShape(
              {
                key: { type: 'string' },
                label: { type: 'string' },
                numeric: { type: 'boolean' },
                sortable: { type: 'boolean' },
                align: { type: 'string', enum: ['left', 'right', 'center'] },
                width: { type: 'string' },
              },
              ['key', 'label'],
            ),
          },
          rows: bindableArray(objectShape({ id: { type: 'string' } }, [])),
          density: { type: 'string', enum: ['comfortable', 'compact'], description: 'Row density.', default: 'comfortable' },
          emptyTitle: DYN_STRING,
          agentState: AGENT_STATE,
        },
        ['id', 'component', 'columns', 'rows'],
      ),
      Chart: component(
        'Chart',
        'Line, area, bar or donut chart. series is an array of named series with labelled points.',
        {
          type: { type: 'string', enum: ['line', 'area', 'bar', 'donut'], description: 'Chart geometry.', default: 'line' },
          title: DYN_STRING,
          series: bindableArray(
            objectShape(
              {
                name: { type: 'string' },
                color: { type: 'string' },
                data: {
                  type: 'array',
                  items: objectShape({ label: { type: 'string' }, value: { type: 'number' } }, ['label', 'value']),
                },
              },
              ['name', 'data'],
            ),
          ),
          height: { type: 'number', description: 'Plot height in pixels.', default: 200 },
          showLegend: { type: 'boolean', description: 'Shows the series legend.', default: true },
          valuePrefix: DYN_STRING,
          valueSuffix: DYN_STRING,
          agentState: AGENT_STATE,
        },
        ['id', 'component', 'series'],
      ),
      ActivityGauge: component(
        'ActivityGauge',
        'Concentric ring gauge for one or more metrics (e.g. health scores).',
        {
          rings: bindableArray(
            objectShape(
              {
                id: { type: 'string' },
                label: { type: 'string' },
                value: { type: 'number' },
                max: { type: 'number' },
                color: { type: 'string' },
              },
              ['id', 'label', 'value'],
            ),
          ),
          centerLabel: DYN_STRING,
          centerValue: DYN_NUMBER,
          centerSuffix: DYN_STRING,
          showLegend: { type: 'boolean', description: 'Shows the ring legend.', default: true },
        },
        ['id', 'component', 'rings'],
      ),
      BentoGrid: component(
        'BentoGrid',
        'Grid of tiles with a pointer spotlight. Children are laid out as grid cells.',
        {
          children: CHILD_LIST,
          columns: { type: 'number', description: 'Column count.', default: 4 },
        },
        ['id', 'component', 'children'],
      ),
      Stepper: component(
        'Stepper',
        'Ordered step progress for onboarding or multi-step flows.',
        {
          steps: bindableArray(
            objectShape(
              {
                id: { type: 'string' },
                label: { type: 'string' },
                description: { type: 'string' },
                status: { type: 'string', enum: ['upcoming', 'active', 'complete', 'error'] },
              },
              ['id', 'label'],
            ),
          ),
          active: { type: 'number', description: 'Zero-based active step index.' },
          orientation: { type: 'string', enum: ['horizontal', 'vertical'], description: 'Step flow direction.', default: 'horizontal' },
        },
        ['id', 'component', 'steps'],
      ),
      ActivityFeed: component(
        'ActivityFeed',
        'Chronological activity timeline of actor/action events.',
        {
          items: bindableArray(
            objectShape(
              {
                id: { type: 'string' },
                actor: { type: 'string' },
                action: { type: 'string' },
                target: { type: 'string' },
                detail: { type: 'string' },
                timestamp: { type: 'string' },
                badge: { type: 'string' },
                badgeVariant: { type: 'string', enum: ['default', 'accent', 'success', 'warning', 'danger'] },
                icon: { type: 'string' },
                attachments: { type: 'array', items: objectShape({ name: { type: 'string' }, size: { type: 'string' } }, ['name']) },
              },
              ['id', 'actor', 'action', 'timestamp'],
            ),
          ),
          density: { type: 'string', enum: ['comfortable', 'compact'], description: 'Item density.', default: 'comfortable' },
          showConnectors: { type: 'boolean', description: 'Draws the timeline rail.', default: true },
        },
        ['id', 'component', 'items'],
      ),
      InlineCta: component(
        'InlineCta',
        'Compact call-to-action callout whose primary action dispatches on click.',
        {
          title: DYN_STRING,
          description: DYN_STRING,
          icon: DYN_STRING,
          action: ACTION,
          variant: { type: 'string', enum: ['accent', 'default'], description: 'Callout emphasis.', default: 'accent' },
          layout: { type: 'string', enum: ['inline', 'stacked'], description: 'Content arrangement.', default: 'inline' },
        },
        ['id', 'component', 'title'],
      ),
    },
  ),
);

export const masonEditorialCatalog = defineCatalog(
  buildCatalog(
    MASON_EDITORIAL_CATALOG_ID,
    'Mason Editorial',
    'Mason editorial pack: hero, features, pricing, metrics, FAQ, testimonials and galleries.',
    {
      ...basePrimitives(),
      List: listPrimitive(),
      Hero: component(
        'Hero',
        'Marketing hero with headline, subheadline and primary/secondary actions.',
        {
          eyebrow: DYN_STRING,
          badge: DYN_STRING,
          badgeMessage: DYN_STRING,
          headline: DYN_STRING,
          subheadline: DYN_STRING,
          primaryLabel: DYN_STRING,
          primaryHref: DYN_STRING,
          secondaryLabel: DYN_STRING,
          secondaryHref: DYN_STRING,
          action: ACTION,
          layout: { type: 'string', enum: ['centered', 'split', 'minimal'], description: 'Hero composition.', default: 'centered' },
        },
        ['id', 'component', 'headline'],
      ),
      FeatureGrid: component(
        'FeatureGrid',
        'Grid of capability cards with icon, title and description.',
        {
          eyebrow: DYN_STRING,
          title: DYN_STRING,
          description: DYN_STRING,
          columns: { type: 'number', description: 'Column count (2–4).', default: 3 },
          items: bindableArray(
            objectShape(
              {
                icon: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                badge: { type: 'string' },
              },
              ['title'],
            ),
          ),
        },
        ['id', 'component', 'items'],
      ),
      PricingTable: component(
        'PricingTable',
        'Pricing tiers with an optional monthly/annual toggle. Selecting a tier dispatches the action.',
        {
          eyebrow: DYN_STRING,
          title: DYN_STRING,
          description: DYN_STRING,
          billing: { type: 'string', enum: ['monthly', 'annual'], description: 'Starting billing period.', default: 'monthly' },
          currency: { type: 'string', description: 'Currency symbol.', default: '$' },
          showToggle: { type: 'boolean', description: 'Shows the billing toggle.', default: true },
          action: ACTION,
          tiers: bindableArray(
            objectShape(
              {
                id: { type: 'string' },
                name: { type: 'string' },
                description: { type: 'string' },
                monthlyPrice: { type: 'number' },
                annualPrice: { type: 'number' },
                customPriceLabel: { type: 'string' },
                badge: { type: 'string' },
                highlighted: { type: 'boolean' },
                ctaLabel: { type: 'string' },
                features: { type: 'array', items: { type: 'string' } },
              },
              ['name'],
            ),
          ),
        },
        ['id', 'component', 'tiers'],
      ),
      MetricsBand: component(
        'MetricsBand',
        'Row of headline metrics with count-up values.',
        {
          eyebrow: DYN_STRING,
          title: DYN_STRING,
          variant: { type: 'string', enum: ['band', 'cards', 'divided'], description: 'Band presentation.', default: 'band' },
          items: bindableArray(
            objectShape(
              {
                label: { type: 'string' },
                value: { type: 'number' },
                prefix: { type: 'string' },
                suffix: { type: 'string' },
                decimals: { type: 'number' },
                delta: { type: 'string' },
                detail: { type: 'string' },
              },
              ['label', 'value'],
            ),
          ),
        },
        ['id', 'component', 'items'],
      ),
      FaqSection: component(
        'FaqSection',
        'Searchable accordion of question/answer pairs.',
        {
          eyebrow: DYN_STRING,
          title: DYN_STRING,
          description: DYN_STRING,
          layout: { type: 'string', enum: ['stacked', 'split'], description: 'Section layout.', default: 'stacked' },
          searchable: { type: 'boolean', description: 'Shows a search filter.', default: true },
          items: bindableArray(
            objectShape(
              {
                id: { type: 'string' },
                question: { type: 'string' },
                answer: { type: 'string' },
                category: { type: 'string' },
              },
              ['question', 'answer'],
            ),
          ),
        },
        ['id', 'component', 'items'],
      ),
      TestimonialGrid: component(
        'TestimonialGrid',
        'Grid of customer quotes with author and rating.',
        {
          eyebrow: DYN_STRING,
          title: DYN_STRING,
          description: DYN_STRING,
          layout: { type: 'string', enum: ['grid', 'masonry', 'featured'], description: 'Grid arrangement.', default: 'grid' },
          columns: { type: 'number', description: 'Column count (2–3).', default: 3 },
          items: bindableArray(
            objectShape(
              {
                quote: { type: 'string' },
                author: { type: 'string' },
                role: { type: 'string' },
                company: { type: 'string' },
                rating: { type: 'number' },
                featured: { type: 'boolean' },
              },
              ['quote', 'author'],
            ),
          ),
        },
        ['id', 'component', 'items'],
      ),
      CtaSection: component(
        'CtaSection',
        'Focused conversion panel with a primary action.',
        {
          eyebrow: DYN_STRING,
          title: DYN_STRING,
          description: DYN_STRING,
          primaryLabel: DYN_STRING,
          secondaryLabel: DYN_STRING,
          action: ACTION,
          align: { type: 'string', enum: ['left', 'center'], description: 'Copy alignment.', default: 'center' },
          variant: { type: 'string', enum: ['accent', 'default'], description: 'Panel emphasis.', default: 'default' },
        },
        ['id', 'component', 'title'],
      ),
      NewsletterBox: component(
        'NewsletterBox',
        'Inline email capture with submit action.',
        {
          eyebrow: DYN_STRING,
          title: DYN_STRING,
          description: DYN_STRING,
          placeholder: DYN_STRING,
          buttonLabel: DYN_STRING,
          privacyNote: DYN_STRING,
          layout: { type: 'string', enum: ['inline', 'stacked'], description: 'Field arrangement.', default: 'inline' },
          action: ACTION,
        },
        ['id', 'component', 'title'],
      ),
      Gallery: component(
        'Gallery',
        'Image gallery with optional lightbox.',
        {
          layout: { type: 'string', enum: ['masonry', 'polaroid', 'carousel'], description: 'Gallery presentation.', default: 'masonry' },
          columns: { type: 'number', description: 'Column count (2–4).', default: 3 },
          lightbox: { type: 'boolean', description: 'Opens a lightbox on select.', default: true },
          items: bindableArray(
            objectShape(
              {
                id: { type: 'string' },
                src: { type: 'string' },
                alt: { type: 'string' },
                caption: { type: 'string' },
                tag: { type: 'string' },
              },
              ['id', 'src', 'alt'],
            ),
          ),
        },
        ['id', 'component', 'items'],
      ),
    },
  ),
);

const producer = createA2UIV091Producer();

export const MASON_CORE_EXAMPLE = {
  title: 'Core: settings form with a bound field and a submit action',
  messages: [
    producer.createSurface({
      surfaceId: 'settings',
      catalogId: MASON_CORE_CATALOG_ID,
      theme: { mode: 'dark', primaryColor: '#5e6ad2', radius: 'md' },
    }),
    producer.updateDataModel({ surfaceId: 'settings', path: '/form/email', value: '' }),
    producer.updateComponents({
      surfaceId: 'settings',
      components: [
        { id: 'root', component: 'Column', children: ['title', 'email-field', 'submit'] },
        { id: 'title', component: 'Text', text: 'Notification settings', variant: 'h3' },
        {
          id: 'email-field',
          component: 'TextField',
          label: 'Email address',
          placeholder: 'you@example.com',
          value: { path: '/form/email' },
        },
        {
          id: 'submit',
          component: 'Button',
          variant: 'primary',
          child: 'submit-label',
          action: { event: { name: 'save_settings', context: { email: { path: '/form/email' } } } },
        },
        { id: 'submit-label', component: 'Text', text: 'Save changes' },
      ],
    }),
  ],
};

export const MASON_DASHBOARD_EXAMPLE = {
  title: 'Dashboard: live KPIs, a chart and a templated list with agentState',
  messages: [
    producer.createSurface({
      surfaceId: 'ops',
      catalogId: MASON_DASHBOARD_CATALOG_ID,
      theme: { mode: 'dark' },
    }),
    producer.updateDataModel({ surfaceId: 'ops', path: '/kpi/revenue', value: 48200 }),
    producer.updateDataModel({
      surfaceId: 'ops',
      path: '/series',
      value: [
        {
          name: 'Requests',
          data: [
            { label: 'Mon', value: 120 },
            { label: 'Tue', value: 180 },
            { label: 'Wed', value: 150 },
          ],
        },
      ],
    }),
    producer.updateDataModel({
      surfaceId: 'ops',
      path: '/services',
      value: [
        { title: 'API', status: 'Healthy' },
        { title: 'Worker', status: 'Degraded' },
      ],
    }),
    producer.updateComponents({
      surfaceId: 'ops',
      components: [
        { id: 'root', component: 'Column', children: ['kpis', 'chart-card', 'services'] },
        { id: 'kpis', component: 'Row', children: ['revenue', 'uptime'] },
        {
          id: 'revenue',
          component: 'StatCard',
          label: 'Revenue',
          value: { path: '/kpi/revenue' },
          prefix: '$',
          trend: 'up',
          delta: '+12%',
          agentState: 'streaming',
        },
        { id: 'uptime', component: 'StatCard', label: 'Uptime', value: 99.98, suffix: '%', trend: 'neutral' },
        { id: 'chart-card', component: 'Card', child: 'trend-chart', agentState: 'updated' },
        { id: 'trend-chart', component: 'Chart', type: 'area', title: 'Requests', series: { path: '/series' } },
        { id: 'services', component: 'List', children: { componentId: 'service-card', path: '/services' } },
        { id: 'service-card', component: 'Card', child: 'service-body' },
        { id: 'service-body', component: 'Column', children: ['service-title', 'service-status'] },
        { id: 'service-title', component: 'Text', text: { path: 'title' }, variant: 'h4' },
        { id: 'service-status', component: 'Badge', text: { path: 'status' }, variant: 'accent' },
      ],
    }),
  ],
};

export const MASON_EDITORIAL_EXAMPLE = {
  title: 'Editorial: hero, metrics band and pricing with an action',
  messages: [
    producer.createSurface({
      surfaceId: 'landing',
      catalogId: MASON_EDITORIAL_CATALOG_ID,
      theme: { mode: 'light', primaryColor: '#30a46c', radius: 'lg' },
    }),
    producer.updateDataModel({
      surfaceId: 'landing',
      path: '/tiers',
      value: [
        { name: 'Starter', monthlyPrice: 0, features: ['1 project', 'Community support'] },
        { name: 'Pro', monthlyPrice: 24, highlighted: true, features: ['Unlimited projects', 'Priority support'] },
      ],
    }),
    producer.updateComponents({
      surfaceId: 'landing',
      components: [
        { id: 'root', component: 'Column', children: ['hero', 'metrics', 'pricing'] },
        {
          id: 'hero',
          component: 'Hero',
          eyebrow: 'New',
          headline: 'Ship agent-native interfaces',
          subheadline: 'Compose live A2UI surfaces from Mason components.',
          primaryLabel: 'Start free',
          action: { event: { name: 'start_trial', context: { plan: 'pro' } } },
        },
        {
          id: 'metrics',
          component: 'MetricsBand',
          items: [
            { label: 'Teams', value: 2400, suffix: '+' },
            { label: 'Surfaces', value: 18000, suffix: '+' },
          ],
        },
        {
          id: 'pricing',
          component: 'PricingTable',
          title: 'Simple pricing',
          currency: '$',
          tiers: { path: '/tiers' },
          action: { event: { name: 'select_tier', context: { plan: 'pro' } } },
        },
      ],
    }),
  ],
};

export const PACK_MAP = {
  core: {
    catalog: masonCoreCatalog,
    catalogId: MASON_CORE_CATALOG_ID,
    example: MASON_CORE_EXAMPLE,
  },
  dashboard: {
    catalog: masonDashboardCatalog,
    catalogId: MASON_DASHBOARD_CATALOG_ID,
    example: MASON_DASHBOARD_EXAMPLE,
  },
  editorial: {
    catalog: masonEditorialCatalog,
    catalogId: MASON_EDITORIAL_CATALOG_ID,
    example: MASON_EDITORIAL_EXAMPLE,
  },
};

export const PACK_NAMES = ['dashboard', 'core', 'editorial'];

/**
 * Generates an A2UI v0.9.1 system prompt for one Mason pack.
 * Throws if prompt generation fails or exceeds 24,000 characters.
 */
export function buildServerPrompt(pack = 'dashboard', options = {}) {
  const entry = PACK_MAP[pack] ?? PACK_MAP.dashboard;
  const mode = options.mode === 'edit' ? 'edit' : 'create';
  const result = generateA2UIV091Prompt({
    catalogs: [entry.catalog],
    examples: [entry.example],
    mode,
    ...(options.actions ? { actions: options.actions } : {}),
  });
  if (!result.ok) {
    throw new Error(`Failed to generate A2UI prompt (${result.error.code})`);
  }
  return result.value.text;
}

/**
 * Creates a server-side WeaverRuntime with Basic + all three Mason packs
 * for validating LLM-emitted A2UI envelopes before forwarding over SSE.
 */
export function createServerValidationRuntime() {
  const basic = createBasicCatalogV091Registration();
  const created = createWeaverRuntime({
    catalogs: [basic, masonCoreCatalog, masonDashboardCatalog, masonEditorialCatalog],
    safety: { maxResolvedInstances: 4000 },
  });
  if (!created.ok) {
    throw new Error(`Server validation runtime failed to start (${created.error.code})`);
  }
  return created.value;
}
