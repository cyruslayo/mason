import { defineElements } from './registry';
import { ATOM_ELEMENTS } from './entries/atoms';
import { MOLECULE_ELEMENTS } from './entries/molecules';
import { ORGANISM_ELEMENTS } from './entries/organisms';
import { SECTION_ELEMENTS } from './entries/sections';

export * from './entries/kinetic';
export * from './entries/icons';
export * from './entries/atoms';
export * from './entries/molecules';
export * from './entries/organisms';
export * from './entries/sections';

export const ELEMENTS: ReadonlyArray<readonly [string, CustomElementConstructor]> = [
  ...ATOM_ELEMENTS,
  ...MOLECULE_ELEMENTS,
  ...ORGANISM_ELEMENTS,
  ...SECTION_ELEMENTS,
];

/**
 * Idempotent registration so Vite HMR reloads never throw
 * "the name has already been used with this registry".
 */
export const registerCustomElements = (): void => {
  defineElements(ELEMENTS);
};

/** Canonical alias for {@link registerCustomElements}. */
export const registerAll = registerCustomElements;

registerCustomElements();
