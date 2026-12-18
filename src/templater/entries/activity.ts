import { ActivityModal } from '../../modals/ActivityModal/ActivityModal';
import { openObsidianModal } from '../../hosts/ObsidianHost';
import type {
  ObsidianModalInstance,
  ObsidianModalSize,
} from '../../hosts/types';
import type { ActivityModalResult } from '../../types/modal';

interface TemplaterContext {
  app: unknown;
  obsidian: {
    Modal: new (app: unknown) => ObsidianModalInstance;
  };
}

export interface ActivityUserScriptOptions {
  /** Width preset applied to Obsidian's native modal. Defaults to medium. */
  size?: ObsidianModalSize;
  /** Additional CSS class tokens applied to Obsidian's native modal element. */
  className?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseTemplaterContext(value: unknown): TemplaterContext {
  if (!isRecord(value) || !('app' in value) || !isRecord(value.obsidian)) {
    throw new TypeError(
      'Invalid Templater context. Call this script with tp as the first argument: tp.user.activity(tp).',
    );
  }

  const modalConstructor = value.obsidian.Modal;
  if (typeof modalConstructor !== 'function' || value.app === null || value.app === undefined) {
    throw new TypeError(
      'Templater context must expose tp.app and tp.obsidian.Modal. Check the Templater integration.',
    );
  }

  return {
    app: value.app,
    obsidian: {
      Modal: modalConstructor as TemplaterContext['obsidian']['Modal'],
    },
  };
}

function parseOptions(value: unknown): ActivityUserScriptOptions {
  if (value === undefined) return {};
  if (!isRecord(value)) {
    throw new TypeError('Activity modal options must be an object.');
  }

  const size = value.size;
  if (size !== undefined && size !== 'small' && size !== 'medium' && size !== 'large') {
    throw new TypeError('Invalid modal size. Use "small", "medium" or "large".');
  }

  const className = value.className;
  if (className !== undefined && typeof className !== 'string') {
    throw new TypeError('The modal className option must be a string.');
  }

  return {
    ...(size ? { size: size as ObsidianModalSize } : {}),
    ...(typeof className === 'string' ? { className } : {}),
  };
}

/**
 * Templater user script: opens the Activity modal and resolves with its data,
 * or null when the user cancels or closes it.
 *
 * @param tp Pass Templater's `tp` object as the first argument.
 * @param options Optional modal size and native modal CSS class.
 */
async function activityUserScript(
  tp: unknown,
  options?: ActivityUserScriptOptions,
): Promise<ActivityModalResult | null> {
  const context = parseTemplaterContext(tp);
  const parsedOptions = parseOptions(options);

  return openObsidianModal(
    { app: context.app, obsidian: context.obsidian },
    {
      component: ActivityModal,
      ariaLabelledBy: 'activity-modal-title',
      size: parsedOptions.size ?? 'medium',
      className: parsedOptions.className,
    },
  );
}

export default activityUserScript;
