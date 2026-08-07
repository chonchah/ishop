import { normalize } from '../../lib/normalize'
import type { Product } from '../../lib/types'

interface ItemSearchProps {
  query: string
  products: Product[]
  onChange: (value: string) => void
  onSubmit: (raw: string) => void
}

export function ItemSearch({ query, products, onChange, onSubmit }: ItemSearchProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(query)
      }}
      className="relative"
      role="search"
    >
      <label htmlFor="item-search" className="mb-1 block text-sm font-medium text-slate-700">
        AGREGAR UN ARTÍCULO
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
          id="item-search"
          type="text"
          list="product-options"
          autoComplete="off"
          role="combobox"
          aria-expanded="true"
          aria-label="Buscar productos"
          value={query}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => onSubmit(query)}
          className="input pl-10"
          placeholder="ESCRIBE EL NOMBRE DEL PRODUCTO, EJ. LECHE"
        />
        <datalist id="product-options">
          {products.map((product) => (
            <option key={product.id} value={product.name} />
          ))}
        </datalist>
      </div>
      <p className="mt-1 text-xs text-slate-400">
        {normalize(query) ? (
          products.some((p) => p.name === normalize(query)) ? (
            'PRODUCTO CONOCIDO: SE AGREGARÁ CON SUS DATOS GUARDADOS.'
          ) : (
            'PRODUCTO NUEVO: SE ABRIRÁ EL FORMULARIO DE REGISTRO.'
          )
        ) : (
          'CONSEJO: ESCRIBE UN PRODUCTO CONOCIDO PARA AGREGARLO AL INSTANTE.'
        )}
      </p>
    </form>
  )
}
