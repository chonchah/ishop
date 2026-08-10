import { useMemo, useRef, useState } from 'react'
import type { ListItem, NewProductInput, Product } from '../../lib/types'
import { formatCurrency, formatDate } from '../../lib/format'
import { normalize } from '../../lib/normalize'
import { newId } from '../../lib/db'
import { ItemSearch } from './ItemSearch'
import { NewProductModal } from './NewProductModal'
import { PrintableList } from './PrintableList'
import { downloadTicketPng } from '../../lib/ticket'
import { StoreSection } from './StoreSection'

interface ActiveListProps {
  list: {
    id: string
    name: string
    date: string
    status: 'active' | 'completed'
    totalAmount: number
    items: ListItem[]
  }
  products: Product[]
  findProductByName: (name: string) => Product | undefined
  saveProduct: (product: Product) => void
  providers: string[]
  categories: string[]
  units: string[]
  addProvider: (value: string) => void
  addCategory: (value: string) => void
  addUnit: (value: string) => void
  onBack: () => void
  onUpdateListMeta: (
    id: string,
    meta: Partial<Pick<{ name: string; date: string; status: 'active' | 'completed' }, 'name' | 'date' | 'status'>>,
  ) => void
  onAddItem: (listId: string, item: ListItem) => void
  onUpdateItem: (listId: string, item: ListItem) => void
  onRemoveItem: (listId: string, itemId: string) => void
}

interface StoreGroup {
  provider: string
  categories: { category: string; items: ListItem[] }[]
}

function groupItems(items: ListItem[]): StoreGroup[] {
  const byStore = new Map<string, Map<string, ListItem[]>>()
  for (const item of items) {
    const store = item.provider || 'SIN TIENDA'
    const category = item.category || 'SIN CATEGORÍA'
    let storeMap = byStore.get(store)
    if (!storeMap) {
      storeMap = new Map()
      byStore.set(store, storeMap)
    }
    let categoryItems = storeMap.get(category)
    if (!categoryItems) {
      categoryItems = []
      storeMap.set(category, categoryItems)
    }
    categoryItems.push(item)
  }
  return [...byStore.entries()]
    .map(([provider, categoryMap]) => ({
      provider,
      categories: [...categoryMap.entries()].map(([category, items]) => ({
        category,
        items,
      })),
    }))
    .sort((a, b) => a.provider.localeCompare(b.provider))
}

