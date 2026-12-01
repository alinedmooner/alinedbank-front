import { TestBed } from '@angular/core/testing';
import { Logo } from './logo';
import { LogoMark } from './logo-mark';

describe('LogoMark', () => {
  it('draws three dots on the diagonal inside the 4×4 frame, decoratively', async () => {
    const fixture = TestBed.createComponent(LogoMark);
    await fixture.whenStable();
    const svg = fixture.nativeElement as SVGSVGElement;

    expect(svg.classList).toContain('al-logo__mark');
    expect(svg.getAttribute('viewBox')).toBe('0 0 4 4');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(
      [...svg.querySelectorAll('circle')].map((dot) => [
        dot.getAttribute('cx'),
        dot.getAttribute('cy'),
      ]),
    ).toEqual([
      ['1', '3'],
      ['2', '2'],
      ['3', '1'],
    ]);
  });
});

describe('Logo', () => {
  it('renders the lockup with the bank wordmark and an accessible name', async () => {
    const fixture = TestBed.createComponent(Logo);
    await fixture.whenStable();
    const logo = fixture.nativeElement as HTMLElement;

    expect(logo.classList).toContain('al-logo');
    expect(logo.getAttribute('role')).toBe('img');
    expect(logo.getAttribute('aria-label')).toBe('AlinedBank');
    expect(logo.querySelector('.al-logo__mark')).not.toBeNull();
    expect(logo.querySelector('.al-logo__word')?.textContent?.trim()).toBe('alined bank');
    expect(logo.querySelector('.al-logo__word b')?.textContent).toBe('alined');
  });

  it('scales the wordmark and gap from the mark size', async () => {
    const fixture = TestBed.createComponent(Logo);
    fixture.componentRef.setInput('size', 40);
    await fixture.whenStable();
    const logo = fixture.nativeElement as HTMLElement;

    expect(logo.style.getPropertyValue('--logo-fs')).toBe('29px');
    expect(logo.style.getPropertyValue('--logo-gap')).toBe('12px');
  });

  it('can show only the mark', async () => {
    const fixture = TestBed.createComponent(Logo);
    fixture.componentRef.setInput('variant', 'mark');
    await fixture.whenStable();
    const logo = fixture.nativeElement as HTMLElement;

    expect(logo.querySelector('.al-logo__word')).toBeNull();
    expect(logo.querySelector('.al-logo__mark')).not.toBeNull();
  });
});
