import { TestBed } from '@angular/core/testing';
import type { ConsentsChoice } from '../data-access/onboarding';
import { FRESH } from '../testing/fixtures';
import { ConsentsStep } from './consents-step';

async function render() {
  const fixture = TestBed.createComponent(ConsentsStep);
  fixture.componentRef.setInput('documents', FRESH.requiredDocuments);
  const saved: ConsentsChoice[] = [];
  fixture.componentInstance.save.subscribe((choice) => saved.push(choice));
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const box = (index: number) =>
    root.querySelectorAll('input[type="checkbox"]')[index] as HTMLInputElement;
  const submit = async () => {
    (root.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  return { fixture, root, box, submit, saved };
}

describe('ConsentsStep', () => {
  it('links each legal document and leaves marketing off', async () => {
    const { root, box } = await render();

    expect(root.querySelector('a[href="/legal/terms"]')).not.toBeNull();
    expect(root.querySelector('a[href="/legal/privacy"]')).not.toBeNull();
    expect(box(2).checked).toBe(false);
  });

  it('requires the terms and the privacy notice', async () => {
    const { root, submit, saved } = await render();

    await submit();

    expect(saved).toEqual([]);
    expect(root.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Accept the terms and the privacy notice to continue.',
    );
  });

  it('records the versions shown and the marketing choice', async () => {
    const { box, submit, saved, fixture } = await render();

    box(0).click();
    box(1).click();
    await fixture.whenStable();
    await submit();

    expect(saved).toEqual([
      { termsVersion: '2026-11', privacyVersion: '2026-11', marketing: false },
    ]);
  });
});
