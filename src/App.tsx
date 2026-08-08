import { useState } from 'react'
import { Dashboard } from './components/dashboard/Dashboard'
import { ActiveList } from './components/list/ActiveList'
import { useProducts } from './hooks/useProducts'
import { useShoppingLists } from './hooks/useShoppingLists'
import { useReferenceLists } from './hooks/useReferenceLists'
import type { ListItem } from './lib/types'

type View = { name: 'dashboard' } | { name: 'list'; listId: string }

function LoadingScreen() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-50">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
      <p className="text-sm text-slate-500">CARGANDO TUS DATOS DE COMPRAS…</p>
    </div>
  )
}

export default function App() {
  const {
    products,
    ready: productsReady,
    saveProduct,
    findByName,
  } = useProducts()
  const {
    lists,
    ready: listsReady,
    createList,
    updateListMeta,
    removeList,
    duplicateList,
    importList,
    addListItem,
    updateListItem,
    removeListItem,
  } = useShoppingLists()
  const providers = useReferenceLists('providers')
  const categories = useReferenceLists('categories')
  const units = useReferenceLists('units')

  const [view, setView] = useState<View>({ name: 'dashboard' })

  if (!productsReady || !listsReady) return <LoadingScreen />

  const currentList =
    view.name === 'list' ? lists.find((list) => list.id === view.listId) : undefined

  function handleCreateList(name: string, date: string) {
    return createList(name, date)
  }

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-slate-50 print:bg-white">
      {view.name === 'dashboard' || !currentList ? (
        <div className="print:hidden">
          <Dashboard
            lists={lists}
            onCreateList={handleCreateList}
            onUpdateList={updateListMeta}
            onDeleteList={removeList}
            onDuplicateList={duplicateList}
            onImportList={importList}
            onOpenList={(id) => setView({ name: 'list', listId: id })}
          />
        </div>
      ) : (
        <ActiveList
          list={currentList}
          products={products}
          findProductByName={findByName}
          saveProduct={saveProduct}
          providers={providers.values}
          categories={categories.values}
          units={units.values}
          addProvider={providers.addValue}
          addCategory={categories.addValue}
          addUnit={units.addValue}
          onBack={() => setView({ name: 'dashboard' })}
          onUpdateListMeta={updateListMeta}
          onAddItem={(listId: string, item: ListItem) => addListItem(listId, item)}
          onUpdateItem={(listId: string, item: ListItem) => updateListItem(listId, item)}
          onRemoveItem={(listId: string, itemId: string) => removeListItem(listId, itemId)}
        />
      )}
    </div>
  )
}
