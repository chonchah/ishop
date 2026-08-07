import type { ListItem } from '../../lib/types'
import { formatCurrency } from '../../lib/format'
import { CategorySection } from './CategorySection'

interface StoreSectionProps {
  provider: string
  categories: { category: string; items: ListItem[] }[]
  onUpdateItem: (item: ListItem) => void
  onRemoveItem: (itemId: string) => void
  onEditItem: (item: ListItem) => void
}

export function StoreSection({ provider, categories, onUpdateItem, onRemoveItem, onEditItem }: StoreSectionProps) {
  const storeSubtotal = categories.reduce(
    (sum, group) => sum + group.items.reduce((s, item) => s + item.price * item.quantity, 0),
    0,
  )
  const doneCount = categories.reduce(
    (sum, group) => sum + group.items.filter((item) => item.checked).length,
    0,
  )
  const itemCount = categories.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 print:bg-transparent print:shadow-none print:ring-0">
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3 print:border-black print:bg-transparent">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 print:hidden">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l1.5-4.5A2 2 0 016.4 3h11.2a2 2 0 011.9 1.5L21 9" />
              <path d="M3 9v10a2 2 0 002 2h14a2 2 0 002-2V9" />
              <path d="M3 9h18" />
            </svg>
          </span>
          <h2 className="truncate text-sm font-semibold text-slate-900 print:text-black">{provider}</h2>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500 print:text-black">
            {doneCount}/{itemCount}
          </span>
          <span className="font-semibold text-slate-900 print:text-black">{formatCurrency(storeSubtotal)}</span>
        </div>
      </header>

      <div className="divide-y divide-slate-100">
        {categories.map((group) => (
          <CategorySection
            key={group.category}
            category={group.category}
            items={group.items}
            onUpdateItem={onUpdateItem}
            onRemoveItem={onRemoveItem}
            onEditItem={onEditItem}
          />
        ))}
      </div>
    </section>
  )
}
