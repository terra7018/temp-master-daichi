import { useSyncExternalStore } from 'react'

export type ToastVariant = 'error' | 'success' | 'info'

export interface Toast {
  id: string
  message: string
  variant: ToastVariant
}

const AUTO_DISMISS_MS: Record<ToastVariant, number | null> = {
  error: null,
  success: 4000,
  info: 4000,
}

let toasts: Toast[] = []
const listeners = new Set<() => void>()
const timers = new Map<string, ReturnType<typeof setTimeout>>()
let counter = 0

function emit() {
  for (const listener of listeners) listener()
}

export function dismissToast(id: string) {
  const timer = timers.get(id)
  if (timer) clearTimeout(timer)
  timers.delete(id)
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

/** Shows a toast. Passing the same `id` replaces the existing toast instead of stacking duplicates. */
export function showToast(message: string, variant: ToastVariant = 'info', id: string = `toast-${++counter}`) {
  const next: Toast = { id, message, variant }
  toasts = toasts.some((t) => t.id === id) ? toasts.map((t) => (t.id === id ? next : t)) : [...toasts, next]
  const existing = timers.get(id)
  if (existing) clearTimeout(existing)
  timers.delete(id)
  const ttl = AUTO_DISMISS_MS[variant]
  if (ttl !== null) timers.set(id, setTimeout(() => dismissToast(id), ttl))
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useToasts(): Toast[] {
  return useSyncExternalStore(subscribe, () => toasts)
}
