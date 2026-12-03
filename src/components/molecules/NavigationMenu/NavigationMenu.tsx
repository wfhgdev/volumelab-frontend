import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { LogoutButton } from '@/components/atoms/LogoutButton/LogoutButton'
import { PATHS } from '@/routes/paths'

type NavigationItem = {
  to: string
  label: string
}

const NAVIGATION_ITEMS: ReadonlyArray<NavigationItem> = [
  { to: PATHS.HOME, label: 'Inicio' },
  { to: PATHS.PLANNING, label: 'Mesociclos' },
  { to: PATHS.PLANNING, label: 'Semanas' },
  { to: PATHS.ACTIVE_SESSION, label: 'Sesiones' },
  { to: PATHS.PROGRESS, label: 'Progreso' },
  { to: PATHS.CATALOG, label: 'Catálogo' },
]

type NavigationMenuProps = {
  onSearch: () => void
  onLogout: () => void
  className?: string
}

export function NavigationMenu({ onSearch, onLogout, className = '' }: NavigationMenuProps) {
  const { pathname } = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') {
        return
      }
      setIsOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div ref={containerRef} className={`relative z-30 ${className}`.trim()}>
      <IconButton
        ref={triggerRef}
        variant="surface"
        size="md"
        ariaLabel="Menú de navegación"
        aria-expanded={isOpen}
        aria-controls="catalog-navigation-menu"
        onClick={() => setIsOpen((previous) => !previous)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 6h16M4 12h11M4 18h7" />
        </svg>
      </IconButton>

      {isOpen && (
        <nav
          id="catalog-navigation-menu"
          aria-label="Navegación principal"
          className="absolute left-0 top-[calc(100%+0.5rem)] grid min-w-52 rounded-2xl border border-line bg-surface p-2 shadow-[0_1rem_3rem_rgba(0,0,0,0.55)]"
        >
          {NAVIGATION_ITEMS.map((item) => {
            const isCurrent = pathname === item.to

            return (
              <Link
                key={item.label}
                to={item.to}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => setIsOpen(false)}
                className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent-light ${
                  isCurrent ? 'text-accent-light' : 'text-white'
                }`}
              >
                {item.label}
              </Link>
            )
          })}

          <button
            type="button"
            onClick={() => {
              setIsOpen(false)
              onSearch()
            }}
            className="w-full cursor-pointer rounded-lg px-4 py-3 text-left text-sm font-medium text-white transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent-light"
          >
            Buscar
          </button>

          <div className="my-1 border-t border-divider" />

          <LogoutButton
            variant="menu"
            onClick={() => {
              setIsOpen(false)
              onLogout()
            }}
            className="w-full cursor-pointer rounded-lg px-4 py-3 text-left text-sm font-medium text-danger transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent-light"
          />
        </nav>
      )}
    </div>
  )
}
