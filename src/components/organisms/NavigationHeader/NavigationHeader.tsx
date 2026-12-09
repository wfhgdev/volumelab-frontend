import type { Ref } from 'react'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { SearchIcon } from '@/components/atoms/SearchIcon/SearchIcon'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { useLogout } from '@/context/logoutContext'

type SearchAction = {
  label: string
  onClick: () => void
  expanded?: boolean
  controls?: string
  triggerRef?: Ref<HTMLButtonElement>
}

export function NavigationHeader({ title, search }: { title: string; search?: SearchAction }) {
  const logout = useLogout()
  return (
    <PageHeader
      title={title}
      leftAction={<NavigationMenu onLogout={logout} />}
      rightAction={search && (
        <IconButton
          ref={search.triggerRef}
          variant={search.expanded ? 'surface-accent' : 'surface'}
          size="md"
          ariaLabel={search.label}
          aria-expanded={search.expanded}
          aria-controls={search.controls}
          onClick={search.onClick}
        >
          <SearchIcon />
        </IconButton>
      )}
    />
  )
}
