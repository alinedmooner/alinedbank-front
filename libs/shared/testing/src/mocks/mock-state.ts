/** Session storage key telling the mock API that the demo customer is signed in. */
const SIGNED_IN_KEY = 'ab.mock.signedIn';

/** Fallback when there is no session storage (Node tests). */
let signedInFallback = false;

/**
 * Session storage of the page, when there is one.
 *
 * @returns The storage, or `undefined` outside a browser.
 */
function storage(): Storage | undefined {
  return typeof sessionStorage === 'undefined' ? undefined : sessionStorage;
}

/**
 * Sign-in state of the mock API, kept per browser tab so a reload keeps the demo customer
 * signed in, like a real session cookie would.
 */
export const mockSession = {
  /**
   * Whether the demo customer is signed in.
   *
   * @returns The mock sign-in state.
   */
  isSignedIn(): boolean {
    const store = storage();
    return store ? store.getItem(SIGNED_IN_KEY) === 'true' : signedInFallback;
  },
  /** Signs the demo customer in. */
  signIn(): void {
    signedInFallback = true;
    storage()?.setItem(SIGNED_IN_KEY, 'true');
  },
  /** Signs the demo customer out. */
  signOut(): void {
    signedInFallback = false;
    storage()?.removeItem(SIGNED_IN_KEY);
  },
};
