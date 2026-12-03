import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { LogoutButton } from '@/components/atoms/LogoutButton/LogoutButton'
import { getActiveNavigationPath, navigationItems } from '@/utils/navigation'
import './NavigationMenu.css'

type NavigationMenuProps = {
  onSearch: () => void
  onLogout: () => void
  className?: string
}

export function NavigationMenu({ onSearch, onLogout, className = '' }: NavigationMenuProps) {
  const { pathname } = useLocation()
  const menuId = useId()
  const activePath = getActiveNavigationPath(pathname)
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
    <div ref={containerRef} className={`navigation-menu ${className}`.trim()}>
      <IconButton
        ref={triggerRef}
        variant="surface"
        size="md"
        ariaLabel="Menú de navegación"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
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
          id={menuId}
          aria-label="Navegación principal"
          className="navigation-menu__panel"
        >
          {navigationItems.map((item) => {
            const isCurrent = activePath === item.to

            return (
              <Link
                key={item.label}
                to={item.to}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => setIsOpen(false)}
                className="navigation-menu__item"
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
            className="navigation-menu__item"
          >
            Buscar
          </button>

          <hr className="navigation-menu__divider" />

          <LogoutButton
            variant="menu"
            onClick={() => {
              setIsOpen(false)
              onLogout()
            }}
            className="navigation-menu__item navigation-menu__logout"
          />
        </nav>
      )}
    </div>
  )
}
