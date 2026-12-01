import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { ApiComponents } from '@ab/shared/data-access';
import { API_BASE_URL } from '@ab/shared/data-access';
import { firstValueFrom } from 'rxjs';
import type {
  ConsentsChoice,
  OnboardingState,
  PersonalDetailsForm,
  VerificationSession,
} from './onboarding';
import { toOnboarding, toPersonalDetailsDto } from './onboarding-adapters';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/**
 * Client of the onboarding endpoints. Returns feature models; failures reject with `ApiError`
 * (field errors for 422).
 */
@Injectable({ providedIn: 'root' })
export class OnboardingApi {
  /** HTTP client configured by `provideApi()`. */
  private readonly http = inject(HttpClient);

  /** Base path of the onboarding endpoints. */
  private readonly url = `${inject(API_BASE_URL)}/onboarding`;

  /**
   * Reads the onboarding state.
   *
   * @returns The state.
   */
  async get(): Promise<OnboardingState> {
    return toOnboarding(await firstValueFrom(this.http.get<Schemas['Onboarding']>(this.url)));
  }

  /**
   * Saves the personal details.
   *
   * @param form - Personal details as edited.
   * @returns The updated state.
   */
  async savePersonalDetails(form: PersonalDetailsForm): Promise<OnboardingState> {
    return toOnboarding(
      await firstValueFrom(
        this.http.put<Schemas['Onboarding']>(
          `${this.url}/personal-details`,
          toPersonalDetailsDto(form),
        ),
      ),
    );
  }

  /**
   * Starts identity verification with the KYC provider.
   *
   * @returns The verification and where to complete it.
   */
  async startIdentityVerification(): Promise<VerificationSession> {
    const dto = await firstValueFrom(
      this.http.post<Schemas['IdentityVerificationSession']>(
        `${this.url}/identity-verification`,
        null,
      ),
    );
    return { id: dto.id, providerUrl: dto.providerUrl ?? null };
  }

  /**
   * Records the accepted document versions and the marketing choice.
   *
   * @param choice - Consents.
   * @returns The updated state.
   */
  async saveConsents(choice: ConsentsChoice): Promise<OnboardingState> {
    return toOnboarding(
      await firstValueFrom(this.http.put<Schemas['Onboarding']>(`${this.url}/consents`, choice)),
    );
  }

  /**
   * Submits the application for review.
   *
   * @returns The updated state.
   */
  async submit(): Promise<OnboardingState> {
    return toOnboarding(
      await firstValueFrom(this.http.post<Schemas['Onboarding']>(`${this.url}/submit`, null)),
    );
  }
}
