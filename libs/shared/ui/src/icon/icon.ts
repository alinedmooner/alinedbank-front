import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  Renderer2,
  computed,
  effect,
  inject,
  input,
  runInInjectionContext,
} from '@angular/core';
import type { IconNode } from 'lucide';
import { findIcon } from './icon-registry';

/** SVG namespace, required to create SVG child elements through the renderer. */
const SVG_NAMESPACE = 'svg';

/**
 * Lucide line icon drawn at the design system's 1.5px stroke in `currentColor`.
 *
 * Applied to an `<svg>` element so design system classes such as `al-icon--lead` sit on the
 * drawing itself. The icon must be registered with {@link provideIcons}. Child elements are
 * created with `Renderer2` from Lucide's data, never through `innerHTML`, which keeps the
 * component compatible with Trusted Types.
 *
 * Decorative by default (`aria-hidden`); pass `title` when the icon carries meaning on its own.
 *
 * @example
 * ```html
 * <svg ab-icon name="arrow-up-right" [size]="20"></svg>
 * ```
 */
@Component({
  selector: 'svg[ab-icon]',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'al-icon',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
    '[attr.stroke-width]': 'strokeWidth()',
    '[attr.data-icon]': 'name()',
    '[attr.aria-hidden]': 'title() ? null : "true"',
    '[attr.role]': 'title() ? "img" : null',
  },
})
export class Icon {
  /** Lucide kebab-case name, e.g. `arrow-right`, `check`, `x`. */
  readonly name = input.required<string>();

  /** Pixel size of the square icon: 12, 16, 20, 24 or 32 in the system. */
  readonly size = input(16);

  /** Stroke width; 1.5 is the system weight, 2 to 2.5 only for tiny check and close glyphs. */
  readonly strokeWidth = input(1.5);

  /** Accessible name; omit it for decorative icons. */
  readonly title = input<string | undefined>(undefined);

  /** The `<svg>` host element. */
  private readonly element = inject<ElementRef<SVGSVGElement>>(ElementRef).nativeElement;

  /** Renderer used to build the SVG children. */
  private readonly renderer = inject(Renderer2);

  /** Injector the registry lookup runs in. */
  private readonly injector = inject(Injector);

  /** Drawing of the current icon, or `undefined` when it is not registered. */
  private readonly node = computed(() =>
    runInInjectionContext(this.injector, () => findIcon(this.name())),
  );

  /** Redraws the SVG children whenever the icon or its title changes. */
  constructor() {
    effect(() => this.draw(this.node(), this.title()));
  }

  /**
   * Replaces the children of the host with the given drawing and optional title.
   *
   * @param node - Lucide drawing to render; nothing is drawn when undefined.
   * @param title - Accessible title to render as the first child.
   */
  private draw(node: IconNode | undefined, title: string | undefined): void {
    while (this.element.firstChild) {
      this.renderer.removeChild(this.element, this.element.firstChild);
    }
    if (title) {
      const titleElement = this.renderer.createElement('title', SVG_NAMESPACE) as SVGTitleElement;
      this.renderer.appendChild(titleElement, this.renderer.createText(title));
      this.renderer.appendChild(this.element, titleElement);
    }
    if (!node) {
      console.warn(`ab-icon: icon "${this.name()}" is not registered. Add it with provideIcons().`);
      return;
    }
    for (const [tag, attributes] of node) {
      const child = this.renderer.createElement(tag, SVG_NAMESPACE) as SVGElement;
      for (const [attribute, value] of Object.entries(attributes)) {
        if (value !== undefined) {
          this.renderer.setAttribute(child, attribute, String(value));
        }
      }
      this.renderer.appendChild(this.element, child);
    }
  }
}
