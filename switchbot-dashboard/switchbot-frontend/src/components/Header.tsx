import { ConnectionBadge, type ConnectionState } from './ConnectionBadge'
import { ThemeSelect } from './ThemeSelect'

export function Header({ connection }: { connection: ConnectionState }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-header/95 backdrop-blur">
      <div className="flex h-14 items-center gap-6 px-4">
        <a href="/" className="text-lg font-semibold tracking-tight text-header-foreground">
          Temp Master Dashboard
        </a>
        <nav className="hidden sm:block">
          <a href="/" aria-current="page" className="text-sm font-medium text-primary">
            Dashboard
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <ThemeSelect />
          <ConnectionBadge state={connection} />
        </div>
      </div>
    </header>
  )
}
