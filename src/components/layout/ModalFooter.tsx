import type { ReactNode } from 'react';

interface ModalFooterProps {
  children: ReactNode;
  className?: string;
}

export function ModalFooter({ children, className = '' }: ModalFooterProps) {
  return <footer className={['modal-footer', className].filter(Boolean).join(' ')}>{children}</footer>;
}
