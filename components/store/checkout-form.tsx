'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { createOrder } from '@/app/actions/orders'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { formatPrice } from '@/lib/format'
import { paymentMethods, type PaymentMethodId } from '@/lib/store-config'
import { cn } from '@/lib/utils'
import { useCart } from './cart-provider'

export function CheckoutForm() {
  const { items, subtotalCents, clear } = useCart()
  const router = useRouter()
  const [payment, setPayment] = useState<PaymentMethodId>('yape_plin')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 bg-card p-8">
        <p className="text-muted-foreground">Tu bolsa está vacía.</p>
        <Link
          href="/tienda"
          className="bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-foreground"
        >
          Ir al catálogo
        </Link>
      </div>
    )
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError(null)
    startTransition(async () => {
      const result = await createOrder({
        customerName: String(form.get('customerName') ?? ''),
        phone: String(form.get('phone') ?? ''),
        email: String(form.get('email') ?? ''),
        address: String(form.get('address') ?? ''),
        district: String(form.get('district') ?? ''),
        notes: String(form.get('notes') ?? ''),
        measurements: String(form.get('measurements') ?? ''),
        paymentMethod: payment,
        lines: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      })
      if (result.ok) {
        clear()
        router.push(`/pedido/${result.code}?pago=${payment}`)
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-5">
      <div className="flex flex-col gap-8 lg:col-span-3">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-4 text-2xl font-bold tracking-tight">Tus datos</legend>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="customerName">Nombre completo</Label>
            <Input id="customerName" name="customerName" required autoComplete="name" className="bg-background" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="phone">Celular (WhatsApp)</Label>
            <Input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="999 999 999" className="bg-background" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Correo (opcional)</Label>
            <Input id="email" name="email" type="email" autoComplete="email" className="bg-background" />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="address">Dirección de entrega</Label>
            <Input id="address" name="address" required autoComplete="street-address" className="bg-background" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="district">Distrito / Ciudad</Label>
            <Input id="district" name="district" required className="bg-background" />
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-2xl font-bold tracking-tight">Ajuste a la medida</legend>
          <Label htmlFor="measurements" className="font-normal text-muted-foreground">
            Si deseas un ajuste, indica tus medidas en cm (busto, cintura, cadera, largo).
          </Label>
          <Textarea
            id="measurements"
            name="measurements"
            rows={3}
            placeholder="Ej: Busto 88, cintura 68, cadera 94, largo 60"
            className="bg-background"
          />
          <Label htmlFor="notes" className="mt-2 font-normal text-muted-foreground">
            Notas adicionales
          </Label>
          <Textarea id="notes" name="notes" rows={2} className="bg-background" />
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-2xl font-bold tracking-tight">Método de pago</legend>
          {paymentMethods.map((method) => (
            <label
              key={method.id}
              className={cn(
                'flex cursor-pointer gap-3 border bg-background p-4',
                payment === method.id ? 'border-primary outline outline-1 outline-primary' : 'border-border',
              )}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.id}
                checked={payment === method.id}
                onChange={() => setPayment(method.id)}
                className="mt-1 accent-primary"
              />
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{method.label}</span>
                <span className="text-sm text-muted-foreground">{method.description}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <aside className="flex h-fit flex-col gap-4 border-t-4 border-primary bg-card p-6 lg:sticky lg:top-24 lg:col-span-2">
        <h2 className="text-2xl font-bold tracking-tight">Resumen</h2>
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.variantId} className="flex justify-between gap-4 text-sm">
              <span>
                {item.quantity} x {item.name}
                <span className="block text-xs text-muted-foreground">
                  Talla {item.size} · {item.color}
                </span>
              </span>
              <span className="font-medium">{formatPrice(item.priceCents * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-foreground pt-4 text-sm text-muted-foreground">
          <span>Envío</span>
          <span>Coordinado por WhatsApp</span>
        </div>
        <div className="flex justify-between text-xl font-bold tabular-nums">
          <span>Total</span>
          <span>{formatPrice(subtotalCents)}</span>
        </div>
        {error && (
          <p role="alert" className="bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="h-12 bg-primary text-sm font-semibold text-primary-foreground hover:bg-foreground disabled:opacity-60"
        >
          {pending ? 'Registrando pedido...' : 'Confirmar pedido'}
        </button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          El precio final se calcula con los precios vigentes de la tienda al confirmar.
        </p>
      </aside>
    </form>
  )
}
