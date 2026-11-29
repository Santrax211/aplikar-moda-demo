'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

export type CartItem = {
  variantId: number
  productId: number
  slug: string
  name: string
  imageUrl: string | null
  size: string
  color: string
  priceCents: number
  quantity: number
  maxStock: number
}

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotalCents: number
  isOpen: boolean
  setOpen: (open: boolean) => void
  addItem: (item: CartItem) => void
  updateQuantity: (variantId: number, quantity: number) => void
  removeItem: (variantId: number) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'aplikar-cart-v1'
const MAX_PER_LINE = 10

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) setItems(JSON.parse(saved))
    } catch {
      // Ignore corrupted cart data.
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items, hydrated])

  const addItem = useCallback((item: CartItem) => {
    setItems((current) => {
      const limit = Math.min(item.maxStock, MAX_PER_LINE)
      const existing = current.find((i) => i.variantId === item.variantId)
      if (existing) {
        return current.map((i) =>
          i.variantId === item.variantId
            ? { ...i, quantity: Math.min(i.quantity + item.quantity, limit) }
            : i,
        )
      }
      return [...current, { ...item, quantity: Math.min(item.quantity, limit) }]
    })
    setOpen(true)
  }, [])

  const updateQuantity = useCallback((variantId: number, quantity: number) => {
    setItems((current) =>
      current.map((i) =>
        i.variantId === variantId
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxStock, MAX_PER_LINE)) }
          : i,
      ),
    )
  }, [])

  const removeItem = useCallback((variantId: number) => {
    setItems((current) => current.filter((i) => i.variantId !== variantId))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotalCents: items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0),
      isOpen,
      setOpen,
      addItem,
      updateQuantity,
      removeItem,
      clear,
    }),
    [items, isOpen, addItem, updateQuantity, removeItem, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
