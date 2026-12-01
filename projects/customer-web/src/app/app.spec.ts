import { TestBed } from '@angular/core/testing';
import { App } from './app';

async function render(): Promise<HTMLElement> {
  await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('App', () => {
  it('creates the root component', async () => {
    const host = await render();
    expect(host).toBeTruthy();
  });

  it('renders a skip link as the first focusable element, targeting the main landmark', async () => {
    const host = await render();
    const firstFocusable = host.querySelector('a[href], button, input, select, textarea');

    expect(firstFocusable?.tagName).toBe('A');
    expect(firstFocusable?.getAttribute('href')).toBe('#main');
    expect(firstFocusable?.textContent?.trim()).toBe('Skip to content');
  });

  it('renders a programmatically focusable main landmark that hosts the router outlet', async () => {
    const host = await render();
    const main = host.querySelector('main');

    expect(main?.id).toBe('main');
    expect(main?.getAttribute('tabindex')).toBe('-1');
    expect(main?.querySelector('router-outlet')).not.toBeNull();
  });
});
