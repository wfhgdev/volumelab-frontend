import { useId, useState, type FormEvent } from 'react'
import { BackButton } from '@/components/atoms/BackButton/BackButton'
import { Button } from '@/components/atoms/Button/Button'
import { FormField } from '@/components/molecules/FormField/FormField'
import { Modal } from '@/components/molecules/Modal/Modal'
import { SelectFormField } from '@/components/molecules/SelectFormField/SelectFormField'
import type { Mesocycle, MesocycleCreate, MesocycleUpdate } from '@/types/training'
import { getLocalDate } from '@/utils/homeData'
import { MESOCYCLE_STATUSES, validateMesocycle, type MesocycleDraft, type MesocycleFormErrors } from '@/utils/mesocycles'
import { getMesocycleStatusLabel } from '@/utils/sessionMetadata'

type CreateMesocycleModalProps = {
  open: boolean
  editingMesocycle?: Mesocycle | null
  isSaving: boolean
  onClose: () => void
  onCreate: (payload: MesocycleCreate) => Promise<Mesocycle>
  onUpdate?: (id: number, payload: MesocycleUpdate) => Promise<Mesocycle>
}

function CreateMesocycleForm({
  editingMesocycle,
  isSaving,
  onClose,
  onCreate,
  onUpdate,
  titleId,
}: Omit<CreateMesocycleModalProps, 'open'> & { titleId: string }) {
  const isEditing = Boolean(editingMesocycle)
  const [draft, setDraft] = useState<MesocycleDraft>(() =>
    editingMesocycle
      ? {
          name: editingMesocycle.name,
          startDate: editingMesocycle.start_date,
          endDate: editingMesocycle.end_date,
          status: editingMesocycle.status,
        }
      : { name: '', startDate: getLocalDate(), endDate: '', status: 'PLANIFICADO' },
  )
  const [errors, setErrors] = useState<MesocycleFormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  function change(field: keyof MesocycleDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === 'startDate' ? { endDate: undefined } : {}),
    }))
    setSubmitError(null)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    const validation = validateMesocycle(draft)
    setErrors(validation.errors)
    if (!validation.payload) return
    setSubmitError(null)
    try {
      if (editingMesocycle && onUpdate) {
        await onUpdate(editingMesocycle.id, validation.payload)
      } else {
        await onCreate(validation.payload)
      }
      onClose()
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : isEditing
            ? 'No se pudo actualizar el mesociclo.'
            : 'No se pudo crear el mesociclo.',
      )
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex min-h-0 flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-divider p-5">
        {!isSaving && <BackButton onClick={onClose} label="Volver a Mesociclos" />}
        <h2 id={titleId} className="text-xl font-bold">
          {isEditing ? 'Editar mesociclo' : 'Nuevo mesociclo'}
        </h2>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
        <FormField id="mesocycle-name" label="Nombre" placeholder="Ej. Fuerza e hipertrofia" value={draft.name} onChange={(event) => change('name', event.target.value)} maxLength={200} disabled={isSaving} error={errors.name} showLabel requiredMark />
        <FormField id="mesocycle-start" label="Fecha de inicio" type="date" value={draft.startDate} onChange={(event) => change('startDate', event.target.value)} disabled={isSaving} error={errors.startDate} showLabel requiredMark />
        <FormField id="mesocycle-end" label="Fecha de fin" type="date" value={draft.endDate} onChange={(event) => change('endDate', event.target.value)} disabled={isSaving} error={errors.endDate} showLabel requiredMark />
        <SelectFormField id="mesocycle-status" label="Estado" options={MESOCYCLE_STATUSES.map((status) => ({ value: status, label: getMesocycleStatusLabel(status) }))} value={draft.status} onChange={(event) => change('status', event.target.value)} disabled={isSaving} error={errors.status} showLabel requiredMark />
        {!isEditing && (
          <p className="text-sm text-muted">El mesociclo se creará para tu usuario. Sus semanas y sesiones se organizan por separado.</p>
        )}
        {submitError && <p role="alert" className="text-sm text-danger">{submitError}</p>}
      </div>
      <footer className="flex shrink-0 gap-3 border-t border-divider p-5">
        <Button type="button" variant="outline" size="sm" disabled={isSaving} onClick={onClose}>Cancelar</Button>
        <Button type="submit" size="sm" disabled={isSaving}>
          {isSaving ? (isEditing ? 'Guardando…' : 'Creando…') : isEditing ? 'Guardar cambios' : 'Crear mesociclo'}
        </Button>
      </footer>
    </form>
  )
}

export function CreateMesocycleModal({ open, editingMesocycle, ...props }: CreateMesocycleModalProps) {
  const titleId = useId()
  const formKey = editingMesocycle ? `edit-${editingMesocycle.id}` : 'create'
  return (
    <Modal open={open} onClose={props.onClose} titleId={titleId} disableClose={props.isSaving}>
      <CreateMesocycleForm key={formKey} editingMesocycle={editingMesocycle} {...props} titleId={titleId} />
    </Modal>
  )
}
