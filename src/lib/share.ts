import type { PortableList, PortableListItem, ShoppingList } from './types'
import { normalize } from './normalize'

const PLAIN_PREFIX = 'J1:'
const GZIP_PREFIX = 'Z1:'
const SAFE_PLAIN_BYTES = 1800
const SAFE_GZIP_BYTES = 2000

function bytesLength(text: string): number {
  return new TextEncoder().encode(text).length
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function compress(text: string): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate'))
  return new Response(stream).arrayBuffer().then((buffer) => new Uint8Array(buffer))
}

function decompress(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
  return new Response(stream).text()
}

export function toPortableList(list: ShoppingList): PortableList {
  return {
    v: 1,
    list: {
      name: normalize(list.name),
      date: list.date,
      status: list.status,
      items: list.items.map((item) => ({
        name: item.name,
        provider: item.provider,
        category: item.category,
        price: item.price,
        quantity: item.quantity,
        unit: item.unit || 'UN',
        checked: item.checked,
      })),
    },
  }
}

export async function serializeList(list: ShoppingList): Promise<string> {
  const json = JSON.stringify(toPortableList(list))
  if (bytesLength(json) <= SAFE_PLAIN_BYTES) return PLAIN_PREFIX + json
  if (typeof CompressionStream === 'undefined') {
    throw new Error('La lista es demasiado grande para un código QR')
  }
  const payload = toBase64(await compress(json))
  if (bytesLength(payload) > SAFE_GZIP_BYTES) {
    throw new Error('La lista es demasiado grande para un código QR')
  }
  return GZIP_PREFIX + payload
}

function isValidPortable(value: unknown): value is PortableList {
  if (typeof value !== 'object' || value === null) return false
  const root = value as { v?: unknown; list?: unknown }
  if (root.v !== 1 || typeof root.list !== 'object' || root.list === null) return false
  const list = root.list as { name?: unknown; date?: unknown; status?: unknown; items?: unknown }
  if (typeof list.name !== 'string' || list.name.trim() === '') return false
  if (typeof list.date !== 'string' || !Array.isArray(list.items)) return false
  if (list.status !== 'active' && list.status !== 'completed') return false
  return list.items.every((item) => {
    const it = item as Record<string, unknown>
    return (
      typeof it === 'object' &&
      it !== null &&
      typeof it.name === 'string' &&
      typeof it.provider === 'string' &&
      typeof it.category === 'string' &&
      typeof it.quantity === 'number' &&
      typeof it.price === 'number' &&
      typeof it.unit === 'string' &&
      typeof it.checked === 'boolean'
    )
  })
}

export async function deserializeShare(text: string): Promise<PortableList> {
  if (!text) throw new Error('El código QR está vacío')
  let json: string
  if (text.startsWith(GZIP_PREFIX)) {
    json = await decompress(fromBase64(text.slice(GZIP_PREFIX.length)))
  } else if (text.startsWith(PLAIN_PREFIX)) {
    json = text.slice(PLAIN_PREFIX.length)
  } else {
    json = text
  }
  let value: unknown
  try {
    value = JSON.parse(json)
  } catch {
    throw new Error('El código QR no contiene una lista válida')
  }
  if (!isValidPortable(value)) throw new Error('El código QR no contiene una lista válida')
  const items: PortableListItem[] = value.list.items
    .map((item) => ({
      name: normalize(item.name),
      provider: normalize(item.provider),
      category: normalize(item.category),
      unit: normalize(item.unit) || 'UN',
      price: Math.max(0, Number(item.price) || 0),
      quantity: Math.max(0, Number(item.quantity) || 0),
      checked: Boolean(item.checked),
    }))
    .filter((item) => item.name !== '')
  if (items.length === 0) throw new Error('La lista no tiene artículos')
  return {
    v: 1,
    list: {
      name: normalize(value.list.name),
      date: value.list.date,
      status: value.list.status,
      items,
    },
  }
}
