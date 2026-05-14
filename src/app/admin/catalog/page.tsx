'use client'

import { useMemo, useState } from 'react'

import {
  Button,
  Card,
  Divider,
  Flex,
  Heading,
  Sheet,
  Text
} from '@/components/UI'
import Container from '@/components/Layout/Container'
import Input from '@/components/UI/Input'
import Navbar from '@/components/Layout/Navbar'

import { useCatalog } from '@/hooks/useCatalog'
import { CatalogProduct } from '@/types/catalog'
import {
  AvailableCurrencies,
  CurrenciesList
} from '@/types/config'

import theme from '@/styles/theme'

type Tab = 'menus' | 'categories' | 'products'

interface ProductFormState {
  id: number | null
  menu_id: string
  category_id: number | ''
  name: string
  description: string
  priceValue: string
  priceCurrency: AvailableCurrencies
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  id: null,
  menu_id: '',
  category_id: '',
  name: '',
  description: '',
  priceValue: '',
  priceCurrency: 'SAT'
}

export default function CatalogAdminPage() {
  const {
    menus,
    categories,
    products,
    createMenu,
    renameMenu,
    deleteMenu,
    createCategory,
    renameCategory,
    deleteCategory,
    createProduct,
    updateProduct,
    deleteProduct
  } = useCatalog()

  const [tab, setTab] = useState<Tab>('menus')

  const [newMenuName, setNewMenuName] = useState('')
  const [newCategoryName, setNewCategoryName] = useState('')

  const [productSheetOpen, setProductSheetOpen] = useState(false)
  const [productForm, setProductForm] =
    useState<ProductFormState>(EMPTY_PRODUCT_FORM)

  const [productFilterMenu, setProductFilterMenu] = useState<string>('')

  const visibleProducts = useMemo(
    () =>
      productFilterMenu
        ? products.filter(p => p.menu_id === productFilterMenu)
        : products,
    [products, productFilterMenu]
  )

  const openCreateProduct = () => {
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      menu_id: productFilterMenu || menus[0]?.id || '',
      category_id: categories[0]?.id ?? ''
    })
    setProductSheetOpen(true)
  }

  const openEditProduct = (product: CatalogProduct) => {
    setProductForm({
      id: product.id,
      menu_id: product.menu_id,
      category_id: product.category_id,
      name: product.name,
      description: product.description,
      priceValue: String(product.price.value),
      priceCurrency: product.price.currency
    })
    setProductSheetOpen(true)
  }

  const closeProductSheet = () => {
    setProductSheetOpen(false)
    setProductForm(EMPTY_PRODUCT_FORM)
  }

  const handleSaveProduct = () => {
    const name = productForm.name.trim()
    const priceValue = Number(productForm.priceValue)
    if (!name) {
      alert('El nombre es obligatorio')
      return
    }
    if (!productForm.menu_id) {
      alert('Elegí un menú')
      return
    }
    if (productForm.category_id === '' || Number.isNaN(productForm.category_id)) {
      alert('Elegí una categoría')
      return
    }
    if (!Number.isFinite(priceValue) || priceValue < 0) {
      alert('Precio inválido')
      return
    }

    const payload = {
      menu_id: productForm.menu_id,
      category_id: Number(productForm.category_id),
      name,
      description: productForm.description.trim(),
      price: {
        value: priceValue,
        currency: productForm.priceCurrency
      }
    }

    if (productForm.id === null) {
      createProduct(payload)
    } else {
      updateProduct(productForm.id, payload)
    }
    closeProductSheet()
  }

  const handleAddMenu = () => {
    const created = createMenu(newMenuName)
    if (created) setNewMenuName('')
  }

  const handleAddCategory = () => {
    const created = createCategory(newCategoryName)
    if (created) setNewCategoryName('')
  }

  return (
    <>
      <Navbar showBackPage={true}>
        <Heading as="h5">Catálogo</Heading>
      </Navbar>
      <Container size="small">
        <Divider y={16} />
        <Flex gap={8}>
          <Button
            variant={tab === 'menus' ? 'filled' : 'bezeled'}
            color="secondary"
            size="small"
            onClick={() => setTab('menus')}
          >
            Menús ({menus.length})
          </Button>
          <Button
            variant={tab === 'categories' ? 'filled' : 'bezeled'}
            color="secondary"
            size="small"
            onClick={() => setTab('categories')}
          >
            Categorías ({categories.length})
          </Button>
          <Button
            variant={tab === 'products' ? 'filled' : 'bezeled'}
            color="secondary"
            size="small"
            onClick={() => setTab('products')}
          >
            Productos ({products.length})
          </Button>
        </Flex>
        <Divider y={16} />

        {tab === 'menus' && (
          <Flex direction="column" gap={16}>
            <Card>
              <Flex direction="column" gap={8}>
                <Text size="small" color={theme.colors.gray50}>
                  Nuevo menú
                </Text>
                <Input
                  value={newMenuName}
                  placeholder="Ej: Barra"
                  onChange={e => setNewMenuName(e.target.value)}
                />
                <Flex>
                  <Button
                    variant="bezeled"
                    color="primary"
                    onClick={handleAddMenu}
                  >
                    Agregar menú
                  </Button>
                </Flex>
              </Flex>
            </Card>

            {menus.length === 0 ? (
              <Text color={theme.colors.gray50}>Todavía no hay menús.</Text>
            ) : (
              menus.map(menu => (
                <Card key={menu.id}>
                  <Flex direction="column" gap={8}>
                    <Text size="small" color={theme.colors.gray50}>
                      ID: {menu.id}
                    </Text>
                    <Input
                      value={menu.name}
                      onChange={e => renameMenu(menu.id, e.target.value)}
                    />
                    <Flex>
                      <Button
                        variant="bezeled"
                        color="error"
                        size="small"
                        onClick={() => {
                          if (
                            confirm(
                              `Eliminar el menú "${menu.name}" y todos sus productos?`
                            )
                          ) {
                            deleteMenu(menu.id)
                          }
                        }}
                      >
                        Eliminar
                      </Button>
                    </Flex>
                  </Flex>
                </Card>
              ))
            )}
          </Flex>
        )}

        {tab === 'categories' && (
          <Flex direction="column" gap={16}>
            <Card>
              <Flex direction="column" gap={8}>
                <Text size="small" color={theme.colors.gray50}>
                  Nueva categoría
                </Text>
                <Input
                  value={newCategoryName}
                  placeholder="Ej: Cerveza"
                  onChange={e => setNewCategoryName(e.target.value)}
                />
                <Flex>
                  <Button
                    variant="bezeled"
                    color="primary"
                    onClick={handleAddCategory}
                  >
                    Agregar categoría
                  </Button>
                </Flex>
              </Flex>
            </Card>

            {categories.length === 0 ? (
              <Text color={theme.colors.gray50}>
                Todavía no hay categorías.
              </Text>
            ) : (
              categories.map(category => (
                <Card key={category.id}>
                  <Flex direction="column" gap={8}>
                    <Text size="small" color={theme.colors.gray50}>
                      ID: {category.id}
                    </Text>
                    <Input
                      value={category.name}
                      onChange={e =>
                        renameCategory(category.id, e.target.value)
                      }
                    />
                    <Flex>
                      <Button
                        variant="bezeled"
                        color="error"
                        size="small"
                        onClick={() => {
                          if (
                            confirm(
                              `Eliminar la categoría "${category.name}"? Los productos asociados también serán eliminados.`
                            )
                          ) {
                            deleteCategory(category.id)
                          }
                        }}
                      >
                        Eliminar
                      </Button>
                    </Flex>
                  </Flex>
                </Card>
              ))
            )}
          </Flex>
        )}

        {tab === 'products' && (
          <Flex direction="column" gap={16}>
            <Flex direction="column" gap={8}>
              <Text size="small" color={theme.colors.gray50}>
                Filtrar por menú
              </Text>
              <select
                value={productFilterMenu}
                onChange={e => setProductFilterMenu(e.target.value)}
                style={{ padding: 8, fontSize: 14 }}
              >
                <option value="">Todos</option>
                {menus.map(menu => (
                  <option key={menu.id} value={menu.id}>
                    {menu.name}
                  </option>
                ))}
              </select>
            </Flex>

            <Flex>
              <Button
                variant="bezeled"
                color="primary"
                onClick={openCreateProduct}
                disabled={menus.length === 0 || categories.length === 0}
              >
                Agregar producto
              </Button>
            </Flex>
            {(menus.length === 0 || categories.length === 0) && (
              <Text size="small" color={theme.colors.gray50}>
                Necesitás al menos un menú y una categoría antes de crear
                productos.
              </Text>
            )}

            {visibleProducts.length === 0 ? (
              <Text color={theme.colors.gray50}>No hay productos.</Text>
            ) : (
              visibleProducts.map(product => {
                const menuName =
                  menus.find(m => m.id === product.menu_id)?.name ?? '—'
                const categoryName =
                  categories.find(c => c.id === product.category_id)?.name ??
                  '—'
                return (
                  <Card key={product.id}>
                    <Flex direction="column" gap={4}>
                      <Text isBold>{product.name}</Text>
                      <Text size="small" color={theme.colors.gray50}>
                        {menuName} · {categoryName}
                      </Text>
                      <Text size="small">
                        {product.price.value} {product.price.currency}
                      </Text>
                      {product.description && (
                        <Text size="small" color={theme.colors.gray50}>
                          {product.description}
                        </Text>
                      )}
                      <Flex gap={8}>
                        <Button
                          variant="bezeled"
                          color="secondary"
                          size="small"
                          onClick={() => openEditProduct(product)}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="bezeled"
                          color="error"
                          size="small"
                          onClick={() => {
                            if (confirm(`Eliminar "${product.name}"?`)) {
                              deleteProduct(product.id)
                            }
                          }}
                        >
                          Eliminar
                        </Button>
                      </Flex>
                    </Flex>
                  </Card>
                )
              })
            )}
          </Flex>
        )}

        <Divider y={64} />
      </Container>

      <Sheet
        isOpen={productSheetOpen}
        onClose={closeProductSheet}
        title={productForm.id === null ? 'Nuevo producto' : 'Editar producto'}
      >
        <Container size="small">
          <Flex direction="column" gap={16}>
            <Flex direction="column" gap={4}>
              <Text size="small" color={theme.colors.gray50}>
                Menú
              </Text>
              <select
                value={productForm.menu_id}
                onChange={e =>
                  setProductForm(f => ({ ...f, menu_id: e.target.value }))
                }
                style={{ padding: 8, fontSize: 14 }}
              >
                {menus.map(menu => (
                  <option key={menu.id} value={menu.id}>
                    {menu.name}
                  </option>
                ))}
              </select>
            </Flex>

            <Flex direction="column" gap={4}>
              <Text size="small" color={theme.colors.gray50}>
                Categoría
              </Text>
              <select
                value={productForm.category_id}
                onChange={e =>
                  setProductForm(f => ({
                    ...f,
                    category_id:
                      e.target.value === '' ? '' : Number(e.target.value)
                  }))
                }
                style={{ padding: 8, fontSize: 14 }}
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Flex>

            <Flex direction="column" gap={4}>
              <Text size="small" color={theme.colors.gray50}>
                Nombre
              </Text>
              <Input
                value={productForm.name}
                onChange={e =>
                  setProductForm(f => ({ ...f, name: e.target.value }))
                }
              />
            </Flex>

            <Flex direction="column" gap={4}>
              <Text size="small" color={theme.colors.gray50}>
                Descripción
              </Text>
              <Input
                value={productForm.description}
                onChange={e =>
                  setProductForm(f => ({ ...f, description: e.target.value }))
                }
              />
            </Flex>

            <Flex gap={8}>
              <Flex direction="column" gap={4} flex={1}>
                <Text size="small" color={theme.colors.gray50}>
                  Precio
                </Text>
                <Input
                  value={productForm.priceValue}
                  onChange={e =>
                    setProductForm(f => ({
                      ...f,
                      priceValue: e.target.value.replace(/[^0-9.]/g, '')
                    }))
                  }
                />
              </Flex>
              <Flex direction="column" gap={4} flex={1}>
                <Text size="small" color={theme.colors.gray50}>
                  Moneda
                </Text>
                <select
                  value={productForm.priceCurrency}
                  onChange={e =>
                    setProductForm(f => ({
                      ...f,
                      priceCurrency: e.target.value as AvailableCurrencies
                    }))
                  }
                  style={{ padding: 8, fontSize: 14 }}
                >
                  {CurrenciesList.map(c => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Flex>
            </Flex>

            <Divider y={8} />
            <Flex gap={8}>
              <Button variant="bezeled" onClick={closeProductSheet}>
                Cancelar
              </Button>
              <Button
                variant="bezeled"
                color="primary"
                onClick={handleSaveProduct}
              >
                Guardar
              </Button>
            </Flex>
          </Flex>
        </Container>
      </Sheet>
    </>
  )
}
