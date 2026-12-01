import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { Dialog, DialogFooter } from './dialog';
import { DialogService, injectDialogRef } from './dialog-service';

@Component({
  imports: [Dialog, DialogFooter],
  template: `
    <ab-dialog heading="Freeze card" description="You can unfreeze it at any time." size="sm">
      <p>Card ending 4242.</p>
      <ab-dialog-footer>
        <button type="button" class="confirm" (click)="ref.close(true)">Freeze</button>
      </ab-dialog-footer>
    </ab-dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FreezeCardDialog {
  readonly ref = injectDialogRef<boolean>();
}

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Opener {
  readonly dialogs = inject(DialogService);
}

async function open(options: { closeOnBackdrop?: boolean } = {}) {
  const fixture = TestBed.createComponent(Opener);
  const ref = fixture.componentInstance.dialogs.open<boolean>(FreezeCardDialog, options);
  await fixture.whenStable();
  const container = document.querySelector('[role="dialog"]') as HTMLElement;
  const panel = document.querySelector('ab-dialog') as HTMLElement;
  return { fixture, ref, container, panel };
}

describe('Dialog', () => {
  afterEach(() => {
    TestBed.inject(DialogService).closeAll();
  });

  it('opens a modal dialog labelled and described by its heading', async () => {
    const { container, panel } = await open();
    const title = panel.querySelector('.al-dialog__title') as HTMLElement;
    const description = panel.querySelector('.al-dialog__desc') as HTMLElement;

    expect(container.getAttribute('aria-modal')).toBe('true');
    expect(title.textContent?.trim()).toBe('Freeze card');
    expect(container.getAttribute('aria-labelledby')).toBe(title.id);
    expect(container.getAttribute('aria-describedby')).toBe(description.id);
  });

  it('renders the design system panel with body, footer and size', async () => {
    const { panel } = await open();

    expect(panel.classList).toContain('al-dialog');
    expect(panel.classList).toContain('al-dialog--sm');
    expect(panel.querySelector('.al-dialog__body p')?.textContent).toBe('Card ending 4242.');
    expect(panel.querySelector('ab-dialog-footer')?.classList).toContain('al-dialog__foot');
  });

  it('dims the page with the design system overlay', async () => {
    await open();

    expect(document.querySelector('.cdk-overlay-backdrop')?.classList).toContain(
      'al-dialog__overlay',
    );
  });

  it('closes with a result from inside the dialog', async () => {
    const { ref, panel, fixture } = await open();
    const closed = firstValueFrom(ref.closed);

    (panel.querySelector('.confirm') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(await closed).toBe(true);
    expect(document.querySelector('ab-dialog')).toBeNull();
  });

  it('closes without a result from the labelled close button', async () => {
    const { ref, panel } = await open();
    const closed = firstValueFrom(ref.closed);
    const close = panel.querySelector('.al-dialog__head button') as HTMLButtonElement;

    expect(close.getAttribute('aria-label')).toBe('Close');
    close.click();

    expect(await closed).toBeUndefined();
  });

  it('closes on Escape', async () => {
    const { ref, container } = await open();
    const closed = firstValueFrom(ref.closed);

    container.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
    );

    expect(await closed).toBeUndefined();
  });

  it('can keep the dialog open on backdrop clicks', async () => {
    const { fixture } = await open({ closeOnBackdrop: false });

    (document.querySelector('.cdk-overlay-backdrop') as HTMLElement).click();
    await fixture.whenStable();

    expect(document.querySelector('ab-dialog')).not.toBeNull();
  });
});
