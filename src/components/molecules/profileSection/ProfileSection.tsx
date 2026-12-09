import { Card } from '@/components/atoms/card/Card'
import { TextLink } from '@/components/atoms/textLink/TextLink'
import { SectionHeader } from '@/components/molecules/sectionHeader/SectionHeader'

type ProfileSectionProps = {
  accountPath: string
  email?: string | null
}

export function ProfileSection({ accountPath, email }: ProfileSectionProps) {
  return (
    <Card>
      <SectionHeader
        eyebrow="Perfil"
        title="Tu cuenta"
        align="center"
        wrap
        gap="sm"
        className="mb-4"
        action={email ? <p className="text-sm text-muted">{email}</p> : undefined}
      />

      <TextLink to={accountPath} className="inline-flex min-h-11 items-center text-sm font-semibold underline">
        Gestionar mi cuenta
      </TextLink>
    </Card>
  )
}
