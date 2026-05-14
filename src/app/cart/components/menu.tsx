'use client'

// React/Next
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

// Hooks
import { useOrder } from '@/context/Order'
import { useNostr } from '@/context/Nostr'
import useCurrencyConverter from '@/hooks/useCurrencyConverter'
import { useCatalog } from '@/hooks/useCatalog'

// Types
import { ProductData } from '@/types/product'
import { CatalogProduct } from '@/types/catalog'

// Components
import { TrashIcon } from '@bitcoin-design/bitcoin-icons-react/filled'
import {
  Flex,
  Heading,
  Divider,
  Button,
  Product,
  Text,
  Sheet
} from '@/components/UI'
import Container from '@/components/Layout/Container'
import FooterCart from '@/components/Layout/FooterCart'
import Navbar from '@/components/Layout/Navbar'

// Style
import theme from '@/styles/theme'
import { aggregateProducts } from '@/lib/utils'

interface MenuProps {
  menuId: string
}

const toProductData = (product: CatalogProduct): ProductData => ({
  id: product.id,
  category_id: product.category_id,
  name: product.name,
  description: product.description,
  price: product.price
})

export default function Menu({ menuId }: MenuProps) {
  // Hooks
  const {
    amount,
    setAmount,
    setOrderEvent,
    generateOrderEvent,
    setProducts,
    clear: clearOrder
  } = useOrder()
  const { publish } = useNostr()
  const router = useRouter()
  const { convertCurrency } = useCurrencyConverter()
  const { getMenu, getProductsByMenu, categories } = useCatalog()

  const menu = getMenu(menuId)
  const menuProductsRaw = getProductsByMenu(menuId)

  const menuProducts = useMemo<ProductData[]>(
    () => menuProductsRaw.map(toProductData),
    [menuProductsRaw]
  )

  const groupedProducts = useMemo<{ [categoryId: number]: ProductData[] }>(
    () => {
      const grouped: { [categoryId: number]: ProductData[] } = {}
      menuProducts.forEach(product => {
        const categoryId = product.category_id
        if (!grouped[categoryId]) grouped[categoryId] = []
        grouped[categoryId].push(product)
      })
      return grouped
    },
    [menuProducts]
  )

  // Sheet
  const [showSheet, setShowSheet] = useState(false)

  // Cart
  const [cart, setCart] = useState<ProductData[]>([])

  const [productQuantities, setProductQuantities] = useState<{
    [productId: number]: number
  }>({})

  const addToCart = useCallback(
    (product: ProductData) => {
      const updatedCart = [...cart, product]
      setCart(updatedCart)

      const productId = product.id
      const updatedQuantities = { ...productQuantities }
      updatedQuantities[productId] = (updatedQuantities[productId] || 0) + 1
      setProductQuantities(updatedQuantities)
    },
    [cart, productQuantities]
  )

  const removeFromCart = useCallback(
    (product: ProductData) => {
      const updatedCart = [...cart]

      const productId = product.id
      const updatedQuantities = { ...productQuantities }
      if (updatedQuantities[productId] > 0) {
        updatedCart.splice(
          updatedCart.findIndex(item => item.id === productId),
          1
        )
        updatedQuantities[productId] -= 1
      }

      setCart(updatedCart)
      setProductQuantities(updatedQuantities)
    },
    [cart, productQuantities]
  )

  const getTotalPrice = useCallback(() => {
    let totalPrice = 0
    cart.forEach(product => {
      totalPrice +=
        product.price.currency === 'SAT'
          ? product.price.value
          : convertCurrency(product.price.value, product.price.currency, 'SAT')
    })
    return totalPrice
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart])

  const handleClearCart = useCallback(() => {
    setCart([])
    setProductQuantities({})
    clearOrder()
  }, [clearOrder])

  const handleClearCartAndCloseSheet = useCallback(() => {
    setShowSheet(false)
    handleClearCart()
  }, [handleClearCart])

  const handleCheckout = async () => {
    if (amount <= 0) return

    const order = generateOrderEvent!()
    publish!(order).catch(e => {
      console.warn('Error publishing order')
      console.warn(e)
    })

    setOrderEvent!(order)
    router.push('/payment/' + order.id)
  }

  useEffect(() => {
    clearOrder()
    setCart([])
    setProductQuantities({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuId])

  useEffect(() => {
    setAmount(getTotalPrice())
    setProducts(aggregateProducts(cart))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productQuantities, getTotalPrice])

  const pageTitle = menu?.name ?? 'Menú'

  return (
    <>
      <Navbar showBackPage={true}>
        <Heading as="h5">{pageTitle}</Heading>
      </Navbar>
      <Container size="small">
        <Divider y={24} />
        {!menu ? (
          <Flex direction="column" gap={8} align="center">
            <Text>Este menú no existe.</Text>
            <Text size="small" color={theme.colors.gray50}>
              Creá uno desde Settings → Catálogo.
            </Text>
          </Flex>
        ) : menuProducts.length === 0 ? (
          <Flex direction="column" gap={8} align="center">
            <Text>No hay productos en este menú.</Text>
            <Text size="small" color={theme.colors.gray50}>
              Agregá productos desde Settings → Catálogo.
            </Text>
          </Flex>
        ) : (
          <Flex direction="column" gap={24}>
            {categories.map(
              category =>
                groupedProducts[category.id] && (
                  <Flex key={category.id} direction="column">
                    <Text size="small" color={theme.colors.gray50}>
                      {category.name}
                    </Text>
                    <Flex direction="column">
                      {groupedProducts[category.id]?.map(product => (
                        <Product
                          key={product.id}
                          data={product}
                          onAddToCart={() => addToCart(product)}
                          quantityInCart={productQuantities[product.id] || 0}
                          onRemoveOne={() => removeFromCart(product)}
                          onAddOne={() => addToCart(product)}
                        />
                      ))}
                    </Flex>
                  </Flex>
                )
            )}
          </Flex>
        )}
        <Divider y={64} />
        {cart.length > 0 && (
          <FooterCart>
            <Flex gap={8}>
              <div className="clear-button">
                <Button
                  variant="bezeled"
                  color="error"
                  onClick={handleClearCart}
                >
                  <TrashIcon />
                  <span>{cart.length}</span>
                </Button>
              </div>
              <Flex>
                <Button variant="bezeled" onClick={() => setShowSheet(true)}>
                  Ver carrito
                </Button>
              </Flex>
            </Flex>
          </FooterCart>
        )}
      </Container>
      <Sheet
        isOpen={showSheet}
        onClose={() => setShowSheet(false)}
        title={`Resumen de compra`}
      >
        <Container>
          <ul>
            {Object.entries(productQuantities).map(product => {
              const id = Number(product[0])
              const quantities = Number(product[1])

              const localProduct = menuProducts.find(
                product => product.id === id
              )

              if (quantities > 0 && localProduct) {
                return (
                  <li key={localProduct.id}>
                    <Divider y={8} />
                    <Flex justify="space-between" align="center">
                      <Flex direction="column">
                        <Text isBold>{localProduct?.name}</Text>
                        <Text size="small">
                          {quantities}{' '}
                          {quantities === 1 ? 'unidad' : 'unidades'}.
                        </Text>
                      </Flex>
                      <Flex align="start" gap={4} flex={1}>
                        <Flex flex={0}>
                          <Text size="small">$</Text>
                          <Heading as="h5">
                            {localProduct?.price.value * quantities}
                          </Heading>
                        </Flex>
                      </Flex>
                    </Flex>
                    <Divider y={8} />
                  </li>
                )
              }
            })}
          </ul>
        </Container>
        <FooterCart>
          <Flex gap={8}>
            <div className="clear-button">
              <Button
                variant="bezeled"
                color="error"
                onClick={handleClearCartAndCloseSheet}
              >
                <TrashIcon />
                <span>{cart.length}</span>
              </Button>
            </div>
            <Flex>
              <Button
                color="secondary"
                variant="bezeled"
                onClick={() => handleCheckout()}
              >
                Cobrar ${getTotalPrice()}
              </Button>
            </Flex>
          </Flex>
        </FooterCart>
      </Sheet>
    </>
  )
}
