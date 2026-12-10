import { useRef, useState, type FormEvent } from 'react'
import { Modal } from '@/components/molecules/Modal/Modal'

type RegisterWeightDialogProps = {
  open: boolean
  onClose: () => void
  onSubmit: (weightKg: number) => Promise<void>
}

export function RegisterWeightDialog({ open, onClose, onSubmit }: RegisterWeightDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [weight, setWeight] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(weight.trim().replace(',', '.'))
    if (!Number.isFinite(value) || value < 1 || value > 500) {
      setErrorMessage('Introduce un peso válido entre 1 y 500 kg.')
      return
    }

    setErrorMessage(null)
    setIsSaving(true)
    try {
      await onSubmit(Number(value.toFixed(2)))
      setWeight('')
      onClose()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo guardar el peso. Inténtalo de nuevo.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      titleId="register-weight-title"
      initialFocusRef={inputRef}
      placement="center"
      disableClose={isSaving}
    >
      <form onSubmit={handleSubmit} noValidate className="overflow-y-auto p-6">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-accent-light uppercase">
          Nuevo registro
        </p>
        <h2 id="register-weight-title" className="mt-2 text-xl font-semibold">
          Registrar peso
        </h2>
        <p className="mt-2 text-sm text-muted">
          Añade tu peso corporal de hoy para verlo en tu progreso.
        </p>

        <label htmlFor="weight-input" className="mt-6 block text-sm font-medium text-white">
          Peso (kg)
        </label>
        <input
          ref={inputRef}
          id="weight-input"
          type="number"
          step="0.1"
          min="1"
          max="500"
          inputMode="decimal"
          placeholder="Ej. 76,5"
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          className="mt-2 w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-lg text-white placeholder:text-muted focus:border-accent-light focus:outline-none"
        />

        {errorMessage && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {errorMessage}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-muted transition-colors hover:border-accent-light hover:text-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-light disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-light"
          >
            {isSaving ? 'Guardando…' : 'Guardar peso'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
