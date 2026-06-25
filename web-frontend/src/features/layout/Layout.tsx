import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Clapperboard } from 'lucide-react'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
          <Link to="/films" className="inline-flex items-center gap-2 font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Clapperboard className="size-5" aria-hidden />
            </span>
            <span className="text-lg tracking-tight">Reelpay</span>
          </Link>
          <nav>
            <Link
              to="/films"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground [&.active]:text-foreground"
            >
              Browse films
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Reelpay. Pay only for what you watch.</p>
          <p>Streaming powered by your edge-api</p>
        </div>
      </footer>
    </div>
  )
}
