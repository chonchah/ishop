import { useCallback, useEffect, useState } from 'react'
import { deleteList as dbDeleteList, getAllLists, newId, putList } from '../lib/db'
import { todayISO } from '../lib/format'
import type { ListItem, PortableList, ShoppingList } from '../lib/types'

function computeTotal(items: ListItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

export function useShoppingLists() {
  const [lists, setLists] = useState<ShoppingList[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    getAllLists().then((loaded) => {
      if (!cancelled) {
        setLists(loaded)
        setReady(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  const persist = useCallback((list: ShoppingList) => {
    void putList(list)
    setLists((current) => {
      const index = current.findIndex((l) => l.id === list.id)
      if (index === -1) return [...current, list]
      const next = [...current]
      next[index] = list
      return next
    })
  }, [])

  const createList = useCallback(
    (name: string, date: string): ShoppingList => {
      const list: ShoppingList = {
        id: newId(),
        name,
        date,
        status: 'active',
        totalAmount: 0,
        items: [],
      }
      persist(list)
      return list
    },
    [persist],
  )

  const updateListMeta = useCallback(
    (id: string, meta: Partial<Pick<ShoppingList, 'name' | 'date' | 'status'>>) => {
      setLists((current) => {
        const next = current.map((list) =>
          list.id === id ? { ...list, ...meta } : list,
        )
        const changed = next.find((l) => l.id === id)
        if (changed) void putList(changed)
        return next
      })
    },
    [],
  )

  const removeList = useCallback(
    (id: string) => {
      void dbDeleteList(id)
      setLists((current) => current.filter((list) => list.id !== id))
    },
    [],
  )

  const duplicateList = useCallback(
    (id: string) => {
      setLists((current) => {
        const source = current.find((l) => l.id === id)
        if (!source) return current
        const clone: ShoppingList = {
          ...source,
          id: newId(),
          name: `${source.name} (COPIA)`,
          date: todayISO(),
          status: 'active',
          items: source.items.map((item) => ({ ...item, checked: false })),
        }
        void putList(clone)
        return [...current, clone]
      })
    },
    [],
  )

  const addListItem = useCallback(
    (listId: string, item: ListItem) => {
      setLists((current) =>
        current.map((list) => {
          if (list.id !== listId) return list
          const items = [...list.items, item]
          const next = { ...list, items, totalAmount: computeTotal(items) }
          void putList(next)
          return next
        }),
      )
    },
    [],
  )

  const updateListItem = useCallback(
    (listId: string, updated: ListItem) => {
      setLists((current) =>
        current.map((list) => {
          if (list.id !== listId) return list
          const items = list.items.map((item) =>
            item.id === updated.id ? updated : item,
          )
          const next = { ...list, items, totalAmount: computeTotal(items) }
          void putList(next)
          return next
        }),
      )
    },
    [],
  )

  const removeListItem = useCallback(
    (listId: string, itemId: string) => {
      setLists((current) =>
        current.map((list) => {
          if (list.id !== listId) return list
          const items = list.items.filter((item) => item.id !== itemId)
          const next = { ...list, items, totalAmount: computeTotal(items) }
          void putList(next)
          return next
        }),
      )
    },
    [],
  )

  const importList = useCallback(
    (portable: PortableList): ShoppingList => {
      const items: ListItem[] = portable.list.items.map((item) => ({
        id: newId(),
        productId: newId(),
        name: item.name,
        provider: item.provider,
        category: item.category,
        price: item.price,
        quantity: item.quantity,
        unit: item.unit || 'UN',
        checked: Boolean(item.checked),
      }))
      const list: ShoppingList = {
        id: newId(),
        name: portable.list.name,
        date: portable.list.date,
        status: portable.list.status,
        items,
        totalAmount: computeTotal(items),
      }
      persist(list)
      return list
    },
    [persist],
  )

  return {
    lists,
    ready,
    createList,
    updateListMeta,
    removeList,
    duplicateList,
    importList,
    addListItem,
    updateListItem,
    removeListItem,
  }
}
