/** Where the application goes when there is no safe page to return to. */
const HOME = '/';

/**
 * Validates a page to return to after signing in, so a crafted link cannot send the customer to
 * another site (open redirect). Only same-application absolute paths are accepted.
 *
 * @param value - Candidate path, typically from a `returnUrl` query parameter.
 * @returns The path when it is safe, otherwise `/`.
 */
export function safeReturnUrl(value: string | null | undefined): string {
  if (!value?.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return HOME;
  }
  return value;
}
