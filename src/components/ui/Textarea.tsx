import type { TextareaHTMLAttributes } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid = false, className = '', ...props }: TextareaProps) {
  const classes = [
    'text-input',
    'text-area',
    invalid && 'text-input--invalid',
    className,
  ].filter(Boolean).join(' ');

  return <textarea className={classes} aria-invalid={invalid || props['aria-invalid']} {...props} />;
}
