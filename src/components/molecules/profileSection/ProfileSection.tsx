import { ExportDataButton } from '@/components/atoms/exportDataButton/ExportDataButton'
import { DeleteAccountButton } from '@/components/atoms/deleteAccountButton/DeleteAccountButton'

type ProfileSectionProps = {
  onExport: () => void
  onDelete: () => void
  email?: string | null
}

export function ProfileSection({ onExport, onDelete, email }: ProfileSectionProps) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 shadow-[0_18px_50px_rgba(0,0,0,0.22)] sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">
            Perfil
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">Tu cuenta</h2>
        </div>
        {email && <p className="text-sm text-muted">{email}</p>}
      </div>

      <div className="grid gap-3">
        <ExportDataButton onClick={onExport} />
        <DeleteAccountButton onClick={onDelete} />
      </div>
    </section>
  )
}
