import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

/** Heading level of the section title. */
export type SectionLevel = 2 | 3;

/** Vertical rhythm of the section: 64, 96 or 128px. */
export type SectionSize = 'sm' | 'md' | 'lg';

/** Counter that makes generated title ids unique on the page. */
let nextId = 0;

/**
 * Action slot of a {@link SectionHeader}, aligned to the right of the title (typically a link
 * button such as "All accounts").
 */
@Component({
  selector: 'ab-section-action',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'al-section__action' },
})
export class SectionAction {}

/**
 * The design system's structural signature: a hairline rule spanning the container, a mono
 * index and label on the left, then the title, description and content of the section.
 *
 * The section is labelled by its title (`aria-labelledby`), so it appears as a named region to
 * assistive technology.
 *
 * @example
 * ```html
 * <section ab-section index="01" label="Accounts" heading="Your accounts">
 *   …
 *   <ab-section-action><a ab-button variant="link" routerLink="/accounts">All accounts</a></ab-section-action>
 * </section>
 * ```
 */
@Component({
  selector: 'section[ab-section]',
  templateUrl: './section-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.aria-labelledby]': 'heading() ? titleId : null',
  },
})
export class SectionHeader {
  /** Mono index, e.g. `01`. */
  readonly index = input<string | undefined>(undefined);

  /** Short label next to the index, e.g. `Accounts`. */
  readonly label = input<string | undefined>(undefined);

  /** Section title; every section the user came for has one. */
  readonly heading = input<string | undefined>(undefined);

  /** One supporting sentence under the title. */
  readonly description = input<string | undefined>(undefined);

  /** Heading level of the title; defaults to 2 (pages have one `h1`). */
  readonly level = input<SectionLevel>(2);

  /** Vertical rhythm; defaults to `md`. */
  readonly size = input<SectionSize>('md');

  /** Draws the rule as a hairline instead of the strong rule. */
  readonly hairline = input(false, { transform: booleanAttribute });

  /** Id of the title element. */
  protected readonly titleId = `ab-section-title-${nextId++}`;

  /** Whether the index column is drawn. */
  protected readonly hasIndex = computed(() => Boolean(this.index() || this.label()));

  /** Design system classes for the current inputs. */
  protected readonly classes = computed(() =>
    [
      'al-section',
      this.size() === 'md' ? null : `al-section--${this.size()}`,
      this.hairline() ? 'al-section--hairline' : null,
    ]
      .filter(Boolean)
      .join(' '),
  );
}
