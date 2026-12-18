import { createElement, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import baseStyles from '../styles/index.css?inline';
import hostStyles from '../styles/obsidian-host.css?inline';
import type { ModalViewProps } from '../types/modal';
import type {
  ObsidianModalContext,
  ObsidianModalSize,
  OpenObsidianModalOptions,
} from './types';

const STYLE_ELEMENT_ID = 'obsidian-react-modals-styles';

const SIZE_CLASS: Record<ObsidianModalSize, string> = {
  small: 'orm-obsidian-modal--small',
  medium: 'orm-obsidian-modal--medium',
  large: 'orm-obsidian-modal--large',
};

function getClassTokens(className?: string): string[] {
  return className?.split(/\s+/).filter(Boolean) ?? [];
}

function ensureStyles(includeBaseStyles: boolean): void {
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const styleElement = document.createElement('style');
  styleElement.id = STYLE_ELEMENT_ID;
  styleElement.dataset.owner = 'obsidian-react-modals';
  styleElement.textContent = `${includeBaseStyles ? `${baseStyles}\n` : ''}${hostStyles}`;
  document.head.append(styleElement);
}

/**
 * Opens a React view inside Obsidian's native Modal and resolves with the
 * confirmed value. Closing the native modal by its close button or Escape
 * resolves to null.
 *
 * The view is shared with BrowserHost: only the host lifecycle changes.
 */
export function openObsidianModal<TApp, TResult>(
  context: ObsidianModalContext<TApp>,
  options: OpenObsidianModalOptions<TResult>,
): Promise<TResult | null> {
  const ModalBase = context.obsidian.Modal;
  const View: ComponentType<ModalViewProps<TResult>> = options.component;
  const size = options.size ?? 'medium';

  return new Promise<TResult | null>((resolve, reject) => {
    const reactRootRef: { current: Root | null } = { current: null };
    let confirmed = false;
    let confirmedValue: TResult | null = null;
    let settled = false;

    const settle = () => {
      if (settled) return;
      settled = true;
      resolve(confirmed ? confirmedValue : null);
    };

    class ReactObsidianModal extends ModalBase {
      override onOpen(): void {
        ensureStyles(options.includeBaseStyles !== false);
        this.modalEl.classList.add('orm-obsidian-modal', SIZE_CLASS[size]);
        for (const token of getClassTokens(options.className)) {
          this.modalEl.classList.add(token);
        }

        this.modalEl.setAttribute('role', 'dialog');
        this.modalEl.setAttribute('aria-modal', 'true');
        if (options.ariaLabelledBy) {
          this.modalEl.setAttribute('aria-labelledby', options.ariaLabelledBy);
        }

        const hostElement = document.createElement('div');
        hostElement.className = 'orm-app orm-obsidian-root';

        const mountElement = document.createElement('div');
        mountElement.className = 'orm-obsidian-mount';

        const portalElement = document.createElement('div');
        portalElement.className = 'radix-portal-container';

        hostElement.append(mountElement, portalElement);
        this.contentEl.replaceChildren(hostElement);
        this.contentEl.classList.add('orm-obsidian-modal__content');

        reactRootRef.current = createRoot(mountElement);
        reactRootRef.current.render(
          createElement(View, {
            portalContainer: portalElement,
            onConfirm: (value: TResult) => {
              if (settled || confirmed) return;
              confirmed = true;
              confirmedValue = value;
              this.close();
            },
            onCancel: () => this.close(),
          }),
        );
      }

      override onClose(): void {
        const mountedRoot = reactRootRef.current;
        reactRootRef.current = null;

        try {
          mountedRoot?.unmount();
        } finally {
          try {
            this.contentEl.replaceChildren();
          } finally {
            this.contentEl.classList.remove('orm-obsidian-modal__content');
            settle();
          }
        }
      }
    }

    try {
      new ReactObsidianModal(context.app).open();
    } catch (error) {
      reactRootRef.current?.unmount();
      reactRootRef.current = null;
      reject(error);
    }
  });
}
