'use client'

import { useCallback, useMemo } from 'react'
import { useLocalStorage } from 'react-use-storage'

import {
  CatalogProduct,
  CatalogState,
  CategoryData,
  EMPTY_CATALOG,
  MenuData
} from '@/types/catalog'

const STORAGE_KEY = 'catalog'

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const nextId = (existing: { id: number }[]): number =>
  existing.reduce((max, item) => Math.max(max, item.id), 0) + 1

export interface UseCatalog {
  catalog: CatalogState
  menus: MenuData[]
  categories: CategoryData[]
  products: CatalogProduct[]
  getMenu: (menuId: string) => MenuData | undefined
  getProductsByMenu: (menuId: string) => CatalogProduct[]
  createMenu: (name: string) => MenuData | null
  renameMenu: (menuId: string, name: string) => void
  deleteMenu: (menuId: string) => void
  createCategory: (name: string) => CategoryData | null
  renameCategory: (categoryId: number, name: string) => void
  deleteCategory: (categoryId: number) => void
  createProduct: (data: Omit<CatalogProduct, 'id'>) => CatalogProduct
  updateProduct: (
    productId: number,
    data: Partial<Omit<CatalogProduct, 'id'>>
  ) => void
  deleteProduct: (productId: number) => void
  resetCatalog: () => void
}

export function useCatalog(): UseCatalog {
  const [stored, setStored] = useLocalStorage<CatalogState>(
    STORAGE_KEY,
    EMPTY_CATALOG
  )

  const catalog = stored ?? EMPTY_CATALOG

  const update = useCallback(
    (mutator: (prev: CatalogState) => CatalogState) => {
      setStored(mutator(catalog))
    },
    [catalog, setStored]
  )

  const getMenu = useCallback(
    (menuId: string) => catalog.menus.find(m => m.id === menuId),
    [catalog.menus]
  )

  const getProductsByMenu = useCallback(
    (menuId: string) => catalog.products.filter(p => p.menu_id === menuId),
    [catalog.products]
  )

  const createMenu = useCallback(
    (name: string): MenuData | null => {
      const trimmed = name.trim()
      if (!trimmed) return null
      let id = slugify(trimmed)
      if (!id) return null
      const existingIds = new Set(catalog.menus.map(m => m.id))
      if (existingIds.has(id)) {
        let suffix = 2
        while (existingIds.has(`${id}-${suffix}`)) suffix += 1
        id = `${id}-${suffix}`
      }
      const menu: MenuData = { id, name: trimmed }
      update(prev => ({ ...prev, menus: [...prev.menus, menu] }))
      return menu
    },
    [catalog.menus, update]
  )

  const renameMenu = useCallback(
    (menuId: string, name: string) => {
      const trimmed = name.trim()
      if (!trimmed) return
      update(prev => ({
        ...prev,
        menus: prev.menus.map(m =>
          m.id === menuId ? { ...m, name: trimmed } : m
        )
      }))
    },
    [update]
  )

  const deleteMenu = useCallback(
    (menuId: string) => {
      update(prev => ({
        ...prev,
        menus: prev.menus.filter(m => m.id !== menuId),
        products: prev.products.filter(p => p.menu_id !== menuId)
      }))
    },
    [update]
  )

  const createCategory = useCallback(
    (name: string): CategoryData | null => {
      const trimmed = name.trim()
      if (!trimmed) return null
      const id = nextId(catalog.categories)
      const category: CategoryData = { id, name: trimmed }
      update(prev => ({ ...prev, categories: [...prev.categories, category] }))
      return category
    },
    [catalog.categories, update]
  )

  const renameCategory = useCallback(
    (categoryId: number, name: string) => {
      const trimmed = name.trim()
      if (!trimmed) return
      update(prev => ({
        ...prev,
        categories: prev.categories.map(c =>
          c.id === categoryId ? { ...c, name: trimmed } : c
        )
      }))
    },
    [update]
  )

  const deleteCategory = useCallback(
    (categoryId: number) => {
      update(prev => ({
        ...prev,
        categories: prev.categories.filter(c => c.id !== categoryId),
        products: prev.products.filter(p => p.category_id !== categoryId)
      }))
    },
    [update]
  )

  const createProduct = useCallback(
    (data: Omit<CatalogProduct, 'id'>): CatalogProduct => {
      const id = nextId(catalog.products)
      const product: CatalogProduct = { ...data, id }
      update(prev => ({ ...prev, products: [...prev.products, product] }))
      return product
    },
    [catalog.products, update]
  )

  const updateProduct = useCallback(
    (productId: number, data: Partial<Omit<CatalogProduct, 'id'>>) => {
      update(prev => ({
        ...prev,
        products: prev.products.map(p =>
          p.id === productId ? { ...p, ...data } : p
        )
      }))
    },
    [update]
  )

  const deleteProduct = useCallback(
    (productId: number) => {
      update(prev => ({
        ...prev,
        products: prev.products.filter(p => p.id !== productId)
      }))
    },
    [update]
  )

  const resetCatalog = useCallback(() => {
    setStored(EMPTY_CATALOG)
  }, [setStored])

  return useMemo(
    () => ({
      catalog,
      menus: catalog.menus,
      categories: catalog.categories,
      products: catalog.products,
      getMenu,
      getProductsByMenu,
      createMenu,
      renameMenu,
      deleteMenu,
      createCategory,
      renameCategory,
      deleteCategory,
      createProduct,
      updateProduct,
      deleteProduct,
      resetCatalog
    }),
    [
      catalog,
      getMenu,
      getProductsByMenu,
      createMenu,
      renameMenu,
      deleteMenu,
      createCategory,
      renameCategory,
      deleteCategory,
      createProduct,
      updateProduct,
      deleteProduct,
      resetCatalog
    ]
  )
}
