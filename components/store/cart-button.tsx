'use client'

import { ShoppingBag } from 'lucide-react'
import { useCart } from './cart-provider'

export function CartButton() {
  const { count, setOpen } = useCart()
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="flex h-9 items-center gap-2 border border-foreground pl-3 text-sm font-semibold hover:bg-foreground hover:text-background"
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      <span className="sr-only sm:not-sr-only">Bolsa</span>
      <span
        className="num flex h-full min-w-8 items-center justify-center bg-primary px-2 text-lg text-primary-foreground"
        aria-label={`${count} prendas en tu bolsa`}
      >
        {count}
      </span>
    </button>
  )
}
