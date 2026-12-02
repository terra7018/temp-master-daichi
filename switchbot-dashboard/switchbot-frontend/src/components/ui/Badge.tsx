import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type Variant = 'neutral' | 'success' | 'danger' | 'warning' | 'temperature' | 'humidity' | 'battery'

const variants: Record<Variant, string> = {
  neutral: 'bg-surface-muted text-muted-foreground border-border',
  success: 'text-success border-success/40 bg-success/10',
  danger: 'text-danger border-danger/40 bg-danger/10',
  warning: 'text-warning border-warning-border bg-warning-surface',
  temperature: 'text-temperature border-temperature/40 bg-temperature/10',
  humidity: 'text-humidity border-humidity/40 bg-humidity/10',
  battery: 'text-battery border-battery/40 bg-battery/10',
}

export function Badge({
  variant = 'neutral',
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}
