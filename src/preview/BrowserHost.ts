import type { ObsidianModalApi, ObsidianModalInstance } from '../hosts/types';

/**
 * Browser implementation of the small Obsidian Modal contract.
 * It exists only for the Vite laboratory; production receives tp.obsidian.
 */
export function createBrowserModalApi<TApp>(container: HTMLElement): ObsidianModalApi<TApp> {
  class BrowserModal implements ObsidianModalInstance {
    readonly modalEl = document.createElement('section');
    readonly contentEl = document.createElement('div');
    private overlayEl: HTMLDivElement | null = null;

    private readonly handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        this.close();
      }
    };

    constructor(_app: TApp) {
      this.modalEl.className = 'modal-panel';
      this.contentEl.className = 'modal-content';
      this.modalEl.append(this.contentEl);
    }

    open(): void {
      if (this.overlayEl) return;

      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.append(this.modalEl);
      container.append(overlay);
      this.overlayEl = overlay;

      document.addEventListener('keydown', this.handleKeyDown);
      this.onOpen();
    }

    close(): void {
      if (!this.overlayEl) return;

      document.removeEventListener('keydown', this.handleKeyDown);
      this.onClose();
      this.overlayEl.remove();
      this.overlayEl = null;
    }

    onOpen(): void {}
    onClose(): void {}
  }

  return { Modal: BrowserModal };
}
