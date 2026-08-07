import { useCallback, useEffect, useState } from 'react'
import { getAllProducts, putProduct } from '../lib/db'
import type { Product } from '../lib/types'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    getAllProducts().then((loaded) => {
      if (!cancelled) {
        setProducts(loaded)
        setReady(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  const saveProduct = useCallback((product: Product) => {
    void putProduct(product)
    setProducts((current) => {
      const index = current.findIndex((p) => p.id === product.id)
      if (index === -1) return [...current, product]
      const next = [...current]
      next[index] = product
      return next
    })
  }, [])

  const findByName = useCallback(
    (name: string): Product | undefined => {
      const normalized = name.trim().toUpperCase()
      return products.find((p) => p.name === normalized)
    },
    [products],
  )

  return { products, ready, saveProduct, findByName }
}
