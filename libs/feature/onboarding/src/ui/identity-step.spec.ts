import { TestBed } from '@angular/core/testing';
import type { IdentityVerificationStatus } from '../data-access/onboarding';
import { IdentityStep } from './identity-step';

async function render(status: IdentityVerificationStatus) {
  const fixture = TestBed.createComponent(IdentityStep);
  fixture.componentRef.setInput('status', status);
  let started = 0;
  fixture.componentInstance.start.subscribe(() => started++);
  await fixture.whenStable();
  return { root: fixture.nativeElement as HTMLElement, started: () => started };
}

describe('IdentityStep', () => {
  it('explains the check and starts it', async () => {
    const { root, started } = await render('not-started');

    expect(root.querySelector('h2')?.textContent?.trim()).toBe('Verify your identity');
    (root.querySelector('button') as HTMLButtonElement).click();
    expect(started()).toBe(1);
  });

  it('shows progress while the provider checks', async () => {
    const { root } = await render('in-progress');

    expect(root.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(root.querySelector('[role="status"]')?.textContent).toContain('Checking your identity');
    expect(root.querySelector('button')).toBeNull();
  });
});
