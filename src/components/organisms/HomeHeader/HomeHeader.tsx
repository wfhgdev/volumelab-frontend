import { useLogout } from '@/context/logoutContext'
import { SearchIcon } from '@/components/atoms/SearchIcon/SearchIcon'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { UserGreeting } from '@/components/molecules/UserGreeting/UserGreeting'
import './HomeHeader.css'

type HomeHeaderProps = { name?: string; onSearch: () => void }

export function HomeHeader({ name, onSearch }: HomeHeaderProps) {
  const onLogout = useLogout()
  return (
    <header className="home-header">
      <NavigationMenu onLogout={onLogout} />
      <UserGreeting name={name} />
      <IconButton variant="surface" size="md" ariaLabel="Buscar" onClick={onSearch}>
        <SearchIcon />
      </IconButton>
    </header>
  )
}
