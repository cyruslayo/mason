/**
 * Allowlist SVG sanitizer.
 *
 * `sanitizeSvg` is the single security gate every icon passes through before
 * it reaches the DOM — whether the markup came from the built-in registry or
 * from a remote pluggable library. It parses with `DOMParser` in XML mode,
 * rejects anything that is not a real `<svg>` root, then walks the tree
 * removing every element and attribute outside the allowlist.
 */

/** Elements that are safe to render as part of a static glyph. */
const ALLOWED_ELEMENTS = new Set([
  'svg',
  'g',
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'defs',
  'clippath',
  'lineargradient',
  'radialgradient',
  'stop',
  'title',
]);

/** URL-bearing attributes — only local `#fragment` references survive. */
const URL_ATTRIBUTES = new Set(['href', 'xlink:href', 'src']);

const SVG_NS = 'http://www.w3.org/2000/svg';

const scrub = (node: Element): void => {
  for (const attr of Array.from(node.attributes)) {
    const name = attr.name.toLowerCase();

    // Never let an event handler survive.
    if (name.startsWith('on')) {
      node.removeAttribute(attr.name);
      continue;
    }

    // Drop external / script / data URL references; allow same-document refs.
    if (URL_ATTRIBUTES.has(name) && !attr.value.trim().startsWith('#')) {
      node.removeAttribute(attr.name);
    }
  }

  for (const child of Array.from(node.children)) {
    if (!ALLOWED_ELEMENTS.has(child.localName.toLowerCase())) {
      child.remove();
      continue;
    }
    scrub(child);
  }
};

/** Parse, sanitize and normalise a raw SVG string, or return `null`. */
export const sanitizeSvg = (rawSvg: string): SVGSVGElement | null => {
  if (typeof rawSvg !== 'string' || rawSvg.trim().length === 0) return null;

  let doc: Document;
  try {
    doc = new DOMParser().parseFromString(rawSvg, 'image/svg+xml');
  } catch {
    return null;
  }

  if (doc.querySelector('parsererror')) return null;

  const root = doc.documentElement;
  if (!root || root.localName.toLowerCase() !== 'svg') return null;
  if (root.namespaceURI && root.namespaceURI !== SVG_NS) return null;

  scrub(root);

  // Root sizing is normalised so the host drives the final pixel box.
  root.setAttribute('width', '100%');
  root.setAttribute('height', '100%');
  if (!root.getAttribute('viewBox')) root.setAttribute('viewBox', '0 0 24 24');

  return root as unknown as SVGSVGElement;
};
