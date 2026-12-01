import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { ApiComponents } from '@ab/shared/data-access';
import { API_BASE_URL } from '@ab/shared/data-access';
import { firstValueFrom } from 'rxjs';
import type { Beneficiary, BeneficiaryDraft } from './payment';
import { toBeneficiary, toIdentifierDto } from './payment-adapters';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/** Client of the beneficiary endpoints. */
@Injectable({ providedIn: 'root' })
export class BeneficiariesApi {
  /** HTTP client configured by `provideApi()`. */
  private readonly http = inject(HttpClient);

  /** Base path of the beneficiary endpoints. */
  private readonly url = `${inject(API_BASE_URL)}/beneficiaries`;

  /**
   * Lists saved beneficiaries.
   *
   * @returns Beneficiaries by name.
   */
  async list(): Promise<Beneficiary[]> {
    const body = await firstValueFrom(this.http.get<Schemas['BeneficiaryList']>(this.url));
    return body.items.map(toBeneficiary);
  }

  /**
   * Saves a beneficiary.
   *
   * @param draft - Name and account.
   * @returns The saved beneficiary.
   */
  async create(draft: BeneficiaryDraft): Promise<Beneficiary> {
    return toBeneficiary(
      await firstValueFrom(
        this.http.post<Schemas['Beneficiary']>(this.url, {
          name: draft.name.trim(),
          identifier: toIdentifierDto(draft.identifier),
        }),
      ),
    );
  }

  /**
   * Deletes a beneficiary.
   *
   * @param id - Beneficiary identifier.
   * @returns Resolves once deleted.
   */
  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.url}/${encodeURIComponent(id)}`));
  }
}
