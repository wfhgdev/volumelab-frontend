import { TabButton } from '@/components/atoms/tabButton/TabButton'

type TabSelectorProps = {
  activeTab: string
  onTabChange: (tab: string) => void
}

const TABS = ['Volumen', 'Intensidad %1RM', 'Series/Músculo'] as const

export function TabSelector({ activeTab, onTabChange }: TabSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Métricas de progreso"
      className="flex w-full gap-1 rounded-full border border-line bg-surface-2/60 p-1"
    >
      {TABS.map((tab) => (
        <TabButton
          key={tab}
          active={activeTab === tab}
          label={tab}
          onClick={() => onTabChange(tab)}
        />
      ))}
    </div>
  )
}
