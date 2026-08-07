import { openDB, type IDBPDatabase } from 'idb'
import type { Product, ShoppingList } from './types'

const DB_NAME = 'ishop'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase> | null = null

function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('products')) {
          db.createObjectStore('products', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('shopping_lists')) {
          db.createObjectStore('shopping_lists', { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

export async function getAllProducts(): Promise<Product[]> {
  return (await getDB()).getAll('products')
}

export async function putProduct(product: Product): Promise<void> {
  await (await getDB()).put('products', product)
}

export async function getAllLists(): Promise<ShoppingList[]> {
  return (await getDB()).getAll('shopping_lists')
}

export async function putList(list: ShoppingList): Promise<void> {
  await (await getDB()).put('shopping_lists', list)
}

export async function deleteList(id: string): Promise<void> {
  await (await getDB()).delete('shopping_lists', id)
}

export function newId(): string {
  return crypto.randomUUID()
}
