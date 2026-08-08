export type Status = 'active' | 'completed'

export interface Product {
  id: string
  name: string
  provider: string
  category: string
  price: number
  unit: string
}

export interface ListItem {
  id: string
  productId: string
  name: string
  provider: string
  category: string
  price: number
  quantity: number
  unit: string
  checked: boolean
}

export interface ShoppingList {
  id: string
  name: string
  date: string
  status: Status
  totalAmount: number
  items: ListItem[]
}

export interface NewProductInput {
  name: string
  provider: string
  category: string
  quantity: number
  price: number
  unit: string
}

export interface PortableListItem {
  name: string
  provider: string
  category: string
  price: number
  quantity: number
  unit: string
  checked: boolean
}

export interface PortableList {
  v: 1
  list: {
    name: string
    date: string
    status: Status
    items: PortableListItem[]
  }
}

export type ReferenceKey = 'providers' | 'categories' | 'units'
