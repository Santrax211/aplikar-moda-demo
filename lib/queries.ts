import 'server-only'
import { and, asc, desc, eq, ilike, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products, productVariants, type ProductVariant } from '@/lib/db/schema'

export type ProductWithVariants = Awaited<
  ReturnType<typeof getActiveProducts>
>[number]

function attachVariants<T extends { id: number }>(
  rows: T[],
  variants: ProductVariant[],
) {
  return rows.map((row) => {
    const own = variants.filter((v) => v.productId === row.id)
    return {
      ...row,
      variants: own,
      totalStock: own.reduce((sum, v) => sum + v.stock, 0),
    }
  })
}

export async function getActiveProducts(opts: {
  category?: string
  search?: string
  featuredOnly?: boolean
} = {}) {
  const filters = [eq(products.active, true)]
  if (opts.category) filters.push(eq(products.category, opts.category))
  if (opts.search) filters.push(ilike(products.name, `%${opts.search}%`))
  if (opts.featuredOnly) filters.push(eq(products.featured, true))

  const rows = await db
    .select()
    .from(products)
    .where(and(...filters))
    .orderBy(desc(products.featured), desc(products.createdAt))

  if (rows.length === 0) return []
  const variants = await db
    .select()
    .from(productVariants)
    .where(
      inArray(
        productVariants.productId,
        rows.map((r) => r.id),
      ),
    )
    .orderBy(asc(productVariants.id))

  return attachVariants(rows, variants)
}

export async function getProductBySlug(slug: string) {
  const [row] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.active, true)))
    .limit(1)
  if (!row) return null
  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, row.id))
    .orderBy(asc(productVariants.id))
  return attachVariants([row], variants)[0]
}
