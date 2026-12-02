import type { ReactNode } from 'react'

const VARIANTS = {
  info: 'border-info bg-info-soft text-info-soft-foreground',
  warning: 'border-warning bg-warning-soft text-warning-soft-foreground',
  error: 'border-danger bg-danger-soft text-danger-soft-foreground',
} as const

export function Banner({ variant, children, testId }: { variant: keyof typeof VARIANTS; children: ReactNode; testId?: string }) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      data-testid={testId}
      className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-4 py-3 text-sm ${VARIANTS[variant]}`}
    >
      {children}
    </div>
  )
}
