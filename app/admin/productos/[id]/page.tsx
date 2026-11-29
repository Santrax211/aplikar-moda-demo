import Link from 'next/link'
import { notFound } from 'next/navigation'
import { asc, eq } from 'drizzle-orm'
import {
  deleteProduct,
  deleteVariant,
  updateProduct,
  updateVariantStock,
} from '@/app/actions/admin'
import { ProductForm } from '@/components/admin/product-form'
import { VariantForm } from '@/components/admin/variant-form'
import { db } from '@/lib/db'
import { products, productVariants } from '@/lib/db/schema'

export const dynamic = 'force-dynamic'

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const productId = Number(id)
  if (!Number.isInteger(productId)) notFound()

  const [product] = await db.select().from(products).where(eq(products.id, productId)).limit(1)
  if (!product) notFound()
  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, productId))
    .orderBy(asc(productVariants.color), asc(productVariants.id))

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/productos" className="text-sm text-muted-foreground hover:text-primary">
            {'← Productos'}
          </Link>
          <h1 className="text-3xl font-bold tracking-tighter">{product.name}</h1>
        </div>
        {product.active && (
          <Link
            href={`/producto/${product.slug}`}
            className="text-sm font-semibold underline underline-offset-4"
          >
            Ver en la tienda
          </Link>
        )}
      </div>

      <ProductForm
        action={updateProduct.bind(null, product.id)}
        product={product}
        submitLabel="Guardar cambios"
      />

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold tracking-tight">Tallas, colores y stock</h2>
        <div className="overflow-x-auto bg-card">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="border-b border-border text-left text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">Color</th>
                <th className="p-3 font-medium">Talla</th>
                <th className="p-3 font-medium">Stock</th>
                <th className="p-3 font-medium">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {variants.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-4 text-muted-foreground">
                    Agrega al menos una variante para poder vender este producto.
                  </td>
                </tr>
              )}
              {variants.map((v) => (
                <tr key={v.id} className="border-b border-border last:border-0">
                  <td className="p-3">
                    <span className="flex items-center gap-2">
                      <span
                        className="size-4 border border-border"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      {v.color}
                    </span>
                  </td>
                  <td className="p-3 font-semibold">{v.size}</td>
                  <td className="p-3">
                    <form
                      action={updateVariantStock.bind(null, v.id, product.id)}
                      className="flex items-center gap-2"
                    >
                      <label htmlFor={`stock-${v.id}`} className="sr-only">
                        Stock de {v.color} talla {v.size}
                      </label>
                      <input
                        id={`stock-${v.id}`}
                        name="stock"
                        type="number"
                        min={0}
                        defaultValue={v.stock}
                        className={`h-8 w-20 border border-input bg-background px-2 ${v.stock <= 2 ? 'text-destructive' : ''}`}
                      />
                      <button
                        type="submit"
                        className="h-8 border border-border px-2 text-xs font-semibold hover:bg-secondary"
                      >
                        Actualizar
                      </button>
                    </form>
                  </td>
                  <td className="p-3 text-right">
                    <form action={deleteVariant.bind(null, v.id, product.id)}>
                      <button
                        type="submit"
                        className="text-xs font-semibold text-destructive hover:underline"
                      >
                        Eliminar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <VariantForm productId={product.id} />
      </section>

      <form action={deleteProduct.bind(null, product.id)} className="border-t border-border pt-6">
        <button
          type="submit"
          className="text-sm font-semibold text-destructive hover:underline"
        >
          Eliminar producto definitivamente
        </button>
      </form>
    </div>
  )
}
