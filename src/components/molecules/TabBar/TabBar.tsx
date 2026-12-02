import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { TabItem } from '@/components/atoms/TabItem/TabItem'

export interface TabBarOption<T extends string = string> {
  id: T
  label: string
  controlsId?: string
}

export interface TabBarProps<T extends string = string> {
  tabs: ReadonlyArray<TabBarOption<T>>
  activeTab: T
  onTabChange: (tabId: T) => void
  ariaLabel: string
  className?: string
}

export function TabBar<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  ariaLabel,
  className = '',
}: TabBarProps<T>) {
  const tablistRef = useRef<HTMLDivElement>(null)
  const hasActiveMatch = tabs.some((tab) => tab.id === activeTab)

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) {
    if (tabs.length === 0) {
      return
    }

    let nextIndex: number | null = null

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1
    }

    if (nextIndex === null) {
      return
    }

    event.preventDefault()
    onTabChange(tabs[nextIndex].id)
    const tabElements =
      tablistRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    tabElements?.[nextIndex]?.focus()
  }

  const classes = [
    'flex w-full items-center border-b border-divider',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      ref={tablistRef}
      role="tablist"
      aria-label={ariaLabel}
      className={classes}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab
        const isFocusable = isActive || (!hasActiveMatch && index === 0)

        return (
          <TabItem
            key={tab.id}
            label={tab.label}
            isActive={isActive}
            controlsId={tab.controlsId}
            tabIndex={isFocusable ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          />
        )
      })}
    </div>
  )
}
