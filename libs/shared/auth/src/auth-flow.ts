import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

/** BFF endpoints that start and end a session; they live outside the `/api` contract. */
export interface AuthEndpoints {
  /** Page that starts the OAuth authorization code flow with the identity provider. */
  readonly loginUrl: string;
  /** Endpoint that ends the session (POST, with the XSRF header). */
  readonly logoutUrl: string;
  /** Page that starts registration at the identity provider (OIDC `prompt=create`). */
  readonly registerUrl: string;
}

/** Spring Security defaults for an `oauth2Login` BFF with a `keycloak` registration. */
export const AUTH_ENDPOINTS = new InjectionToken<AuthEndpoints>('AUTH_ENDPOINTS', {
  providedIn: 'root',
  factory: () => ({
    loginUrl: '/oauth2/authorization/keycloak',
    logoutUrl: '/logout',
    registerUrl: '/oauth2/authorization/keycloak?prompt=create',
  }),
});

/** Session storage key holding the page to open after the BFF redirects back. */
export const PENDING_RETURN_URL_KEY = 'ab.auth.returnUrl';

/**
 * How a session starts and ends. The production flow leaves the application for the BFF and
 * the identity provider; the development mock flow stays in the page.
 *
 * @pattern Strategy, selected through dependency injection.
 */
@Injectable({ providedIn: 'root', useFactory: () => new BffAuthFlow() })
export abstract class AuthFlow {
  /**
   * Starts signing in.
   *
   * @param returnUrl - Safe in-app path to open once signed in.
   * @returns Resolves when the customer is signed in without leaving the page; never resolves
   * when the page navigates away.
   */
  abstract start(returnUrl: string): Promise<void>;

  /**
   * Starts registration of a new customer, who comes back signed in.
   *
   * @returns Resolves when registered without leaving the page; never resolves when the page
   * navigates away.
   */
  abstract register(): Promise<void>;

  /**
   * Ends the session on the server.
   *
   * @returns Resolves once the session is ended.
   */
  abstract signOut(): Promise<void>;
}

/**
 * Production flow: a full-page navigation to the BFF's login endpoint, which runs the OAuth
 * authorization code flow with PKCE and comes back with a session cookie. The return path is
 * kept in session storage, because the BFF returns to the application root.
 */
export class BffAuthFlow extends AuthFlow {
  /** BFF endpoints. */
  private readonly endpoints = inject(AUTH_ENDPOINTS);

  /** Document of the application, for navigation and storage. */
  private readonly document = inject(DOCUMENT);

  /** HTTP client, for the logout request. */
  private readonly http = inject(HttpClient);

  /**
   * Remembers the return path and navigates to the BFF login page.
   *
   * @param returnUrl - Safe in-app path to open once signed in.
   * @returns A promise that never resolves: the page is unloading.
   */
  override start(returnUrl: string): Promise<void> {
    const view = this.document.defaultView;
    view?.sessionStorage.setItem(PENDING_RETURN_URL_KEY, returnUrl);
    view?.location.assign(this.endpoints.loginUrl);
    return new Promise<void>(() => undefined);
  }

  /**
   * Navigates to the identity provider's registration page through the BFF.
   *
   * @returns A promise that never resolves: the page is unloading.
   */
  override register(): Promise<void> {
    this.document.defaultView?.location.assign(this.endpoints.registerUrl);
    return new Promise<void>(() => undefined);
  }

  /**
   * Ends the BFF session.
   *
   * @returns Resolves once the BFF has ended the session.
   */
  override async signOut(): Promise<void> {
    await firstValueFrom(this.http.post(this.endpoints.logoutUrl, null));
  }
}
