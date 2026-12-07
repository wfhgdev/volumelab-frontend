import { useRef, useState } from 'react'
import { Button } from '@/components/atoms/button/Button'
import { Card } from '@/components/atoms/card/Card'
import { IconButton } from '@/components/atoms/IconButton/IconButton'
import { MesocycleCard } from '@/components/molecules/MesocycleCard/MesocycleCard'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { SearchBar } from '@/components/molecules/SearchBar/SearchBar'
import { CreateMesocycleModal } from '@/components/organisms/CreateMesocycleModal/CreateMesocycleModal'
import { MesocycleDetailModal } from '@/components/organisms/MesocycleDetailModal/MesocycleDetailModal'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { useMesocycles } from '@/hooks/useMesocycles'
import type { Mesocycle } from '@/types/training'
import { filterMesocycles } from '@/utils/mesocycles'

export function Mesocycles({ onLogout }: { onLogout: () => void }) {
  const { data, error, isLoading, isSaving, reload, create, remove } = useMesocycles()
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [selectedMesocycle, setSelectedMesocycle] = useState<Mesocycle | null>(null)
  const [notice, setNotice] = useState('')
  const searchTrigger = useRef<HTMLButtonElement>(null)
  const visible = filterMesocycles(data?.mesocycles ?? [], query)

  function closeSearch() {
    setQuery('')
    setIsSearchOpen(false)
    searchTrigger.current?.focus()
  }

  const header = <PageHeader title="Mesociclos" leftAction={<NavigationMenu onLogout={onLogout} onSearch={() => setIsSearchOpen(true)} />} rightAction={
    <IconButton ref={searchTrigger} variant={isSearchOpen ? 'surface-accent' : 'surface'} size="md" ariaLabel={isSearchOpen ? 'Cerrar búsqueda de mesociclos' : 'Buscar mesociclos'} aria-expanded={isSearchOpen} aria-controls="mesocycles-search" onClick={() => isSearchOpen ? closeSearch() : setIsSearchOpen(true)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4 4" /></svg>
    </IconButton>
  } />

  return (
    <AppLayout header={header} mainClassName="gap-4 pt-5 pb-6" footer={data && <Button type="button" size="cta" onClick={() => { setNotice(''); setIsCreating(true) }}>+ Nuevo mesociclo</Button>}>
      <p className="text-sm text-muted">Organiza tus semanas de entrenamiento.</p>
      {isSearchOpen && <SearchBar id="mesocycles-search" value={query} label="Buscar mesociclos" placeholder="Buscar por nombre o fecha…" onChange={setQuery} onClose={closeSearch} />}
      <p role="status" aria-live="polite" className={notice ? 'rounded-xl bg-accent-soft p-3 text-sm text-accent-light' : 'sr-only'}>{notice}</p>
      {isLoading && <p role="status" className="py-10 text-center text-sm text-muted">Cargando tus mesociclos…</p>}
      {error && <Card><h2 className="text-lg font-bold">No se pudieron cargar los mesociclos</h2><p role="alert" className="mt-2 text-sm text-danger">{error}</p><Button type="button" onClick={reload} className="mt-5">Reintentar</Button></Card>}
      {data && visible.length === 0 && <Card>
        <h2 className="text-lg font-bold">{data.mesocycles.length ? 'No hay coincidencias' : 'Tu próximo objetivo empieza aquí'}</h2>
        <p className="mt-3 text-sm text-muted">{data.mesocycles.length ? 'Prueba con otro nombre o limpia la búsqueda.' : 'Crea tu primer mesociclo para organizar un nuevo bloque de entrenamiento.'}</p>
      </Card>}
      {data && visible.length > 0 && <ul className="flex flex-col gap-3">{visible.map((mesocycle) => <li key={mesocycle.id}><MesocycleCard mesocycle={mesocycle} onSelect={() => { setNotice(''); setSelectedMesocycle(mesocycle) }} /></li>)}</ul>}
      <CreateMesocycleModal open={isCreating} isSaving={isSaving} onClose={() => { if (!isSaving) setIsCreating(false) }} onCreate={async (payload) => {
        const created = await create(payload)
        setQuery('')
        setNotice(`Mesociclo «${created.name}» creado.`)
        return created
      }} />
      <MesocycleDetailModal mesocycle={selectedMesocycle} isDeleting={isSaving} onClose={() => { if (!isSaving) setSelectedMesocycle(null) }} onDelete={async (id) => {
        await remove(id)
        setSelectedMesocycle(null)
        setNotice('Mesociclo eliminado. Tus sesiones y series se han conservado.')
      }} />
    </AppLayout>
  )
}
