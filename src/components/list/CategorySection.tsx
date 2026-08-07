import type { ListItem } from '../../lib/types'
import { formatCurrency } from '../../lib/format'
import { ItemRow } from './ItemRow'

interface CategorySectionProps {
  category: string
  items: ListItem[]
  onUpdateItem: (item: ListItem) => void
  onRemoveItem: (itemId: string) => void
  onEditItem: (item: ListItem) => void
}

export function CategorySection({ category, items, onUpdateItem, onRemoveItem, onEditItem }: CategorySectionProps) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const doneCount = items.filter((item) => item.checked).length

  return (
    <div className="px-4 py-3">
      <header className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 print:text-black">
          {category}
          <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 print:hidden">
            {doneCount}/{items.length}
          </span>
        </h3>
        <span className="text-xs font-medium text-slate-600 print:text-black">{formatCurrency(subtotal)}</span>
      </header>
      <ul className="space-y-1">
        {items.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            onUpdate={(updated) => onUpdateItem(updated)}
            onRemove={() => onRemoveItem(item.id)}
            onEdit={() => onEditItem(item)}
          />
        ))}
      </ul>
    </div>
  )
}
