import { TestBed } from '@angular/core/testing';
import { Logo } from './logo';
import { LogoMark } from './logo-mark';

const bottom = (bar: Element) => Number(bar.getAttribute('y')) + Number(bar.getAttribute('height'));

describe('LogoMark', () => {
  it('draws the AlinedBank mark: three bars on one baseline rising to the right, decoratively', async () => {
    const fixture = TestBed.createComponent(LogoMark);
    await fixture.whenStable();
    const svg = fixture.nativeElement as SVGSVGElement;
    const bars = [...svg.querySelectorAll('rect')];

    expect(svg.classList).toContain('al-logo__mark');
    expect(svg.getAttribute('viewBox')).toBe('0 0 4 4');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.querySelectorAll('circle')).toHaveLength(0);
    expect(bars).toHaveLength(3);
    expect(new Set(bars.map(bottom))).toEqual(new Set([3.5]));
    const heights = bars.map((bar) => Number(bar.getAttribute('height')));
    expect(heights.toSorted((a, b) => a - b)).toEqual(heights);
    expect(heights[0]).toBeLessThan(heights[2] ?? 0);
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
    expect(logo.querySelector('.al-logo__word')?.textContent?.trim()).toBe('alinedbank');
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
