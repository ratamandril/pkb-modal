import { act, createElement } from 'react';
import { createPortal } from 'react-dom';
import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openObsidianModal } from '../../../src/hosts/ObsidianHost';
import type { ObsidianModalContext, ObsidianModalInstance } from '../../../src/hosts/types';
import type { ModalViewProps } from '../../../src/types/modal';

interface TestResult {
  status: 'saved';
  value: string;
}

let latestModal: TestModal | null = null;

class TestModal implements ObsidianModalInstance {
  readonly modalEl = document.createElement('section');
  readonly contentEl = document.createElement('div');
  private isOpen = false;

  constructor(_app: object) {
    this.modalEl.append(this.contentEl);
    latestModal = this;
  }

  open(): void {
    if (this.isOpen) return;
    this.isOpen = true;
    document.body.append(this.modalEl);
    this.onOpen();
  }

  close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.onClose();
    this.modalEl.remove();
  }

  onOpen(): void {}
  onClose(): void {}
}

function TestView({ onConfirm, onCancel, portalContainer }: ModalViewProps<TestResult>) {
  const portal = portalContainer
    ? createPortal(<span data-testid="portal-probe">Portal mounted</span>, portalContainer)
    : null;

  return createElement(
    'div',
    null,
    createElement('h2', { id: 'host-test-title' }, 'Host lifecycle test'),
    createElement('button', { type: 'button', onClick: () => onConfirm({ status: 'saved', value: 'test-value' }) }, 'Confirm'),
    createElement('button', { type: 'button', onClick: onCancel }, 'Cancel'),
    portal,
  );
}

function createContext(): ObsidianModalContext<object> {
  return {
    app: {},
    obsidian: { Modal: TestModal },
  };
}

async function openTestModal(): Promise<{ resultPromise: Promise<TestResult | null> }> {
  let resultPromise!: Promise<TestResult | null>;
  await act(async () => {
    resultPromise = openObsidianModal(createContext(), {
      component: TestView,
      ariaLabelledBy: 'host-test-title',
      className: 'test-modal custom-state',
      includeBaseStyles: false,
    });
  });
  return { resultPromise };
}

beforeEach(() => {
  latestModal = null;
});

afterEach(async () => {
  await act(async () => {
    latestModal?.close();
  });
  latestModal = null;
});

describe('openObsidianModal', () => {
  it('mounts the React view and resolves with the confirmed result', async () => {
    const { resultPromise } = await openTestModal();

    expect(screen.getByRole('dialog', { name: 'Host lifecycle test' })).toBeInTheDocument();
    expect(screen.getByTestId('portal-probe')).toBeInTheDocument();
    expect(latestModal?.modalEl).toHaveClass('orm-obsidian-modal', 'test-modal', 'custom-state');
    expect(
      latestModal?.modalEl.querySelector('.radix-portal-container')?.contains(
        screen.getByTestId('portal-probe'),
      ),
    ).toBe(true);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    });

    await expect(resultPromise).resolves.toEqual({ status: 'saved', value: 'test-value' });
    expect(latestModal?.contentEl).toBeEmptyDOMElement();
    expect(latestModal?.modalEl.isConnected).toBe(false);
  });

  it('resolves with null when the view cancels', async () => {
    const { resultPromise } = await openTestModal();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    });

    await expect(resultPromise).resolves.toBeNull();
    expect(latestModal?.contentEl).toBeEmptyDOMElement();
  });

  it('resolves with null when Obsidian closes the native modal', async () => {
    const { resultPromise } = await openTestModal();

    await act(async () => {
      latestModal?.close();
    });

    await expect(resultPromise).resolves.toBeNull();
    expect(latestModal?.modalEl.isConnected).toBe(false);
  });

  it('injects one shared stylesheet across repeated modal opens', async () => {
    const { resultPromise: firstResult } = await openTestModal();
    const firstStyle = document.getElementById('obsidian-react-modals-styles');

    expect(firstStyle).toBeInTheDocument();
    await act(async () => {
      latestModal?.close();
    });
    await expect(firstResult).resolves.toBeNull();

    await openTestModal();

    expect(document.querySelectorAll('#obsidian-react-modals-styles')).toHaveLength(1);
  });
});
