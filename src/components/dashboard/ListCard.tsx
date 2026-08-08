import type { ShoppingList } from '../../lib/types'
import { formatCurrency, formatDate } from '../../lib/format'

interface ListCardProps {
  list: ShoppingList
  onOpen: () => void
  onEdit: () => void
  onShare: () => void
  onDuplicate: () => void
  onDelete: () => void
}

export function ListCard({ list, onOpen, onEdit, onShare, onDuplicate, onDelete }: ListCardProps) {
  const isCompleted = list.status === 'completed'
  const itemCount = list.items.length
  const checkedCount = list.items.filter((item) => item.checked).length

  return (
    <article
      className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md ${
        isCompleted ? 'border-slate-200' : 'border-emerald-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-slate-900">{list.name}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{formatDate(list.date)}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
            isCompleted
              ? 'bg-slate-100 text-slate-600'
              : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {isCompleted ? 'COMPLETADA' : 'ACTIVA'}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-[11px] uppercase tracking-wide text-slate-500">ARTÍCULOS</dt>
          <dd className="font-semibold text-slate-900">
            {itemCount}
            {itemCount > 0 && checkedCount === itemCount && isCompleted
              ? ' · TODO LISTO'
              : ''}
          </dd>
        </div>
        <div className="rounded-lg bg-slate-50 px-3 py-2">
          <dt className="text-[11px] uppercase tracking-wide text-slate-500">ESTIMADO</dt>
          <dd className="font-semibold text-slate-900">{formatCurrency(list.totalAmount)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex gap-2">
        <button type="button" onClick={onOpen} className="btn-primary flex-[1.3] px-3">
          {isCompleted ? 'VER' : 'ABRIR'}
        </button>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Editar ${list.name}`}
          className="btn-icon flex-1"
          title="EDITAR"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onShare}
          aria-label={`Compartir ${list.name}`}
          className="btn-icon flex-1"
          title="COMPARTIR"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          aria-label={`Duplicar ${list.name}`}
          className="btn-icon flex-1"
          title="DUPLICAR"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Eliminar ${list.name}`}
          className="btn-icon btn-icon-danger flex-1"
          title="ELIMINAR"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" />
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            <path d="M10 11v6M14 11v6" />
          </svg>
        </button>
      </div>
    </article>
  )
}
