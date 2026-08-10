import { forwardRef } from 'react'
import type { ListItem } from '../../lib/types'
import { formatCurrency, formatDate, formatQuantity } from '../../lib/format'
import { TICKET_WIDTH_PX } from '../../lib/ticket'

interface PrintableStoreGroup {
  provider: string
  categories: { category: string; items: ListItem[] }[]
}

interface PrintableListProps {
  name: string
  date: string
  totalAmount: number
  stores: PrintableStoreGroup[]
}

export const PrintableList = forwardRef<HTMLDivElement, PrintableListProps>(function PrintableList(
  { name, date, totalAmount, stores },
  ref,
) {
  const pendingTotal = stores.reduce(
    (sum, store) =>
      sum +
      store.categories.reduce(
        (s, group) =>
          s +
          group.items.reduce(
            (acc, item) => acc + (item.checked ? 0 : item.price * item.quantity),
            0,
          ),
        0,
      ),
    0,
  )

  return (
    <div aria-hidden="true" className="fixed left-[-9999px] top-0">
      <div
        ref={ref}
        className="bg-white text-black"
        style={{ width: TICKET_WIDTH_PX, fontFamily: "ui-sans-serif, system-ui, sans-serif" }}
      >
        <div className="px-5 py-4">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: '#555' }}>
            LISTA DE COMPRAS
          </p>
          <h1 className="mt-1 text-xl font-bold uppercase leading-snug">{name}</h1>
          <p className="mt-0.5 text-sm">{formatDate(date)}</p>
        </div>
        <div className="mt-3 border-t border-dashed" style={{ borderColor: '#999' }} />

        {stores.map((store) => {
          const storeSubtotal = store.categories.reduce(
            (sum, group) => sum + group.items.reduce((s, item) => s + item.price * item.quantity, 0),
            0,
          )
          return (
            <div key={store.provider} className="mt-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-bold uppercase">{store.provider}</h2>
                <span className="text-sm font-semibold">{formatCurrency(storeSubtotal)}</span>
              </div>
              {store.categories.map((group) => (
                <div key={group.category} className="mt-2">
                  <h3 className="text-[11px] font-semibold uppercase" style={{ color: '#555' }}>
                    {group.category}
                  </h3>
                  <ul className="mt-1">
                    {group.items.map((item) => (
                      <li key={item.id} className="flex justify-between gap-2 text-sm leading-snug">
                        <span
                          className="mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-black text-[10px] font-bold leading-none"
                          style={{ color: '#000' }}
                        >
                          {item.checked ? '✓' : ''}
                        </span>
                        <span className="flex-1">
                          <span className="font-medium">{item.name}</span>
                          <span className="block text-[11px]" style={{ color: '#666' }}>
                            {formatQuantity(item.quantity, item.unit || 'UN')}
                            {item.quantity !== 1 ? ` × ${formatCurrency(item.price)}` : ''}
                          </span>
                        </span>
                        <span className="font-semibold">{formatCurrency(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )
        })}

        <div className="mt-4 border-t-2 border-black pt-2">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-bold uppercase">TOTAL PENDIENTE</span>
            <span className="font-bold">{formatCurrency(pendingTotal)}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <span className="text-sm font-bold uppercase">TOTAL ESTIMADO</span>
            <span className="text-lg font-bold">{formatCurrency(totalAmount)}</span>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
})
