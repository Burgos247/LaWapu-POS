'use client'

import { useParams } from 'next/navigation'
import Menu from '../components/menu'

export default function CartMenuPage() {
  const params = useParams()
  const rawMenuId = params?.menuId
  const menuId = decodeURIComponent(
    Array.isArray(rawMenuId) ? rawMenuId[0] ?? '' : rawMenuId ?? ''
  )

  return <Menu menuId={menuId} />
}
