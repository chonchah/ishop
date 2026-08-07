import { useEffect, useState } from 'react'
import type { ListItem } from '../../lib/types'
import { formatCurrency, formatQuantity } from '../../lib/format'

const METRIC_UNITS = new Set([
  'KG', 'KILO', 'KILOS', 'KILOGRAMO', 'KILOGRAMOS',
  'G', 'GR', 'GRS', 'GRAMO', 'GRAMOS',
  'L', 'LT', 'LTRO', 'LITRO', 'LITROS',
  'ML', 'MILILITRO', 'MILILITROS',
  'OZ', 'OZAS', 'LB', 'LBS', 'LIBRA', 'LIBRAS',
])

function formatQuantityInput(value: number): string {
  return String(Math.round(value * 1000) / 1000)
}

function stepFor(quantity: number, unit?: string): number {
  if (!METRIC_UNITS.has((unit || 'UN').toUpperCase())) return 1
  const abs = Math.abs(quantity)
  if (abs < 1) return 0.05
  const magnitude = Math.pow(10, Math.floor(Math.log10(abs)))
  return Math.max(1, magnitude / 5)
}

interface ItemRowProps {
  item: ListItem
  onUpdate: (item: ListItem) => void
  onRemove: () => void
  onEdit: () => void
}

export function ItemRow({ item, onUpdate, onRemove, onEdit }: ItemRowProps) {
  const [qtyDraft, setQtyDraft] = useState(String(item.quantity))
  const [qtyFocused, setQtyFocused] = useState(false)
  const unit = item.unit || 'UN'

  useEffect(() => {
    if (!qtyFocused) setQtyDraft(String(item.quantity))
  }, [item.quantity, qtyFocused])

  function commitQuantity(raw: string) {
    setQtyDraft(raw)
    const parsed = Number.parseFloat(raw)
    if (Number.isFinite(parsed) && parsed >= 0) {
      onUpdate({ ...item, quantity: parsed })
    }
  }

  function bumpQuantity(direction: number) {
    const parsed = Number.parseFloat(qtyDraft)
    const base = Number.isFinite(parsed) ? parsed : item.quantity
    const step = stepFor(base, unit)
    const next = Math.max(0, base + direction * step)
    setQtyDraft(formatQuantityInput(next))
    onUpdate({ ...item, quantity: next })
  }

  const lineTotal = item.price * item.quantity

  return (
    <li
      className={`rounded-lg px-2 py-1.5 transition print:bg-transparent ${
        item.checked ? 'bg-emerald-50/60' : 'hover:bg-slate-50'
      }`}
    >
      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          checked={item.checked}
          onChange={(event) => onUpdate({ ...item, checked: event.target.checked })}
          aria-label={`Marcar ${item.name} como revisado`}
          className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600"
        />

        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-medium print:text-black ${
              item.checked ? 'text-slate-400 line-through' : 'text-slate-800'
            }`}
          >
            {item.name}
          </p>
          {item.quantity !== 1 && (
            <p className="text-[11px] text-slate-400 print:text-black">
              {formatCurrency(item.price)} / {unit}
            </p>
          )}
        </div>

        <span className="hidden shrink-0 pt-0.5 text-sm font-semibold tabular-nums text-black print:inline">
          {formatQuantity(item.quantity, unit)}
        </span>

        <span className="shrink-0 pt-0.5 text-sm font-semibold tabular-nums text-slate-900 print:text-black">
          {formatCurrency(lineTotal)}
        </span>
      </div>

      <div className="ml-6 mt-1.5 flex items-center justify-between print:hidden">
        <div className="flex shrink-0 items-center rounded-lg border border-slate-200">
          <button
            type="button"
            onClick={() => bumpQuantity(-1)}
            disabled={item.quantity <= 0}
            aria-label={`Disminuir cantidad de ${item.name}`}
            className="flex h-8 w-8 items-center justify-center text-slate-600 transition hover:bg-slate-100 disabled:opacity-30"
          >
            −
          </button>
          <input
            type="number"
            min={0}
            step={stepFor(item.quantity, unit)}
            inputMode="decimal"
            aria-label={`Cantidad de ${item.name}`}
            value={qtyDraft}
            onChange={(event) => commitQuantity(event.target.value)}
            onFocus={() => setQtyFocused(true)}
            onBlur={() => {
              setQtyFocused(false)
              const parsed = Number.parseFloat(qtyDraft)
              if (!(Number.isFinite(parsed) && parsed >= 0)) {
                setQtyDraft(String(item.quantity))
              }
            }}
            className="w-12 rounded border-0 bg-transparent px-0 text-center text-sm font-semibold tabular-nums text-slate-900 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => bumpQuantity(1)}
            aria-label={`Aumentar cantidad de ${item.name}`}
            className="flex h-8 w-8 items-center justify-center text-slate-600 transition hover:bg-slate-100"
          >
            +
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Editar ${item.name}`}
            className="flex h-7 w-7 items-center justify-center rounded text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onRemove}
            aria-label={`Quitar ${item.name} de la lista`}
            className="flex h-7 w-7 items-center justify-center rounded text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
              <path d="M10 11v6M14 11v6" />
            </svg>
          </button>
        </div>
      </div>
    </li>
  )
}
