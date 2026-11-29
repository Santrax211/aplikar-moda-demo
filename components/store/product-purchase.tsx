'use client'

import { useMemo, useState } from 'react'
import { formatPrice, whatsappLink } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useCart } from './cart-provider'

type Variant = { id: number; size: string; color: string; colorHex: string; stock: number }

type Props = {
  product: {
    id: number
    slug: string
    name: string
    category: string
    description: string | null
    priceCents: number
    imageUrl: string | null
    customizable: boolean
    variants: Variant[]
  }
}

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'ÚNICA']

export function ProductPurchase({ product }: Props) {
  const { addItem } = useCart()
  const colors = useMemo(
    () => [...new Map(product.variants.map((v) => [v.color, v.colorHex])).entries()],
    [product.variants],
  )
  const sizes = useMemo(
    () =>
      [...new Set(product.variants.map((v) => v.size))].sort(
        (a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b),
      ),
    [product.variants],
  )
  const [color, setColor] = useState(colors[0]?.[0] ?? '')
  const [size, setSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)

  const variant = product.variants.find((v) => v.color === color && v.size === size)
  const stockFor = (s: string) =>
    product.variants.find((v) => v.color === color && v.size === s)?.stock ?? 0
  const maxQty = Math.min(variant?.stock ?? 0, 10)

  function handleAdd() {
    if (!variant) return
    addItem({
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.imageUrl,
      size: variant.size,
      color: variant.color,
      priceCents: product.priceCents,
      quantity,
      maxStock: variant.stock,
    })
  }

  const whatsappMessage = `Hola Aplikar Moda, me interesa: ${product.name}${
    size ? ` (Talla ${size}, ${color})` : ` en color ${color}`
  }. ${product.customizable ? 'Quisiera consultar un ajuste a la medida.' : '¿Está disponible?'}`

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 border-t border-foreground pt-3">
        <p className="text-sm text-muted-foreground">{product.category}</p>
        <h1 className="text-balance text-4xl font-bold leading-[0.95] tracking-tighter md:text-6xl">
          {product.name}
        </h1>
        <p className="mt-2 text-3xl font-bold tabular-nums text-primary">
          {formatPrice(product.priceCents)}
        </p>
      </div>

      {product.description && (
        <p className="text-pretty leading-relaxed text-muted-foreground">{product.description}</p>
      )}

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold">
          Color: <span className="font-normal text-muted-foreground">{color}</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {colors.map(([name, hex]) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                setColor(name)
                setQuantity(1)
              }}
              aria-pressed={color === name}
              aria-label={name}
              className={cn(
                'size-10 border p-1',
                color === name ? 'border-primary outline outline-1 outline-primary' : 'border-border',
              )}
            >
              <span
                className="block size-full border border-foreground/20"
                style={{ backgroundColor: hex }}
              />
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold">Talla</legend>
        <div className="flex flex-wrap border-l border-t border-foreground">
          {sizes.map((s) => {
            const stock = stockFor(s)
            return (
              <button
                key={s}
                type="button"
                disabled={stock === 0}
                onClick={() => {
                  setSize(s)
                  setQuantity(1)
                }}
                aria-pressed={size === s}
                className={cn(
                  'num h-14 min-w-16 border-b border-r border-foreground px-3 text-2xl disabled:cursor-not-allowed disabled:text-muted-foreground disabled:line-through disabled:opacity-50',
                  size === s ? 'bg-primary text-primary-foreground' : 'bg-background hover:text-primary',
                )}
              >
                {s}
              </button>
            )
          })}
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {variant
            ? variant.stock <= 3
              ? `Quedan solo ${variant.stock} unidades`
              : `${variant.stock} unidades disponibles`
            : 'Selecciona una talla para ver disponibilidad.'}
        </p>
      </fieldset>

      {product.customizable && (
        <p className="border-l-4 border-primary bg-card p-4 text-sm leading-relaxed">
          <strong className="text-primary">Disponible a la medida.</strong> Al finalizar tu compra
          podrás indicar tus medidas (busto, cintura, cadera, largo) y ajustamos la prenda para ti.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex h-12 items-center border border-foreground">
          <button
            type="button"
            className="h-full px-4 text-lg hover:text-primary disabled:opacity-40"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Restar cantidad"
          >
            {'−'}
          </button>
          <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            className="h-full px-4 text-lg hover:text-primary disabled:opacity-40"
            onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
            disabled={!variant || quantity >= maxQty}
            aria-label="Sumar cantidad"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!variant || variant.stock === 0}
          className="h-12 flex-1 bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-foreground disabled:opacity-50 disabled:hover:bg-primary"
        >
          {size ? 'Agregar a la bolsa' : 'Elige una talla'}
        </button>
      </div>
      <a
        href={whatsappLink(whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-12 items-center justify-center border border-foreground text-sm font-semibold hover:bg-foreground hover:text-background"
      >
        Consultar por WhatsApp
      </a>
    </div>
  )
}
