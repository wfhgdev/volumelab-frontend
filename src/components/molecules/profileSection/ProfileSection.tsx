import { Card } from '@/components/atoms/card/Card'
import { DeleteAccountButton } from '@/components/atoms/deleteAccountButton/DeleteAccountButton'
import { SectionHeader } from '@/components/molecules/sectionHeader/SectionHeader'

type ProfileSectionProps = {
  onDelete: () => void
  email?: string | null
}

export function ProfileSection({ onDelete, email }: ProfileSectionProps) {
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

      <div className="grid gap-3">
        <DeleteAccountButton onClick={onDelete} />
      </div>
    </Card>
  )
}
