import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductPurchase } from '@/components/store/product-purchase'
import { getProductBySlug } from '@/lib/queries'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  return product
    ? { title: product.name, description: product.description ?? undefined }
    : { title: 'Prenda no encontrada' }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <nav aria-label="Ruta" className="mb-6 text-sm text-muted-foreground">
        <Link href="/tienda" className="hover:text-primary">
          Catálogo
        </Link>
        {' / '}
        <Link
          href={`/tienda?categoria=${encodeURIComponent(product.category)}`}
          className="hover:text-primary"
        >
          {product.category}
        </Link>
      </nav>
      <div className="grid gap-10 md:grid-cols-2">
        <div className="flex gap-3">
          <div className="ruler-y hidden shrink-0 sm:block" aria-hidden="true" />
          <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-secondary">
            {product.imageUrl && (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                priority
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            )}
          </div>
        </div>
        <ProductPurchase
          product={{
            id: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            description: product.description,
            priceCents: product.priceCents,
            imageUrl: product.imageUrl,
            customizable: product.customizable,
            variants: product.variants.map((v) => ({
              id: v.id,
              size: v.size,
              color: v.color,
              colorHex: v.colorHex,
              stock: v.stock,
            })),
          }}
        />
      </div>
    </div>
  )
}
