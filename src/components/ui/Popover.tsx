import type { ReactNode } from 'react';
import * as RadixPopover from '@radix-ui/react-popover';

export interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode;
  portalContainer?: HTMLElement | null;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  className?: string;
}

export function Popover({
  trigger,
  children,
  portalContainer,
  side = 'bottom',
  align = 'end',
  sideOffset = 8,
  className = 'popover-content',
}: PopoverProps) {
  return (
    <RadixPopover.Root>
      <RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>
      <RadixPopover.Portal container={portalContainer ?? undefined}>
        <RadixPopover.Content
          className={className}
          side={side}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={12}
        >
          {children}
          <RadixPopover.Arrow className="popover-arrow" />
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}
