import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  const classes = [
    'text-input',
    invalid && 'text-input--invalid',
    className,
  ].filter(Boolean).join(' ');

  return <input className={classes} aria-invalid={invalid || props['aria-invalid']} {...props} />;
}
