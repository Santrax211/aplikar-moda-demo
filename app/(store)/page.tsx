import Image from 'next/image'
import Link from 'next/link'
import { ProductCard } from '@/components/store/product-card'
import { getActiveProducts } from '@/lib/queries'
import { categories } from '@/lib/store-config'
import { whatsappLink } from '@/lib/format'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const products = await getActiveProducts()
  const featured = products.slice(0, 8)

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-12 pt-8 md:grid-cols-12 md:gap-0 md:px-8 md:pt-0">
        <div className="flex flex-col justify-between gap-12 md:col-span-7 md:py-10 md:pr-10">
          <p className="text-sm text-muted-foreground">Nueva colección</p>
          <div className="flex flex-col gap-8">
            <h1 className="text-balance text-[clamp(3.5rem,11vw,9.5rem)] font-bold leading-[0.86] tracking-[-0.05em]">
              Hecho a
              <br />
              <span className="text-primary">tu medida</span>
            </h1>
            <p className="max-w-md text-pretty leading-relaxed text-muted-foreground">
              Corsets, vestidos, tops, boleros, chales, polos y faldas. Elige tu talla y color, o
              cuéntanos tus medidas y la ajustamos para ti.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/tienda"
                className="flex h-12 items-center bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-foreground"
              >
                Ver catálogo
              </Link>
              <a
                href={whatsappLink('Hola Aplikar Moda, quiero información sobre una prenda a la medida.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center border border-foreground px-6 text-sm font-semibold hover:bg-foreground hover:text-background"
              >
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        </div>
        <div className="flex gap-3 md:col-span-5">
          <div className="ruler-y hidden shrink-0 md:block" aria-hidden="true" />
          <div className="relative aspect-[4/5] flex-1 overflow-hidden md:aspect-auto md:min-h-[640px]">
            <Image
              src="/images/hero.png"
              alt="Modelo con corset satinado color vino de Aplikar Moda"
              fill
              priority
              sizes="(min-width: 768px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section aria-label="Categorías" className="border-y border-foreground">
        <ul className="mx-auto grid max-w-7xl md:grid-cols-2 md:px-8">
          {categories.map((category, i) => (
            <li key={category} className="border-b border-border last:border-b-0 md:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
              <Link
                href={`/tienda?categoria=${encodeURIComponent(category)}`}
                className="group flex items-baseline gap-5 px-4 py-4 hover:text-primary md:px-0 md:py-5 md:pr-6"
              >
                <span className="num w-10 text-2xl text-muted-foreground group-hover:text-primary">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-3xl font-bold tracking-tight md:text-4xl">{category}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 md:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-4xl font-bold tracking-tighter md:text-6xl">Favoritas</h2>
          <Link href="/tienda" className="text-sm font-semibold underline underline-offset-4 hover:text-primary">
            Ver todo
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="mt-24 bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl md:grid-cols-3 md:px-8">
          {[
            ['Compra online', 'Agrega a tu bolsa y paga con Yape, Plin, transferencia o tarjeta.'],
            ['O pide por WhatsApp', 'Envíanos tu bolsa en un mensaje y te atendemos personalmente.'],
            ['Ajustes a la medida', 'Indica tus medidas al finalizar tu compra y confeccionamos tu prenda.'],
          ].map(([title, text], i) => (
            <div
              key={title}
              className="flex flex-col gap-10 border-b border-primary-foreground/30 px-4 py-8 last:border-b-0 md:border-b-0 md:border-r md:px-6 md:last:border-r-0 md:first:pl-0"
            >
              <span className="num text-6xl">{String(i + 1).padStart(2, '0')}</span>
              <div className="flex flex-col gap-2">
                <h3 className="text-xl font-bold tracking-tight">{title}</h3>
                <p className="text-sm leading-relaxed text-primary-foreground/80">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
