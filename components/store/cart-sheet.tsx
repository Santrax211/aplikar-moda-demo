'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, Trash2 } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatPrice, whatsappLink } from '@/lib/format'
import { useCart, type CartItem } from './cart-provider'

export function cartToWhatsappMessage(items: CartItem[], subtotalCents: number) {
  const lines = items.map(
    (i) =>
      `- ${i.quantity} x ${i.name} (Talla ${i.size}, ${i.color}) - ${formatPrice(i.priceCents * i.quantity)}`,
  )
  return [
    'Hola Aplikar Moda, quiero hacer este pedido:',
    ...lines,
    `Total: ${formatPrice(subtotalCents)}`,
    '¿Me confirman disponibilidad y envío?',
  ].join('\n')
}

export function CartSheet() {
  const { items, isOpen, setOpen, subtotalCents, updateQuantity, removeItem } = useCart()

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-full bg-background sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-3xl font-bold tracking-tighter">Tu bolsa</SheetTitle>
          <SheetDescription>
            {items.length === 0
              ? 'Aún no agregaste prendas.'
              : 'Revisa tus prendas antes de finalizar.'}
          </SheetDescription>
        </SheetHeader>

        <ul className="flex flex-1 flex-col gap-4 overflow-y-auto px-4">
          {items.map((item) => (
            <li key={item.variantId} className="flex gap-3 border-b border-border pb-4">
              <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-secondary">
                {item.imageUrl && (
                  <Image src={item.imageUrl} alt="" fill sizes="80px" className="object-cover" />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <Link
                  href={`/producto/${item.slug}`}
                  onClick={() => setOpen(false)}
                  className="text-sm font-semibold leading-snug hover:text-primary"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-muted-foreground">
                  Talla {item.size} · {item.color}
                </p>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center border border-foreground">
                    <button
                      type="button"
                      className="p-1.5 hover:bg-secondary disabled:opacity-40"
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      aria-label={`Restar una unidad de ${item.name}`}
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      className="p-1.5 hover:bg-secondary disabled:opacity-40"
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      disabled={item.quantity >= Math.min(item.maxStock, 10)}
                      aria-label={`Sumar una unidad de ${item.name}`}
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatPrice(item.priceCents * item.quantity)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.variantId)}
                className="self-start p-1 text-muted-foreground hover:text-destructive"
                aria-label={`Quitar ${item.name}`}
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>

        {items.length > 0 && (
          <SheetFooter className="border-t border-foreground">
            <div className="flex items-center justify-between text-base">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-xl font-bold tabular-nums">{formatPrice(subtotalCents)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className="flex h-11 items-center justify-center bg-primary text-sm font-semibold text-primary-foreground hover:bg-foreground"
            >
              Comprar online
            </Link>
            <a
              href={whatsappLink(cartToWhatsappMessage(items, subtotalCents))}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center border border-foreground text-sm font-semibold hover:bg-foreground hover:text-background"
            >
              Pedir por WhatsApp
            </a>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
