import { ActivityModal } from '../../modals/ActivityModal/ActivityModal';
import { openObsidianModal } from '../ObsidianHost';
import type { ObsidianModalApi } from '../types';
import type { ActivityModalResult } from '../../types/modal';

/** Minimal structural shape required from Templater's `tp` argument. */
export interface TemplaterModalContext<TApp> {
  app: TApp;
  obsidian: ObsidianModalApi<TApp>;
}

/** Example of how a Templater user script will open the shared ActivityModal. */
export function openActivityModal<TApp>(tp: TemplaterModalContext<TApp>): Promise<ActivityModalResult | null> {
  return openObsidianModal(
    { app: tp.app, obsidian: tp.obsidian },
    {
      component: ActivityModal,
      ariaLabelledBy: 'activity-modal-title',
      size: 'medium',
    },
  );
}
