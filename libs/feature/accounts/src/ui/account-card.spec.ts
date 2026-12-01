import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EVERYDAY } from '../testing/fixtures';
import { AccountCard } from './account-card';

async function render(account = EVERYDAY) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(AccountCard);
  fixture.componentRef.setInput('account', account);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('AccountCard', () => {
  it('links the whole card to the account', async () => {
    const card = await render();
    const link = card.querySelector('a[ab-card]') as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe('/accounts/acc_1');
    expect(link.classList).toContain('al-card--interactive');
  });

  it('names the account, its type and currency, and its masked number', async () => {
    const card = await render();

    expect(card.querySelector('.al-card__title')?.textContent?.trim()).toBe('Everyday');
    expect(card.querySelector('.al-card__eyebrow')?.textContent?.trim()).toBe(
      'Current account · EUR',
    );
    expect(card.querySelector('.al-card__meta')?.textContent?.trim()).toBe('•••• 1332');
  });

  it('shows the available balance prominently and the ledger balance as context', async () => {
    const card = await render();

    expect(card.querySelector('[data-test="available"]')?.textContent?.trim()).toBe('€2,300.75');
    expect(card.querySelector('[data-test="ledger"]')?.textContent).toContain('€2,450.75');
  });

  it('flags blocked accounts in words, not only colour', async () => {
    const card = await render({ ...EVERYDAY, status: 'blocked' });

    expect(card.querySelector('ab-badge')?.textContent?.trim()).toBe('Blocked');
  });

  it('shows no badge for active accounts', async () => {
    const card = await render();

    expect(card.querySelector('ab-badge')).toBeNull();
  });
});
