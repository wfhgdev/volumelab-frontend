import { useEffect, useRef, useState } from 'react'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { LogoutButton } from '@/components/atoms/LogoutButton/LogoutButton'
import { UserGreeting } from '@/components/molecules/UserGreeting/UserGreeting'
import './HomeHeader.css'

type HomeHeaderProps = { name?: string; onSearch: () => void; onLogout: () => void }

export function HomeHeader({ name, onSearch, onLogout }: HomeHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isMenuOpen) return
    function dismiss(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setIsMenuOpen(false)
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setIsMenuOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isMenuOpen])

  return <header className="home-header">
    <div className="home-header__navigation" ref={menuRef}>
      <IconButton ref={triggerRef} label="Menú de navegación" aria-expanded={isMenuOpen} aria-controls="home-navigation" onClick={() => setIsMenuOpen(!isMenuOpen)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 6h16M4 12h11M4 18h7" /></svg>
      </IconButton>
      {isMenuOpen && <nav id="home-navigation" className="home-header__menu" aria-label="Navegación principal">
        <a href="#home-content" onClick={() => setIsMenuOpen(false)}>Inicio</a>
        <a href="#current-week" onClick={() => setIsMenuOpen(false)}>Semana actual</a>
        <a href="#recent-sessions" onClick={() => setIsMenuOpen(false)}>Últimas sesiones</a>
        <button type="button" onClick={() => { setIsMenuOpen(false); onSearch() }}>Buscar</button>
        <LogoutButton
          variant="menu"
          onClick={() => {
            setIsMenuOpen(false)
            onLogout()
          }}
        />
      </nav>}
    </div>
    <UserGreeting name={name} />
    <IconButton label="Buscar" onClick={onSearch}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg></IconButton>
  </header>
}
