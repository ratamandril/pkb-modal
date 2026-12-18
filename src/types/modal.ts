export type ThemeMode = 'dark' | 'light';

export interface ActivityModalResult {
  name: string;
  category: 'event' | 'food' | 'other';
  isPublic: boolean;
  notes: string;
}

/** Shared contract for any modal view hosted by the browser lab or Obsidian. */
export interface ModalViewProps<TResult> {
  onConfirm: (result: TResult) => void;
  onCancel: () => void;
  portalContainer: HTMLElement | null;
}

/** Backward-compatible, activity-specific props used by the preview. */
export type ModalPreviewProps = ModalViewProps<ActivityModalResult>;
