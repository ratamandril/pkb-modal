import type { ReactNode } from 'react';

export interface ModalHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  titleId?: string;
}

export function ModalHeader({ eyebrow, title, description, action, titleId }: ModalHeaderProps) {
  return (
    <header className="modal-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={titleId}>{title}</h2>
        {description && <p className="modal-description">{description}</p>}
      </div>
      {action}
    </header>
  );
}
