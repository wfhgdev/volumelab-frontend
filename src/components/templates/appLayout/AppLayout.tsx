import type { ReactNode } from 'react'
import { Logo } from '@/components/atoms/logo/Logo'

type AppLayoutProps = {
  children: ReactNode
  userEmail?: string | null
  onLogout: () => void
}

export function AppLayout({ children, userEmail, onLogout }: AppLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-white">
      <header className="sticky top-0 z-20 border-b border-divider bg-bg/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <Logo size={34} />
            <span className="text-sm font-bold tracking-[0.22em] text-white">
              VOLUMELAB
            </span>
          </div>

          <nav aria-label="Navegación principal" className="order-3 w-full sm:order-none sm:w-auto">
            <span
              aria-current="page"
              className="inline-block border-b-2 border-accent pb-1 text-sm font-medium text-accent-light"
            >
              Progreso
            </span>
          </nav>

          <div className="flex items-center gap-4">
            {userEmail && (
              <span className="hidden max-w-48 truncate text-sm text-muted md:inline">
                {userEmail}
              </span>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-line px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-accent-light hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-10">
        {children}
      </main>
    </div>
  )
}