export function ActiveList({
  list,
  products,
  findProductByName,
  saveProduct,
  providers,
  categories,
  units,
  addProvider,
  addCategory,
  addUnit,
  onBack,
  onUpdateListMeta,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
}: ActiveListProps) {
  const [query, setQuery] = useState('')
  const [listFilter, setListFilter] = useState('')
  const [tab, setTab] = useState<'pending' | 'completed'>('pending')
  const [registeringName, setRegisteringName] = useState<string | null>(null)
  const [editingItem, setEditingItem] = useState<ListItem | null>(null)
  const [isGeneratingTicket, setIsGeneratingTicket] = useState(false)
  const processedRef = useRef('')
  const ticketRef = useRef<HTMLDivElement>(null)

  const checkedCount = list.items.filter((item) => item.checked).length
  const pendingCount = list.items.length - checkedCount
  const totalCount = list.items.length
  const selectedAmount = list.items.reduce(
    (sum, item) => (item.checked ? sum + item.price * item.quantity : sum),
    0,
  )
  const pendingAmount = list.totalAmount - selectedAmount

  const allStores = useMemo<StoreGroup[]>(() => groupItems(list.items), [list.items])

  const { pendingStores, completedStores, hasFilter } = useMemo(() => {
    const filter = normalize(listFilter)
    const items = filter
      ? list.items.filter(
          (item) =>
            item.name.includes(filter) ||
            item.provider.includes(filter) ||
            item.category.includes(filter),
        )
      : list.items
    return {
      pendingStores: groupItems(items.filter((item) => !item.checked)),
      completedStores: groupItems(items.filter((item) => item.checked)),
      hasFilter: filter !== '',
    }
  }, [list.items, listFilter])

  function handleSearchSubmit(raw: string) {
    const name = normalize(raw)
    if (!name || name === processedRef.current) return
    processedRef.current = name
    const existing = findProductByName(name)
    if (existing) {
      addExistingProduct(existing)
      setQuery('')
    } else {
      setRegisteringName(name)
    }
  }

  function handleSearchChange(value: string) {
    setQuery(value)
    processedRef.current = ''
  }

  function addExistingProduct(product: Product) {
    const item: ListItem = {
      id: newId(),
      productId: product.id,
      name: product.name,
      provider: product.provider,
      category: product.category,
      price: product.price,
      quantity: 1,
      unit: product.unit || 'UN',
      checked: false,
    }
    onAddItem(list.id, item)
  }

  function handleModalSubmit(input: NewProductInput) {
    const existing = findProductByName(input.name)
    if (editingItem) {
      const product: Product = {
        id: existing?.id ?? editingItem.productId,
        name: input.name,
        provider: input.provider,
        category: input.category,
        price: input.price,
        unit: input.unit,
      }
      saveProduct(product)
      onUpdateItem(list.id, {
        ...editingItem,
        name: input.name,
        provider: input.provider,
        category: input.category,
        price: input.price,
        quantity: input.quantity,
        unit: input.unit,
      })
    } else {
      const product: Product = {
        id: existing?.id ?? newId(),
        name: input.name,
        provider: input.provider,
        category: input.category,
        price: input.price,
        unit: input.unit,
      }
      saveProduct(product)
      const item: ListItem = {
        id: newId(),
        productId: product.id,
        name: product.name,
        provider: product.provider,
        category: product.category,
        price: product.price,
        quantity: input.quantity,
        unit: input.unit,
        checked: false,
      }
      onAddItem(list.id, item)
    }
    setRegisteringName(null)
    setEditingItem(null)
    setQuery('')
  }

  const isCompleted = list.status === 'completed'

  function renderStores(storeGroups: StoreGroup[]) {
    return storeGroups.map((store) => (
      <StoreSection
        key={store.provider}
        provider={store.provider}
        categories={store.categories}
        onUpdateItem={(item) => onUpdateItem(list.id, item)}
        onRemoveItem={(itemId) => onRemoveItem(list.id, itemId)}
        onEditItem={(item) => setEditingItem(item)}
      />
    ))
  }

  async function handleDownloadTicket() {
    if (!ticketRef.current || isGeneratingTicket) return
    setIsGeneratingTicket(true)
    try {
      const safeName = list.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'lista'
      await downloadTicketPng(ticketRef.current, `lista-${safeName}.png`)
    } catch (error) {
      console.error('No se pudo generar el PNG', error)
    } finally {
      setIsGeneratingTicket(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-6 print:max-w-none print:px-0 print:pb-4 print:pt-4">
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver a las listas"
            className="btn-icon print:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 print:text-black">
              {list.name}
            </h1>
            <p className="text-xs text-slate-500 print:text-black">{formatDate(list.date)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 print:hidden sm:shrink-0">
          <button type="button" onClick={() => window.print()} className="btn-secondary flex items-center gap-1.5">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9V2h12v7" />
              <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            IMPRIMIR
          </button>
          <button
            type="button"
            onClick={handleDownloadTicket}
            disabled={isGeneratingTicket}
            className="btn-secondary flex items-center gap-1.5 disabled:opacity-60"
          >
            {isGeneratingTicket ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-400 border-t-emerald-600" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <path d="M7 10l5 5 5-5" />
                <path d="M12 15V3" />
              </svg>
            )}
            {isGeneratingTicket ? 'GENERANDO…' : 'PNG'}
          </button>
        </div>
      </header>

      {isCompleted ? (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 print:hidden">
          <p className="text-sm text-slate-600">
            ESTA LISTA ESTÁ <span className="font-semibold">COMPLETADA</span>.
          </p>
          <button
            type="button"
            onClick={() => onUpdateListMeta(list.id, { status: 'active' })}
            className="btn-secondary"
          >
            REABRIR LISTA
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onUpdateListMeta(list.id, { status: 'completed' })}
          className="mb-4 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 print:hidden"
        >
          MARCAR COMO COMPLETADA
        </button>
      )}

      {totalCount > 0 && (
        <div className="mb-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100 print:hidden">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">
              {checkedCount} DE {totalCount} ARTÍCULOS
            </span>
            <span className="font-semibold text-slate-900">
              {formatCurrency(list.totalAmount)}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-emerald-600">
              ✓ SELECCIONADO {formatCurrency(selectedAmount)}
            </span>
            <span className="font-medium text-slate-500">PENDIENTE {formatCurrency(pendingAmount)}</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${totalCount ? (checkedCount / totalCount) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}

      <div className="print:hidden">
        <ItemSearch
          query={query}
          products={products}
          onChange={handleSearchChange}
          onSubmit={handleSearchSubmit}
        />
      </div>

      {totalCount > 0 && (
        <div className="mt-4 print:hidden">
          <label htmlFor="list-filter" className="mb-1 block text-sm font-medium text-slate-700">
            FILTRAR ARTÍCULOS DE LA LISTA
          </label>
          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              id="list-filter"
              type="text"
              autoComplete="off"
              value={listFilter}
              onChange={(event) => setListFilter(event.target.value)}
              className="input pl-10 pr-10"
              placeholder="FILTRA POR NOMBRE, TIENDA O CATEGORÍA"
            />
            {listFilter && (
              <button
                type="button"
                onClick={() => setListFilter('')}
                aria-label="Limpiar filtro"
                className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}

      {totalCount > 0 && (
        <div className="mb-4 mt-4 grid grid-cols-2 gap-2 print:hidden">
          <button
            type="button"
            onClick={() => setTab('pending')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              tab === 'pending'
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            PENDIENTES
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                tab === 'pending' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {pendingCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('completed')}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              tab === 'completed'
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            COMPLETADOS
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                tab === 'completed' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {checkedCount}
            </span>
          </button>
        </div>
      )}

      {totalCount === 0 ? (
        <p className="mt-10 text-center text-sm text-slate-500 print:text-black">
          AÚN NO HAY ARTÍCULOS. BUSCA UN PRODUCTO ARRIBA PARA COMENZAR TU LISTA.
        </p>
      ) : (
        <>
          <div className="mt-2 print:hidden">
            {tab === 'pending' ? (
              pendingStores.length === 0 ? (
                <p className="mt-10 text-center text-sm text-slate-500">
                  {hasFilter
                    ? `NO SE ENCONTRARON ARTÍCULOS PARA '${normalize(listFilter)}'`
                    : 'NO HAY ARTÍCULOS PENDIENTES'}
                </p>
              ) : (
                <div className="space-y-4">{renderStores(pendingStores)}</div>
              )
            ) : completedStores.length === 0 ? (
              <p className="mt-10 text-center text-sm text-slate-500">
                {hasFilter
                  ? `NO SE ENCONTRARON ARTÍCULOS PARA '${normalize(listFilter)}'`
                  : 'NO HAY ARTÍCULOS COMPLETADOS'}
              </p>
            ) : (
              <div className="space-y-4">{renderStores(completedStores)}</div>
            )}
          </div>

          <div className="mt-4 hidden print:block">
            <div className="space-y-3">{renderStores(allStores)}</div>
            <div className="mt-4 flex items-center justify-between border-t-2 border-black pt-2 text-base font-bold text-black">
              <span>TOTAL ESTIMADO</span>
              <span>{formatCurrency(list.totalAmount)}</span>
            </div>
          </div>
        </>
      )}

      <NewProductModal
        open={registeringName != null || editingItem != null}
        prefillName={registeringName ?? ''}
        initialItem={editingItem}
        providers={providers}
        categories={categories}
        units={units}
        addProvider={addProvider}
        addCategory={addCategory}
        addUnit={addUnit}
        onSubmit={handleModalSubmit}
        onClose={() => {
          processedRef.current = ''
          setRegisteringName(null)
          setEditingItem(null)
        }}
      />

      <PrintableList
        ref={ticketRef}
        name={list.name}
        date={list.date}
        totalAmount={list.totalAmount}
        stores={allStores}
      />
    </div>
  )
}
