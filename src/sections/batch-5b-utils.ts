/**
 * Internal helpers shared by the Phase 5 Batch 5B sections. Not part of the
 * public component surface and never exported from the registration barrel.
 */

/** Parse a JSON attribute into an array of records, tolerating bad input. */
export const parseItems = <T extends object>(raw: string | null): T[] => {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is T =>
        typeof entry === 'object' && entry !== null && !Array.isArray(entry),
    );
  } catch {
    return [];
  }
};

/** Finite number or a fallback. */
export const toNumber = (value: unknown, fallback = 0): number => {
  const parsed = typeof value === 'string' ? Number(value) : (value as number);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/** True when the node list carries any element or non-empty text. */
export const hasContent = (slot: HTMLSlotElement): boolean =>
  slot
    .assignedNodes({ flatten: true })
    .some((node) => node.nodeType === 1 || (node.textContent ?? '').trim().length > 0);

/** Guard `composedPath()` entries before calling `contains()` (house rule 4). */
export const pathContains = (event: Event, node: Node): boolean =>
  event
    .composedPath()
    .some((entry) => entry instanceof Node && (entry === node || node.contains(entry)));
