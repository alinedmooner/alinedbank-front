/** A validation error as exposed by Angular Signal Forms. */
export interface FieldError {
  /** Human-readable message configured on the validator. */
  readonly message?: string;
}

/**
 * The part of a Signal Forms field state the {@link Field} component reads.
 *
 * Structural on purpose: any `FieldTree` from `@angular/forms/signals` satisfies it, whatever its
 * value type, without coupling the UI library to the forms package's generics.
 */
export type FieldStateSource = () => {
  /** Current validation errors. */
  errors(): readonly FieldError[];
  /** Whether the field currently fails validation. */
  invalid(): boolean;
  /** Whether the user has interacted with the field and left it. */
  touched(): boolean;
};
