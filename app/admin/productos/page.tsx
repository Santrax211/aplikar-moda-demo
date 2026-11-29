import Image from 'next/image'
import Link from 'next/link'
import { asc, desc } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products, productVariants } from '@/lib/db/schema'
import { formatPrice } from '@/lib/format'

export const dynamic = 'force-dynamic'

export default async function AdminProductsPage() {
  const rows = await db.select().from(products).orderBy(desc(products.createdAt))
  const variants = await db.select().from(productVariants).orderBy(asc(productVariants.id))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tighter">Productos y stock</h1>
        <Link
          href="/admin/productos/nuevo"
          className="bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Nuevo producto
        </Link>
      </div>
      <div className="overflow-x-auto bg-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-border text-left text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Producto</th>
              <th className="p-3 font-medium">Categoría</th>
              <th className="p-3 font-medium">Precio</th>
              <th className="p-3 font-medium">Variantes</th>
              <th className="p-3 font-medium">Stock total</th>
              <th className="p-3 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const own = variants.filter((v) => v.productId === p.id)
              const stock = own.reduce((s, v) => s + v.stock, 0)
              return (
                <tr key={p.id} className="border-b border-border last:border-0">
                  <td className="p-3">
                    <Link
                      href={`/admin/productos/${p.id}`}
                      className="flex items-center gap-3 font-semibold hover:text-primary"
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden rounded bg-secondary">
                        {p.imageUrl && (
                          <Image src={p.imageUrl} alt="" fill sizes="48px" className="object-cover" />
                        )}
                      </span>
                      {p.name}
                    </Link>
                  </td>
                  <td className="p-3">{p.category}</td>
                  <td className="p-3">{formatPrice(p.priceCents)}</td>
                  <td className="p-3">{own.length}</td>
                  <td className={stock <= 5 ? 'p-3 font-semibold text-destructive' : 'p-3'}>
                    {stock}
                  </td>
                  <td className="p-3">{p.active ? 'Visible' : 'Oculto'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
