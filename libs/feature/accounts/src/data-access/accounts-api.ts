import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { ApiComponents } from '@ab/shared/data-access';
import { API_BASE_URL } from '@ab/shared/data-access';
import { firstValueFrom } from 'rxjs';
import type { AccountDetail, AccountList, TransactionPage, TransactionQuery } from './account';
import { toAccountDetail, toAccountList, toTransactionPage } from './account-adapters';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/**
 * Client of the accounts endpoints (`/accounts`, `/accounts/{id}`,
 * `/accounts/{id}/transactions`). Returns feature models; failures reject with `ApiError`.
 */
@Injectable({ providedIn: 'root' })
export class AccountsApi {
  /** HTTP client configured by `provideApi()`. */
  private readonly http = inject(HttpClient);

  /** Base path of the API. */
  private readonly baseUrl = inject(API_BASE_URL);

  /**
   * Lists the customer's accounts.
   *
   * @returns Accounts and per-currency totals.
   */
  async list(): Promise<AccountList> {
    return toAccountList(
      await firstValueFrom(this.http.get<Schemas['AccountList']>(`${this.baseUrl}/accounts`)),
    );
  }

  /**
   * Reads one account.
   *
   * @param id - Account identifier.
   * @returns The account with its product details.
   */
  async get(id: string): Promise<AccountDetail> {
    return toAccountDetail(
      await firstValueFrom(
        this.http.get<Schemas['Account']>(`${this.baseUrl}/accounts/${encodeURIComponent(id)}`),
      ),
    );
  }

  /**
   * Reads a page of an account's transactions.
   *
   * @param id - Account identifier.
   * @param query - Cursor, page size and filters; empty values are not sent.
   * @returns A page of transactions.
   */
  async transactions(id: string, query: TransactionQuery = {}): Promise<TransactionPage> {
    let params = new HttpParams();
    const text = query.q?.trim();
    const entries: [string, string | number | null | undefined][] = [
      ['cursor', query.cursor],
      ['limit', query.limit],
      ['from', query.from],
      ['to', query.to],
      ['direction', query.direction?.toUpperCase()],
      ['q', text],
    ];
    for (const [key, value] of entries) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value);
      }
    }
    return toTransactionPage(
      await firstValueFrom(
        this.http.get<Schemas['TransactionPage']>(
          `${this.baseUrl}/accounts/${encodeURIComponent(id)}/transactions`,
          { params },
        ),
      ),
    );
  }
}
