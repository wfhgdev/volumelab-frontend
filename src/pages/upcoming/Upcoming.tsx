import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/atoms/button/Button'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { PATHS } from '@/routes/paths'

export function Upcoming({ title }: { title: string }) {
  const navigate = useNavigate()

  return (
    <AppLayout header={<PageHeader title={title} />} mainClassName="justify-center gap-6 pb-6 text-center">
      <h2 className="text-xl font-semibold text-accent-light">Próximamente</h2>
      <p className="text-base text-muted">Esta sección estará disponible próximamente.</p>
      <Button onClick={() => navigate(PATHS.HOME)} type="button">Volver a Inicio</Button>
    </AppLayout>
  )
}
