import { TestBed } from '@angular/core/testing';
import { DETAILS } from '../testing/fixtures';
import { ReviewStep } from './review-step';

describe('ReviewStep', () => {
  it('summarises the application and submits it', async () => {
    const fixture = TestBed.createComponent(ReviewStep);
    fixture.componentRef.setInput('details', DETAILS);
    let submitted = 0;
    fixture.componentInstance.submitApplication.subscribe(() => submitted++);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const values = [...root.querySelectorAll('dd')].map((value) => value.textContent?.trim());

    expect(values).toContain('Nuria Gómez');
    expect(values).toContain('48151623L');
    expect(values).toContain('Calle Mayor 1, 28013 Madrid');
    (root.querySelector('[data-test="submit"]') as HTMLButtonElement).click();
    expect(submitted).toBe(1);
  });
});
