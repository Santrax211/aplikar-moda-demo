'use server'

import { and, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { orders, products, productVariants } from '@/lib/db/schema'
import { categories, orderStatuses } from '@/lib/store-config'

export async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/ingresar')
  return session.user
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80)
}

function parseProductForm(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim().slice(0, 120)
  const category = String(formData.get('category') ?? '')
  const description = String(formData.get('description') ?? '').trim().slice(0, 2000)
  const price = Number(String(formData.get('price') ?? '').replace(',', '.'))
  const imageUrl = String(formData.get('imageUrl') ?? '').trim().slice(0, 500)

  if (!name) throw new Error('El nombre es obligatorio.')
  if (!categories.includes(category as (typeof categories)[number])) {
    throw new Error('Categoría inválida.')
  }
  if (!Number.isFinite(price) || price <= 0 || price > 100000) {
    throw new Error('Precio inválido.')
  }
  if (imageUrl && !imageUrl.startsWith('/') && !imageUrl.startsWith('https://')) {
    throw new Error('La imagen debe ser una URL https o una ruta local.')
  }

  return {
    name,
    category,
    description: description || null,
    priceCents: Math.round(price * 100),
    imageUrl: imageUrl || null,
    customizable: formData.get('customizable') === 'on',
    featured: formData.get('featured') === 'on',
    active: formData.get('active') === 'on',
  }
}

export type FormState = { error?: string; success?: string } | undefined

export async function createProduct(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  let id: number
  try {
    const data = parseProductForm(formData)
    const [created] = await db
      .insert(products)
      .values({ ...data, slug: `${slugify(data.name)}-${Date.now().toString(36)}` })
      .returning({ id: products.id })
    id = created.id
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'No se pudo crear.' }
  }
  revalidatePath('/', 'layout')
  redirect(`/admin/productos/${id}`)
}

export async function updateProduct(
  productId: number,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin()
  try {
    const data = parseProductForm(formData)
    await db.update(products).set(data).where(eq(products.id, productId))
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'No se pudo guardar.' }
  }
  revalidatePath('/', 'layout')
  return { success: 'Cambios guardados.' }
}

export async function deleteProduct(productId: number) {
  await requireAdmin()
  await db.delete(productVariants).where(eq(productVariants.productId, productId))
  await db.delete(products).where(eq(products.id, productId))
  revalidatePath('/', 'layout')
  redirect('/admin/productos')
}

export async function addVariant(
  productId: number,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin()
  const size = String(formData.get('size') ?? '').trim().toUpperCase().slice(0, 12)
  const color = String(formData.get('color') ?? '').trim().slice(0, 40)
  const colorHex = String(formData.get('colorHex') ?? '#000000')
  const stock = Number(formData.get('stock'))
  if (!size || !color) return { error: 'Indica talla y color.' }
  if (!/^#[0-9a-fA-F]{6}$/.test(colorHex)) return { error: 'Color inválido.' }
  if (!Number.isInteger(stock) || stock < 0 || stock > 10000) {
    return { error: 'Stock inválido.' }
  }
  await db.insert(productVariants).values({ productId, size, color, colorHex, stock })
  revalidatePath('/', 'layout')
  return { success: 'Variante agregada.' }
}

export async function updateVariantStock(variantId: number, productId: number, formData: FormData) {
  await requireAdmin()
  const stock = Number(formData.get('stock'))
  if (!Number.isInteger(stock) || stock < 0 || stock > 10000) return
  await db
    .update(productVariants)
    .set({ stock })
    .where(and(eq(productVariants.id, variantId), eq(productVariants.productId, productId)))
  revalidatePath('/', 'layout')
}

export async function deleteVariant(variantId: number, productId: number) {
  await requireAdmin()
  await db
    .delete(productVariants)
    .where(and(eq(productVariants.id, variantId), eq(productVariants.productId, productId)))
  revalidatePath('/', 'layout')
}

export async function updateOrderStatus(orderId: number, formData: FormData) {
  await requireAdmin()
  const status = String(formData.get('status') ?? '')
  if (!orderStatuses.includes(status as (typeof orderStatuses)[number])) return
  await db.update(orders).set({ status }).where(eq(orders.id, orderId))
  revalidatePath('/admin', 'layout')
}
