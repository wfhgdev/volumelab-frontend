import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/atoms/button/Button'
import { Card } from '@/components/atoms/card/Card'
import { DeleteAccountButton } from '@/components/atoms/deleteAccountButton/DeleteAccountButton'
import { Modal } from '@/components/molecules/Modal/Modal'
import { NavigationMenu } from '@/components/molecules/NavigationMenu/NavigationMenu'
import { PageHeader } from '@/components/molecules/PageHeader/PageHeader'
import { AccountProfileForm } from '@/components/organisms/AccountProfileForm/AccountProfileForm'
import { AppLayout } from '@/components/templates/appLayout/AppLayout'
import { useAccount } from '@/hooks/useAccount'
import { PATHS } from '@/routes/paths'
import { formatSessionDate } from '@/utils/homeData'

export function Account({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate()
  const { user, isLoading, error, reload, operation, save, remove } = useAccount()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const deleteTitleId = useId()
  const isDeleting = operation === 'delete'

  async function deleteAccount() {
    setDeleteError('')
    try {
      if (await remove()) onLogout()
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'No se pudo eliminar tu cuenta.')
    }
  }

  return (
    <AppLayout
      mainClassName="gap-4 py-6"
      header={<PageHeader title="Mi cuenta" leftAction={
        <NavigationMenu onLogout={onLogout} onSearch={() => navigate(PATHS.CATALOG)} />
      } />}
    >
      {isLoading && <p role="status" className="py-8 text-center text-sm text-muted">Cargando tu cuenta…</p>}
      {error && (
        <Card>
          <p role="alert" className="mb-4 text-sm text-danger">{error}</p>
          <Button type="button" onClick={reload}>Reintentar</Button>
        </Card>
      )}
      {user && (
        <>
          <Card>
            <h2 className="mb-4 text-lg font-semibold">Datos de la cuenta</h2>
            <dl className="flex flex-col gap-3 text-sm">
              <div><dt className="text-muted">ID de usuario</dt><dd>{user.id}</dd></div>
              <div><dt className="text-muted">Correo electrónico</dt><dd className="break-all">{user.email}</dd></div>
              <div><dt className="text-muted">Tipo de cuenta</dt><dd>{user.role === 'ADMIN' ? 'Administrador' : 'Cliente'}</dd></div>
              <div><dt className="text-muted">Estado</dt><dd>{user.status === 'ACTIVO' ? 'Activa' : 'Bloqueada'}</dd></div>
              {user.created_at && <div>
                <dt className="text-muted">Fecha de alta</dt>
                <dd><time dateTime={user.created_at}>{formatSessionDate(user.created_at.slice(0, 10))}</time></dd>
              </div>}
            </dl>
          </Card>
          <AccountProfileForm user={user} onSave={save} isSaving={operation !== null} />
          <Card>
            <DeleteAccountButton disabled={operation !== null} onClick={() => {
              setDeleteError('')
              setConfirmDelete(true)
            }} />
          </Card>
          <Modal open={confirmDelete} placement="center" titleId={deleteTitleId} disableClose={isDeleting} onClose={() => setConfirmDelete(false)}>
            <div className="overflow-y-auto p-5">
              <h2 id={deleteTitleId} className="text-xl font-semibold">¿Eliminar tu cuenta?</h2>
              <p className="my-4 text-sm text-muted">
                Se eliminarán permanentemente tu cuenta y tu historial de entrenamiento. Esta acción es irreversible.
              </p>
              {deleteError && <p role="alert" className="mb-4 text-sm text-danger">{deleteError}</p>}
              <div className="flex flex-wrap gap-3">
                <Button type="button" size="cta" variant="outline" disabled={isDeleting} onClick={() => setConfirmDelete(false)}>
                  Cancelar
                </Button>
                <Button type="button" size="cta" variant="danger" disabled={isDeleting} onClick={() => void deleteAccount()}>
                  {isDeleting ? 'Eliminando…' : 'Eliminar mi cuenta'}
                </Button>
              </div>
            </div>
          </Modal>
        </>
      )}
    </AppLayout>
  )
}
