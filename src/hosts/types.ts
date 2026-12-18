import type { ComponentType } from 'react';
import type { ModalViewProps } from '../types/modal';

/** The subset of Obsidian's Modal instance API used by this adapter. */
export interface ObsidianModalInstance {
  readonly contentEl: HTMLElement;
  readonly modalEl: HTMLElement;
  open(): void;
  close(): void;
  onOpen(): void;
  onClose(): void;
}

/**
 * Templater exposes Obsidian API classes through `tp.obsidian`.
 * Keep this structural so the browser project does not import the `obsidian`
 * package or require a plugin build environment.
 */
export interface ObsidianModalApi<TApp> {
  Modal: new (app: TApp) => ObsidianModalInstance;
}

export interface ObsidianModalContext<TApp> {
  app: TApp;
  obsidian: ObsidianModalApi<TApp>;
}

export type ObsidianModalSize = 'small' | 'medium' | 'large';

export interface OpenObsidianModalOptions<TResult> {
  component: ComponentType<ModalViewProps<TResult>>;
  /** ID of the heading rendered by the modal component. */
  ariaLabelledBy?: string;
  /** Additional class tokens applied to Obsidian's native modal element. */
  className?: string;
  size?: ObsidianModalSize;
  /** Set false only when the host document already loads the shared base stylesheet. */
  includeBaseStyles?: boolean;
}
