import Link from 'next/link'
import { categories, storeConfig } from '@/lib/store-config'
import { whatsappLink } from '@/lib/format'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-12 md:px-8">
        <div className="flex flex-col gap-3 md:col-span-6">
          <p className="text-5xl font-bold leading-[0.9] tracking-tighter md:text-7xl">
            Aplikar
            <br />
            <span className="text-primary">Moda</span>
          </p>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Prendas para dama confeccionadas con cuidado. Elige tu talla o pide tu ajuste a la
            medida.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm md:col-span-3">
          <p className="mb-1 font-semibold">Categorías</p>
          {categories.map((c) => (
            <Link
              key={c}
              href={`/tienda?categoria=${encodeURIComponent(c)}`}
              className="text-muted-foreground hover:text-primary"
            >
              {c}
            </Link>
          ))}
        </div>
        <div className="flex flex-col gap-2 text-sm md:col-span-3">
          <p className="mb-1 font-semibold">Contacto</p>
          <a
            href={whatsappLink('Hola Aplikar Moda, tengo una consulta.')}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary"
          >
            WhatsApp
          </a>
          <a
            href={storeConfig.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary"
          >
            Instagram
          </a>
          <Link href="/admin" className="text-muted-foreground/70 hover:text-primary">
            Panel de administración
          </Link>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-muted-foreground md:px-8">
          {'© '}
          {new Date().getFullYear()} Aplikar Moda. Pagos con Yape, Plin, transferencia y tarjeta.
        </p>
      </div>
    </footer>
  )
}
