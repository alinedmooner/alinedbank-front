import type { EnvironmentProviders } from '@angular/core';
import { InjectionToken, inject, makeEnvironmentProviders } from '@angular/core';
import type { IconNode } from 'lucide';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Minus,
  TriangleAlert,
  X,
} from 'lucide';

/** Icons keyed by their Lucide export name, e.g. `{ ArrowUpRight, Check }`. */
export type IconSet = Readonly<Record<string, IconNode>>;

/**
 * Icons the library's own components draw (checkbox tick, select chevron, close, toast tones,
 * the brand arrows). Always available, so components work without the application registering them.
 */
export const CORE_ICONS: IconSet = {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Minus,
  TriangleAlert,
  X,
};

/**
 * Icons registered by each injector, merged on lookup.
 *
 * Applications and features register only the icons they use with {@link provideIcons}, so the
 * bundle stays small (Lucide ships thousands of icons).
 */
export const ICON_SETS = new InjectionToken<readonly IconSet[]>('ICON_SETS');

/**
 * Converts a kebab-case Lucide name to its PascalCase export name.
 *
 * @param name - Kebab-case name such as `arrow-up-right`.
 * @returns The export name, such as `ArrowUpRight`.
 */
export function toIconExportName(name: string): string {
  return name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

/**
 * Registers Lucide icons for the components below this injector.
 *
 * @param icons - Lucide icon nodes keyed by export name, typically `import { X } from 'lucide'`.
 * @returns Environment providers adding the set to {@link ICON_SETS}.
 * @pattern Provider factory with a multi-provider token (registry pattern).
 * @example
 * ```ts
 * import { ArrowUpRight, Check } from 'lucide';
 * providers: [provideIcons({ ArrowUpRight, Check })]
 * ```
 */
export function provideIcons(icons: IconSet): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: ICON_SETS, useValue: icons, multi: true }]);
}

/**
 * Looks up the drawing of an icon in every registered set.
 *
 * Must run in an injection context.
 *
 * @param name - Kebab-case Lucide name.
 * @returns The icon node, or `undefined` when neither a registered set nor the core set has it.
 */
export function findIcon(name: string): IconNode | undefined {
  const exportName = toIconExportName(name);
  const sets = inject(ICON_SETS, { optional: true }) ?? [];
  for (const set of sets) {
    const icon = set[exportName];
    if (icon) {
      return icon;
    }
  }
  return CORE_ICONS[exportName];
}
