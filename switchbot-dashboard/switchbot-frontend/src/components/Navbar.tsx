import { Thermometer } from 'lucide-react';
import { ThemeSwitcher } from './ThemeSwitcher';

interface NavbarProps {
  connected: boolean;
}

export function Navbar({ connected }: NavbarProps) {
  return (
    <header
      className="fixed inset-x-0 top-0 z-30 border-b shadow-xs"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border-default)',
      }}
    >
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <a
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            <Thermometer
              className="h-5 w-5"
              style={{ color: 'var(--accent-primary)' }}
              aria-hidden="true"
            />
            <span>Temp Master Dashboard</span>
          </a>
          <nav aria-label="Main navigation" className="hidden sm:block">
            <a
              href="/"
              className="rounded-md px-3 py-1.5 text-sm font-medium"
              style={{
                backgroundColor: 'var(--bg-surface-header)',
                color: 'var(--text-primary)',
              }}
            >
              Dashboard
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeSwitcher />
          <span
            id="connection-status"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: connected
                ? 'var(--badge-connected-bg)'
                : 'var(--badge-disconnected-bg)',
              color: connected
                ? 'var(--badge-connected-text)'
                : 'var(--badge-disconnected-text)',
            }}
          >
            <span
              className="h-2 w-2 rounded-full bg-current opacity-90"
              aria-hidden="true"
            />
            {connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
    </header>
  );
}
