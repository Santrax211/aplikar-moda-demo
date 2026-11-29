import Link from 'next/link'
import { categories } from '@/lib/store-config'
import { CartButton } from './cart-button'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-stretch justify-between gap-6 px-4 md:px-8">
        <Link
          href="/"
          className="flex items-center text-lg font-bold tracking-tight"
          aria-label="Aplikar Moda, inicio"
        >
          Aplikar<span className="text-primary">&nbsp;Moda</span>
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-6 text-sm lg:flex">
          <Link href="/tienda" className="font-semibold hover:text-primary">
            Todo
          </Link>
          {categories.map((category) => (
            <Link
              key={category}
              href={`/tienda?categoria=${encodeURIComponent(category)}`}
              className="text-muted-foreground hover:text-primary"
            >
              {category}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/tienda" className="px-2 text-sm font-semibold hover:text-primary lg:hidden">
            Catálogo
          </Link>
          <CartButton />
        </div>
      </div>
      <div className="border-b border-foreground">
        <div className="ruler-x mx-auto max-w-7xl" aria-hidden="true" />
      </div>
    </header>
  )
}
