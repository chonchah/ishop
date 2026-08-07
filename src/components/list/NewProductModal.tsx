import { useEffect, useRef, useState, type FormEvent } from 'react'
import { normalize, toUpper } from '../../lib/normalize'
import type { ListItem, NewProductInput } from '../../lib/types'
import { Modal } from '../ui/Modal'

interface NewProductModalProps {
  open: boolean
  prefillName: string
  initialItem?: ListItem | null
  providers: string[]
  categories: string[]
  units: string[]
  addProvider: (value: string) => void
  addCategory: (value: string) => void
  addUnit: (value: string) => void
  onSubmit: (input: NewProductInput) => void
  onClose: () => void
}

export function NewProductModal({
  open,
  prefillName,
  initialItem,
  providers,
  categories,
  units,
  addProvider,
  addCategory,
  addUnit,
  onSubmit,
  onClose,
}: NewProductModalProps) {
  const [name, setName] = useState('')
  const [provider, setProvider] = useState('')
  const [category, setCategory] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [unit, setUnit] = useState('UN')
  const [price, setPrice] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    if (initialItem) {
      setName(initialItem.name)
      setProvider(initialItem.provider)
      setCategory(initialItem.category)
      setQuantity(String(initialItem.quantity))
      setUnit(initialItem.unit || 'PZA')
      setPrice(String(initialItem.price))
    } else {
      setName(prefillName)
      setProvider('')
      setCategory('')
      setQuantity('1')
      setUnit('PZA')
      setPrice('')
    }
    window.setTimeout(() => nameRef.current?.focus(), 0)
  }, [open, prefillName, initialItem])

  const isEdit = initialItem != null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = normalize(name)
    const cleanProvider = normalize(provider)
    const cleanCategory = normalize(category)
    const cleanUnit = normalize(unit) || 'UN'
    const parsedPrice = Number.parseFloat(price)
    const parsedQuantity = Number.parseFloat(quantity)
    if (!cleanName || !cleanProvider || !cleanCategory || !(parsedPrice >= 0) || !(parsedQuantity > 0)) {
      return
    }
    if (!providers.includes(cleanProvider)) addProvider(cleanProvider)
    if (!categories.includes(cleanCategory)) addCategory(cleanCategory)
    if (!units.includes(cleanUnit)) addUnit(cleanUnit)
    onSubmit({
      name: cleanName,
      provider: cleanProvider,
      category: cleanCategory,
      quantity: parsedQuantity,
      price: parsedPrice,
      unit: cleanUnit,
    })
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'EDITAR PRODUCTO' : 'REGISTRAR NUEVO PRODUCTO'}
      onClose={onClose}
      labelledBy="new-product-title"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="np-name" className="mb-1 block text-sm font-medium text-slate-700">
            NOMBRE DEL PRODUCTO
          </label>
          <input
            id="np-name"
            ref={nameRef}
            type="text"
            required
            autoComplete="off"
            value={name}
            onChange={(event) => setName(toUpper(event.target.value))}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="np-provider" className="mb-1 block text-sm font-medium text-slate-700">
            PROVEEDOR / TIENDA
          </label>
          <input
            id="np-provider"
            type="text"
            list="provider-options"
            required
            autoComplete="off"
            value={provider}
            onChange={(event) => setProvider(toUpper(event.target.value))}
            className="input"
            placeholder="WALMART"
          />
          <datalist id="provider-options">
            {providers.map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="np-category" className="mb-1 block text-sm font-medium text-slate-700">
            CATEGORÍA / DEPARTAMENTO
          </label>
          <input
            id="np-category"
            type="text"
            list="category-options"
            required
            autoComplete="off"
            value={category}
            onChange={(event) => setCategory(toUpper(event.target.value))}
            className="input"
            placeholder="LÁCTEOS"
          />
          <datalist id="category-options">
            {categories.map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="np-quantity" className="mb-1 block text-sm font-medium text-slate-700">
              CANTIDAD
            </label>
            <input
              id="np-quantity"
              type="number"
              min={0}
              step="any"
              required
              inputMode="decimal"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="np-unit" className="mb-1 block text-sm font-medium text-slate-700">
              UNIDAD
            </label>
            <input
              id="np-unit"
              type="text"
              list="unit-options"
              autoComplete="off"
              value={unit}
              onChange={(event) => setUnit(toUpper(event.target.value))}
              className="input"
              placeholder="G"
            />
            <datalist id="unit-options">
              {units.map((value) => (
                <option key={value} value={value} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="np-price" className="mb-1 block text-sm font-medium text-slate-700">
              PRECIO
            </label>
            <input
              id="np-price"
              type="number"
              min={0}
              step="0.01"
              required
              inputMode="decimal"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="input"
              placeholder="0.00"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            CANCELAR
          </button>
          <button type="submit" className="btn-primary">
            {isEdit ? 'GUARDAR CAMBIOS' : 'GUARDAR Y AGREGAR A LA LISTA'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
