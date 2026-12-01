import { TestBed } from '@angular/core/testing';
import { Loader } from './loader';

describe('Loader', () => {
  it('draws the three dots of the mark on the diagonal with staggered timing', async () => {
    const fixture = TestBed.createComponent(Loader);
    await fixture.whenStable();
    const svg = fixture.nativeElement as SVGSVGElement;
    const dots = [...svg.querySelectorAll('circle')];

    expect(svg.classList).toContain('al-loader');
    expect(svg.getAttribute('viewBox')).toBe('0 0 4 4');
    expect(dots.map((dot) => [dot.getAttribute('cx'), dot.getAttribute('cy')])).toEqual([
      ['1', '3'],
      ['2', '2'],
      ['3', '1'],
    ]);
    expect(dots.map((dot) => dot.style.animationDelay)).toEqual(['0s', '0.15s', '0.3s']);
  });

  it('is announced as a status with a default label and a configurable size', async () => {
    const fixture = TestBed.createComponent(Loader);
    fixture.componentRef.setInput('size', 40);
    await fixture.whenStable();
    const svg = fixture.nativeElement as SVGSVGElement;

    expect(svg.getAttribute('role')).toBe('status');
    expect(svg.getAttribute('aria-label')).toBe('Loading');
    expect(svg.getAttribute('width')).toBe('40');
  });

  it('can be decorative inside a region that already announces the wait', async () => {
    const fixture = TestBed.createComponent(Loader);
    fixture.componentRef.setInput('decorative', true);
    await fixture.whenStable();
    const svg = fixture.nativeElement as SVGSVGElement;

    expect(svg.getAttribute('role')).toBeNull();
    expect(svg.getAttribute('aria-label')).toBeNull();
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('accepts a custom label', async () => {
    const fixture = TestBed.createComponent(Loader);
    fixture.componentRef.setInput('label', 'Loading accounts');
    await fixture.whenStable();

    expect((fixture.nativeElement as SVGSVGElement).getAttribute('aria-label')).toBe(
      'Loading accounts',
    );
  });
});
