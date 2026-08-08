import { useState } from 'react'
import type { PortableList, ShoppingList, Status } from '../../lib/types'
import { ListCard } from './ListCard'
import { ListFormModal } from './ListFormModal'
import { ShareModal } from './ShareModal'
import { ScanModal } from './ScanModal'
import { ConfirmDialog } from '../ui/ConfirmDialog'

interface DashboardProps {
  lists: ShoppingList[]
  onCreateList: (name: string, date: string) => ShoppingList
  onUpdateList: (id: string, meta: Partial<Pick<ShoppingList, 'name' | 'date' | 'status'>>) => void
  onDeleteList: (id: string) => void
  onDuplicateList: (id: string) => void
  onImportList: (portable: PortableList) => void
  onOpenList: (id: string) => void
}

export function Dashboard({
  lists,
  onCreateList,
  onUpdateList,
  onDeleteList,
  onDuplicateList,
  onImportList,
  onOpenList,
}: DashboardProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ShoppingList | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ShoppingList | null>(null)
  const [shareTarget, setShareTarget] = useState<ShoppingList | null>(null)
  const [scanOpen, setScanOpen] = useState(false)

  const sorted = [...lists].sort((a, b) => (a.status === b.status ? b.date.localeCompare(a.date) : a.status === 'active' ? -1 : 1))

  function handleFormSubmit(name: string, date: string, status: Status) {
    if (editing) {
      onUpdateList(editing.id, { name, date, status })
    } else {
      onCreateList(name, date)
    }
    setEditing(null)
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">MIS LISTAS DE COMPRAS</h1>
          <p className="mt-1 text-sm text-slate-500">
            {lists.length} {lists.length === 1 ? 'LISTA GUARDADA' : 'LISTAS GUARDADAS'}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setScanOpen(true)}
            className="btn-secondary flex items-center gap-1.5"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2" />
              <path d="M7 12h10" />
            </svg>
            ESCANEAR
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
            className="btn-primary shrink-0"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            NUEVA LISTA
          </button>
        </div>
      </header>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 bg-white/60 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
            <svg viewBox="0 0 24 24" className="h-7 w-7 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">AÚN NO HAY LISTAS</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            CREA TU PRIMERA LISTA DE COMPRAS SEMANAL PARA EMPEZAR A AGREGAR PRODUCTOS Y PLANEAR TU RUTA.
          </p>
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="btn-primary mt-6"
          >
            CREA TU PRIMERA LISTA
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((list) => (
            <ListCard
              key={list.id}
              list={list}
              onOpen={() => onOpenList(list.id)}
              onEdit={() => {
                setEditing(list)
                setFormOpen(true)
              }}
              onDuplicate={() => onDuplicateList(list.id)}
              onShare={() => setShareTarget(list)}
              onDelete={() => setDeleteTarget(list)}
            />
          ))}
        </div>
      )}

      <ListFormModal
        open={formOpen}
        initial={editing}
        onSubmit={handleFormSubmit}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
      />

      <ConfirmDialog
        open={deleteTarget != null}
        title="ELIMINAR LISTA"
        message={
          deleteTarget
            ? `SE ELIMINARÁ PERMANENTEMENTE "${deleteTarget.name}" Y SUS ${deleteTarget.items.length} ARTÍCULOS DE ESTE DISPOSITIVO. ESTA ACCIÓN NO SE PUEDE DESHACER.`
            : ''
        }
        confirmLabel="ELIMINAR LISTA"
        onConfirm={() => {
          if (deleteTarget) onDeleteList(deleteTarget.id)
          setDeleteTarget(null)
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ShareModal
        open={shareTarget != null}
        list={shareTarget}
        onClose={() => setShareTarget(null)}
      />

      <ScanModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onImport={(portable) => {
          onImportList(portable)
          setScanOpen(false)
        }}
      />
    </div>
  )
}
