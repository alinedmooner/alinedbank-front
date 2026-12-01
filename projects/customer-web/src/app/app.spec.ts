import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

async function render(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('App', () => {
  it('renders a skip link as the first focusable element, targeting the main landmark', async () => {
    const host = await render();
    const firstFocusable = host.querySelector('a[href], button, input, select, textarea');

    expect(firstFocusable?.getAttribute('href')).toBe('#main');
    expect(firstFocusable?.textContent?.trim()).toBe('Skip to content');
  });

  it('hosts the routed pages and a single toast region', async () => {
    const host = await render();

    expect(host.querySelector('router-outlet')).not.toBeNull();
    expect(host.querySelectorAll('ab-toast-region')).toHaveLength(1);
  });
});
