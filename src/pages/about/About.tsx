import { Logo } from '@/components/atoms/Logo/Logo'
import { Badge } from '@/components/atoms/badge/Badge'
import { Card } from '@/components/atoms/card/Card'
import { TextLink } from '@/components/atoms/textLink/TextLink'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'

const developmentTeam = [
  { name: 'Jesús González Gómez', profile: 'https://github.com/El-Jesule' },
  { name: 'Beatriz Iñiguez', profile: 'https://github.com/Beatriz484' },
  { name: 'Moisés García Sanz', profile: 'https://github.com/moigarcia00' },
  { name: 'William Hernandez', profile: 'https://github.com/wfhgdev' },
  { name: 'Óscar Mauricio Mejía', profile: 'https://github.com/oscarmmejia' },
]

export function About({ onLogout }: { onLogout: () => void }) {
  return (
    <AppLayout
      header={<PageHeader title="Acerca de" leftAction={<NavigationMenu onLogout={onLogout} />} />}
      mainClassName="gap-4 py-6"
    >
      <Card className="space-y-4">
        <div className="flex items-center gap-3">
          <Logo size={48} />
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">VolumeLab</h2>
            <Badge>Versión 1.0.0</Badge>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted">
          Planifica tus entrenamientos de fuerza e hipertrofia por mesociclos y semanas,
          registra tus sesiones, series y consulta tu progreso.
        </p>
        <p className="text-sm leading-relaxed text-muted">
          Deloitte propuso el desarrollo de esta aplicación web como proyecto educativo en colaboración con Factoría F5.
        </p>
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold">Equipo de desarrollo</h2>
        <ul className="divide-y divide-divider">
          {developmentTeam.map(({ name, profile }) => (
            <li key={profile}>
              <TextLink
                to={profile}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center rounded-sm text-sm font-medium underline underline-offset-4"
              >
                {name}
              </TextLink>
            </li>
          ))}
        </ul>
      </Card>

      <footer className="mt-auto border-t border-divider pt-4 text-sm leading-relaxed text-muted">
        <p>
          El catálogo de ejercicios y grupos musculares se basa en los datos de{' '}
          <TextLink
            to="https://repdb.co"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            RepDB (repdb.co)
          </TextLink>,{' '}
          publicados en{' '}
          <TextLink
            to="https://github.com/RepDB/exercise-dataset"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            RepDB Exercise Dataset
          </TextLink>.
        </p>
      </footer>
    </AppLayout>
  )
}
