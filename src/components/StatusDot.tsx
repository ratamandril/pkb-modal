interface StatusDotProps {
  tone?: 'green' | 'amber' | 'muted';
}

export function StatusDot({ tone = 'green' }: StatusDotProps) {
  return <span aria-hidden="true" className={`status-dot status-dot--${tone}`} />;
}
