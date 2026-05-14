import { AvailableCurrencies } from './config'

export interface MenuData {
  id: string
  name: string
}

export interface CategoryData {
  id: number
  name: string
}

export interface CatalogProduct {
  id: number
  menu_id: string
  category_id: number
  name: string
  description: string
  price: {
    value: number
    currency: AvailableCurrencies
  }
}

export interface CatalogState {
  version: 1
  menus: MenuData[]
  categories: CategoryData[]
  products: CatalogProduct[]
}

export const EMPTY_CATALOG: CatalogState = {
  version: 1,
  menus: [],
  categories: [],
  products: []
}
