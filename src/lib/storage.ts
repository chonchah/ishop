import type { ReferenceKey } from './types'
import { normalize } from './normalize'

export const SEED_CATEGORIES: string[] = [
  'ABARROTES',
  'FRUTAS Y VERDURAS',
  'CARNES, PESCADOS Y MARISCOS',
  'SALCHICHONERÍA Y CARNES FRÍAS',
  'LÁCTEOS',
  'PANADERÍA Y TORTILLERÍA',
  'CONGELADOS Y COMIDA RÁPIDA',
  'BEBIDAS, JUGOS, REFRESCOS Y VINOS Y LICORES',
  'MONEX, ARTÍCULOS DE LIMPIEZA Y CUIDADO DEL HOGAR',
  'MUEBLES, DECORACIÓN Y BLANCOS',
  'ELECTRÓNICA, PANTALLAS, AUDIO Y CÓMPUTO',
  'LÍNEA BLANCA Y ELECTRODOMÉSTICOS',
  'FERRETERÍA, AUTOS Y JARDINERÍA',
  'JUGUETERÍA Y BEBÉS',
  'DEPORTES, AIRE LIBRE Y ACCESORIOS PARA FIESTAS',
  'ROPA, CALZADO Y ACCESORIOS',
  'FARMACIA, SALUD Y PRIMEROS AUXILIOS',
  'CUIDADO PERSONAL, BELLEZA Y COSMÉTICOS',
  'MASCOTAS Y ALIMENTOS PARA ANIMALES',
]

export const SEED_UNITS: string[] = ['UN', 'G', 'KG', 'ML', 'L', 'LB', 'OZ', 'PZA', 'PACK']

const SEEDS: Record<ReferenceKey, string[]> = {
  providers: [],
  categories: SEED_CATEGORIES,
  units: SEED_UNITS,
}

const STORAGE_KEY: Record<ReferenceKey, string> = {
  providers: 'ishop:providers',
  categories: 'ishop:categories',
  units: 'ishop:units',
}

function read(key: ReferenceKey): string[] {
  const raw = localStorage.getItem(STORAGE_KEY[key])
  if (raw === null) return SEEDS[key]
  try {
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string')
    }
  } catch {
    // ignore corrupted storage
  }
  return SEEDS[key]
}

export function getReferenceList(key: ReferenceKey): string[] {
  return read(key)
}

export function addReferenceValue(key: ReferenceKey, value: string): string[] {
  const normalized = normalize(value)
  const current = read(key)
  const next = normalized && !current.includes(normalized) ? [...current, normalized] : current
  next.sort((a, b) => a.localeCompare(b))
  localStorage.setItem(STORAGE_KEY[key], JSON.stringify(next))
  return next
}
