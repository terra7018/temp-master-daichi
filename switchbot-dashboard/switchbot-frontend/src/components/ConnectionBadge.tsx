export type ConnectionState = 'connecting' | 'connected' | 'error'

const STYLES: Record<ConnectionState, { label: string; className: string }> = {
  connecting: { label: 'Connecting', className: 'bg-muted text-muted-foreground' },
  connected: { label: 'Connected', className: 'bg-success text-success-foreground' },
  error: { label: 'Error', className: 'bg-danger text-danger-foreground' },
}

export function ConnectionBadge({ state }: { state: ConnectionState }) {
  const { label, className } = STYLES[state]
  return (
    <span
      data-testid="connection-status"
      data-state={state}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  )
}
