import { useEffect, useRef, useState, type FormEvent } from 'react'
import { normalize, toUpper } from '../../lib/normalize'
import type { ShoppingList, Status } from '../../lib/types'
import { Modal } from '../ui/Modal'

interface ListFormModalProps {
  open: boolean
  initial?: ShoppingList | null
  onSubmit: (name: string, date: string, status: Status) => void
  onClose: () => void
}

export function ListFormModal({ open, initial, onSubmit, onClose }: ListFormModalProps) {
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [status, setStatus] = useState<Status>('active')
  const nameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setName(initial?.name ?? '')
    setDate(initial?.date ?? '')
    setStatus(initial?.status ?? 'active')
    if (open) {
      window.setTimeout(() => nameRef.current?.focus(), 0)
    }
  }, [open, initial])

  const isEdit = initial != null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = normalize(name)
    if (!trimmed || !date) return
    onSubmit(trimmed, date, status)
    onClose()
  }

  return (
    <Modal open={open} title={isEdit ? 'EDITAR LISTA' : 'NUEVA LISTA'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="list-name" className="mb-1 block text-sm font-medium text-slate-700">
            NOMBRE DE LA LISTA
          </label>
          <input
            id="list-name"
            ref={nameRef}
            type="text"
            required
            autoComplete="off"
            value={name}
            onChange={(event) => setName(toUpper(event.target.value))}
            className="input"
            placeholder="COMPRAS SEMANALES"
          />
        </div>
        <div>
          <label htmlFor="list-date" className="mb-1 block text-sm font-medium text-slate-700">
            FECHA DE COMPRA
          </label>
          <input
            id="list-date"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="input"
          />
        </div>
        {isEdit && (
          <div>
            <span className="mb-1 block text-sm font-medium text-slate-700">ESTADO</span>
            <div className="flex items-center gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="list-status"
                  checked={status === 'active'}
                  onChange={() => setStatus('active')}
                  className="accent-emerald-600"
                />
                ACTIVA
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input
                  type="radio"
                  name="list-status"
                  checked={status === 'completed'}
                  onChange={() => setStatus('completed')}
                  className="accent-slate-600"
                />
                COMPLETADA
              </label>
            </div>
            {initial?.status === 'completed' && status === 'active' && (
              <p className="mt-2 text-xs text-emerald-700">
                REABRIR ESTA LISTA TE PERMITIRÁ MODIFICAR SUS ARTÍCULOS OTRA VEZ.
              </p>
            )}
          </div>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            CANCELAR
          </button>
          <button type="submit" className="btn-primary">
            {isEdit ? 'GUARDAR CAMBIOS' : 'CREAR LISTA'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
