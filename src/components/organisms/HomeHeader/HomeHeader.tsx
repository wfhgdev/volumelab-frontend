import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { UserGreeting } from '@/components/molecules/UserGreeting/UserGreeting'
import './HomeHeader.css'

type HomeHeaderProps = { name?: string; onSearch: () => void; onLogout: () => void }

export function HomeHeader({ name, onSearch, onLogout }: HomeHeaderProps) {
  return (
    <header className="home-header">
      <NavigationMenu onSearch={onSearch} onLogout={onLogout} />
      <UserGreeting name={name} />
      <IconButton label="Buscar" onClick={onSearch}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
      </IconButton>
    </header>
  )
}
