/** Messages keyed by their custom id, as in Angular's JSON translation format. */
export type Messages = Readonly<Record<string, string>>;

/** Problems found in one translation file. */
export interface TranslationReport {
  /** Ids extracted from the code that have no (or an empty) translation. */
  readonly missing: readonly string[];
  /** Ids translated but no longer used in the code. */
  readonly stale: readonly string[];
  /** Ids whose translation does not keep the source placeholders. */
  readonly placeholderMismatches: readonly string[];
}

/** Angular placeholders such as `{$INTERPOLATION}` or `{$START_TAG_STRONG}`. */
const PLACEHOLDER = /\{\$[A-Z0-9_]+\}/g;

/**
 * Lists the placeholders of a message, sorted, so translations may reorder them.
 *
 * @param message - Source or translated message.
 * @returns The placeholders in alphabetical order.
 */
export function placeholders(message: string): string[] {
  return (message.match(PLACEHOLDER) ?? []).toSorted();
}

/**
 * Compares a translation with the messages extracted from the code.
 *
 * @param source - Extracted messages (source locale).
 * @param target - Translated messages of one locale.
 * @returns Missing, stale and placeholder-mismatched ids, each sorted.
 */
export function compareTranslations(source: Messages, target: Messages): TranslationReport {
  const missing: string[] = [];
  const placeholderMismatches: string[] = [];
  for (const [id, message] of Object.entries(source)) {
    const translation = target[id];
    if (translation === undefined || translation.trim() === '') {
      missing.push(id);
    } else if (placeholders(message).join() !== placeholders(translation).join()) {
      placeholderMismatches.push(id);
    }
  }
  const stale = Object.keys(target).filter((id) => !(id in source));
  return {
    missing: missing.toSorted(),
    stale: stale.toSorted(),
    placeholderMismatches: placeholderMismatches.toSorted(),
  };
}
