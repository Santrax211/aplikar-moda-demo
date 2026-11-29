import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/lib/format'
import type { ProductWithVariants } from '@/lib/queries'

export function ProductCard({ product }: { product: ProductWithVariants }) {
  const colors = [...new Map(product.variants.map((v) => [v.color, v.colorHex])).entries()]
  const soldOut = product.totalStock === 0

  return (
    <Link
      href={`/producto/${product.slug}`}
      className="group flex flex-col gap-3 border-t border-foreground pt-3"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
        {product.imageUrl && (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-opacity duration-300 group-hover:opacity-90"
          />
        )}
        <div className="absolute left-0 top-0 flex flex-col items-start">
          {product.customizable && (
            <span className="bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
              A la medida
            </span>
          )}
          {soldOut && (
            <span className="bg-foreground px-2 py-1 text-xs font-semibold text-background">
              Agotado
            </span>
          )}
        </div>
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-pretty text-sm font-semibold leading-snug group-hover:text-primary md:text-base">
            {product.name}
          </h3>
          <p className="text-xs text-muted-foreground">{product.category}</p>
        </div>
        <span className="shrink-0 text-sm font-semibold tabular-nums md:text-base">
          {formatPrice(product.priceCents)}
        </span>
      </div>
      <span className="flex gap-1" aria-label={`Colores: ${colors.map(([c]) => c).join(', ')}`}>
        {colors.map(([name, hex]) => (
          <span
            key={name}
            className="size-3 border border-foreground/30"
            style={{ backgroundColor: hex }}
          />
        ))}
      </span>
    </Link>
  )
}
