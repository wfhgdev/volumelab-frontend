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
      <IconButton variant="surface" size="md" ariaLabel="Buscar" onClick={onSearch}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.65" y2="16.65" />
        </svg>
      </IconButton>
    </header>
  )
}
