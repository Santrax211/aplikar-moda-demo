'use server'

import { and, eq, gte, inArray, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { randomBytes } from 'node:crypto'
import { db } from '@/lib/db'
import {
  orderItems,
  orders,
  products,
  productVariants,
} from '@/lib/db/schema'
import { paymentMethods } from '@/lib/store-config'

export type CheckoutLine = { variantId: number; quantity: number }

export type CheckoutInput = {
  customerName: string
  phone: string
  email?: string
  address: string
  district: string
  notes?: string
  measurements?: string
  paymentMethod: string
  lines: CheckoutLine[]
}

export type CheckoutResult =
  | { ok: true; code: string }
  | { ok: false; error: string }

const MAX_PER_LINE = 10
const MAX_UNITS_PER_ORDER = 30

function clean(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function generateCode() {
  return `AK-${randomBytes(3).toString('hex').toUpperCase()}`
}

export async function createOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const customerName = clean(input.customerName, 120)
  const phone = clean(input.phone, 20)
  const email = clean(input.email, 160)
  const address = clean(input.address, 240)
  const district = clean(input.district, 80)
  const notes = clean(input.notes, 600)
  const measurements = clean(input.measurements, 600)
  const paymentMethod = clean(input.paymentMethod, 30)

  if (!customerName || !address || !district) {
    return { ok: false, error: 'Completa tu nombre, dirección y distrito.' }
  }
  if (!/^\+?[0-9\s-]{9,15}$/.test(phone)) {
    return { ok: false, error: 'Ingresa un número de celular válido.' }
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'El correo no es válido.' }
  }
  if (!paymentMethods.some((m) => m.id === paymentMethod)) {
    return { ok: false, error: 'Selecciona un método de pago.' }
  }

  const quantities = new Map<number, number>()
  for (const line of Array.isArray(input.lines) ? input.lines : []) {
    const variantId = Number(line?.variantId)
    const quantity = Number(line?.quantity)
    if (!Number.isInteger(variantId) || variantId <= 0) {
      return { ok: false, error: 'Hay un producto inválido en tu carrito.' }
    }
    if (!Number.isInteger(quantity) || quantity <= 0 || quantity > MAX_PER_LINE) {
      return { ok: false, error: `La cantidad por prenda debe ser entre 1 y ${MAX_PER_LINE}.` }
    }
    quantities.set(variantId, (quantities.get(variantId) ?? 0) + quantity)
  }
  if (quantities.size === 0) return { ok: false, error: 'Tu carrito está vacío.' }
  const totalUnits = [...quantities.values()].reduce((a, b) => a + b, 0)
  if (totalUnits > MAX_UNITS_PER_ORDER) {
    return {
      ok: false,
      error: `Para pedidos de más de ${MAX_UNITS_PER_ORDER} prendas escríbenos por WhatsApp.`,
    }
  }
  for (const qty of quantities.values()) {
    if (qty > MAX_PER_LINE) {
      return { ok: false, error: `Máximo ${MAX_PER_LINE} unidades por talla y color.` }
    }
  }

  const rows = await db
    .select({
      variantId: productVariants.id,
      productId: products.id,
      productName: products.name,
      size: productVariants.size,
      color: productVariants.color,
      stock: productVariants.stock,
      priceCents: products.priceCents,
    })
    .from(productVariants)
    .innerJoin(products, eq(products.id, productVariants.productId))
    .where(
      and(
        inArray(productVariants.id, [...quantities.keys()]),
        eq(products.active, true),
      ),
    )

  if (rows.length !== quantities.size) {
    return { ok: false, error: 'Algún producto ya no está disponible.' }
  }

  const code = generateCode()
  const totalCents = rows.reduce(
    (sum, row) => sum + row.priceCents * (quantities.get(row.variantId) ?? 0),
    0,
  )

  try {
    await db.transaction(async (tx) => {
      for (const row of rows) {
        const qty = quantities.get(row.variantId) ?? 0
        const updated = await tx
          .update(productVariants)
          .set({ stock: sql`${productVariants.stock} - ${qty}` })
          .where(
            and(
              eq(productVariants.id, row.variantId),
              gte(productVariants.stock, qty),
            ),
          )
          .returning({ id: productVariants.id })
        if (updated.length === 0) {
          throw new Error(`STOCK:${row.productName} (${row.size}, ${row.color})`)
        }
      }

      const [order] = await tx
        .insert(orders)
        .values({
          code,
          customerName,
          phone,
          email: email || null,
          address,
          district,
          notes: notes || null,
          measurements: measurements || null,
          paymentMethod,
          totalCents,
        })
        .returning({ id: orders.id })

      await tx.insert(orderItems).values(
        rows.map((row) => ({
          orderId: order.id,
          productId: row.productId,
          variantId: row.variantId,
          productName: row.productName,
          size: row.size,
          color: row.color,
          quantity: quantities.get(row.variantId) ?? 0,
          unitPriceCents: row.priceCents,
        })),
      )
    })
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('STOCK:')) {
      return {
        ok: false,
        error: `No hay stock suficiente de ${error.message.slice(6)}.`,
      }
    }
    console.error('[orders] createOrder failed', error)
    return { ok: false, error: 'No pudimos registrar tu pedido. Inténtalo de nuevo.' }
  }

  revalidatePath('/', 'layout')
  return { ok: true, code }
}
