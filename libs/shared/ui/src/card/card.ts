import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { Icon } from '../icon/icon';

/** Inner padding of a card: 0, 16, 24 or 32px. */
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

/**
 * Media slot of a {@link Card}: an image, video or chart shown at 16:10 above the body.
 *
 * @example
 * ```html
 * <ab-card-media><img ngSrc="card.png" width="320" height="200" alt="" /></ab-card-media>
 * ```
 */
@Component({
  selector: 'ab-card-media',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'al-card__media' },
})
export class CardMedia {}

/**
 * Footer slot of a {@link Card}: a separate row under a hairline, typically for actions.
 */
@Component({
  selector: 'ab-card-footer',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'al-card__footer' },
})
export class CardFooter {}

/**
 * Hairline card of the design system: paper surface, 1px hairline, 12px radius, no shadow.
 *
 * Applied to the element that fits the content: `article`/`section`/`div` for static cards,
 * `a` when the whole card is a link, `button` when it triggers an action. Links and buttons
 * are interactive automatically (the hairline turns ink on hover).
 *
 * Compose it with `eyebrow`, `heading`, `description` and `meta`, free projected content, and the
 * {@link CardMedia} and {@link CardFooter} slots.
 *
 * @pattern Compound component with named slots.
 * @example
 * ```html
 * <a ab-card routerLink="/accounts/1" eyebrow="Current account · EUR" heading="Everyday" [arrow]="true">
 *   <p class="al-mono">1.250,00 €</p>
 * </a>
 * ```
 */
@Component({
  selector:
    'article[ab-card], section[ab-card], div[ab-card], li[ab-card], a[ab-card], button[ab-card]',
  imports: [Icon],
  templateUrl: './card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class Card {
  /** Mono uppercase label above the title (account type, currency, category). */
  readonly eyebrow = input<string | undefined>(undefined);

  /** Title of the card, 22px medium. Named `heading` to avoid the native `title` attribute. */
  readonly heading = input<string | undefined>(undefined);

  /** Secondary description under the title. */
  readonly description = input<string | undefined>(undefined);

  /** Mono line pinned to the bottom of the body (dates, references). */
  readonly meta = input<string | undefined>(undefined);

  /** Draws the brand arrow (`arrow-up-right`) in the top-right corner of linked cards. */
  readonly arrow = input(false, { transform: booleanAttribute });

  /** Forces the interactive hover style on a non-link host. */
  readonly interactive = input(false, { transform: booleanAttribute });

  /** Inner padding; defaults to `md` (24px). */
  readonly padding = input<CardPadding>('md');

  /** Removes border and radius, for cards inside a bordered grid. */
  readonly flush = input(false, { transform: booleanAttribute });

  /** Tag name of the host, used to infer interactivity. */
  private readonly tagName = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName;

  /** Whether the hover style applies. */
  private readonly isInteractive = computed(
    () => this.interactive() || this.tagName === 'A' || this.tagName === 'BUTTON',
  );

  /** Whether the head row (eyebrow and arrow) is drawn. */
  protected readonly hasHead = computed(() => Boolean(this.eyebrow()) || this.arrow());

  /** Design system classes for the current inputs. */
  protected readonly classes = computed(() =>
    [
      'al-card',
      this.isInteractive() ? 'al-card--interactive' : null,
      this.padding() === 'md' ? null : `al-card--pad-${this.padding()}`,
      this.flush() ? 'al-card--flush' : null,
    ]
      .filter(Boolean)
      .join(' '),
  );
}
