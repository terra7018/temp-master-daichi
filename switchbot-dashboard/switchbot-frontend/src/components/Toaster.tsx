import { dismissToast, useToasts, type ToastVariant } from '../lib/toast'

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  error: 'border-danger bg-danger-soft text-danger-soft-foreground',
  success: 'border-success bg-success-soft text-success-soft-foreground',
  info: 'border-info bg-info-soft text-info-soft-foreground',
}

export function Toaster() {
  const toasts = useToasts()
  return (
    <div className="fixed right-4 bottom-4 z-50 flex w-[min(28rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.variant === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-3 rounded-md border px-4 py-3 text-sm shadow-lg ${VARIANT_CLASSES[toast.variant]}`}
        >
          <p className="flex-1 break-words">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="-mr-1 cursor-pointer rounded px-1 leading-none opacity-70 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
