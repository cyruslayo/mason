/**
 * Shared idempotent custom-element registration helper.
 *
 * Overlapping transitive registrations across subpath entries (`mason/atoms`,
 * `mason/dashboard`, `mason/weaver`, etc.) are always safe and SSR-guarded.
 */
export const defineElements = (
  entries: ReadonlyArray<readonly [string, CustomElementConstructor]>,
): void => {
  if (typeof customElements === 'undefined') return;
  for (const [tag, ctor] of entries) {
    if (!customElements.get(tag)) {
      customElements.define(tag, ctor);
    }
  }
};
