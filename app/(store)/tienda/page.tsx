import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductCard } from '@/components/store/product-card'
import { getActiveProducts } from '@/lib/queries'
import { categories } from '@/lib/store-config'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Catálogo' }

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; q?: string }>
}) {
  const { categoria, q } = await searchParams
  const category = categories.find((c) => c === categoria)
  const search = q?.trim().slice(0, 60) || undefined
  const products = await getActiveProducts({ category, search })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="flex items-end gap-5">
          <span className="num text-[5rem] text-primary md:text-[8rem]">{products.length}</span>
          <div className="flex flex-col gap-1 pb-1">
            <p className="text-sm text-muted-foreground">
              {products.length === 1 ? 'prenda' : 'prendas'}
            </p>
            <h1 className="text-3xl font-bold tracking-tighter md:text-5xl">
              {category ?? 'Toda la colección'}
            </h1>
          </div>
        </div>
        <form action="/tienda" className="flex" role="search">
          {category && <input type="hidden" name="categoria" value={category} />}
          <label htmlFor="q" className="sr-only">
            Buscar prendas
          </label>
          <input
            id="q"
            name="q"
            defaultValue={search}
            placeholder="Buscar prendas"
            className="h-10 w-full border border-foreground bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-primary md:w-64"
          />
          <button
            type="submit"
            className="h-10 bg-foreground px-4 text-sm font-semibold text-background hover:bg-primary"
          >
            Buscar
          </button>
        </form>
      </div>

      <nav
        aria-label="Filtrar por categoría"
        className="mt-8 flex overflow-x-auto border-y border-foreground text-sm"
      >
        <Link
          href="/tienda"
          aria-current={!category ? 'page' : undefined}
          className={cn(
            'shrink-0 border-r border-border px-4 py-3 font-semibold',
            !category ? 'bg-primary text-primary-foreground' : 'hover:text-primary',
          )}
        >
          Todo
        </Link>
        {categories.map((c) => (
          <Link
            key={c}
            href={`/tienda?categoria=${encodeURIComponent(c)}`}
            aria-current={c === category ? 'page' : undefined}
            className={cn(
              'shrink-0 border-r border-border px-4 py-3 font-semibold last:border-r-0',
              c === category ? 'bg-primary text-primary-foreground' : 'hover:text-primary',
            )}
          >
            {c}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <p className="py-20 text-muted-foreground">No encontramos prendas con esos filtros.</p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
