import { desc, inArray, lte } from 'drizzle-orm'
import { updateOrderStatus } from '@/app/actions/admin'
import { db } from '@/lib/db'
import { orderItems, orders, productVariants } from '@/lib/db/schema'
import { formatPrice, whatsappLink } from '@/lib/format'
import { orderStatuses, paymentMethods } from '@/lib/store-config'

export const dynamic = 'force-dynamic'

export default async function AdminOrdersPage() {
  const recent = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(50)
  const items = recent.length
    ? await db
        .select()
        .from(orderItems)
        .where(
          inArray(
            orderItems.orderId,
            recent.map((o) => o.id),
          ),
        )
    : []
  const lowStock = await db
    .select({ id: productVariants.id })
    .from(productVariants)
    .where(lte(productVariants.stock, 2))

  const pending = recent.filter((o) => o.status === 'pendiente').length
  const revenue = recent
    .filter((o) => o.status !== 'cancelado' && o.status !== 'pendiente')
    .reduce((sum, o) => sum + o.totalCents, 0)

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-card p-5">
          <p className="text-sm text-muted-foreground">Pedidos por confirmar</p>
          <p className="text-3xl font-semibold text-primary">{pending}</p>
        </div>
        <div className="bg-card p-5">
          <p className="text-sm text-muted-foreground">Ventas confirmadas (últimos 50)</p>
          <p className="text-3xl font-semibold">{formatPrice(revenue)}</p>
        </div>
        <div className="bg-card p-5">
          <p className="text-sm text-muted-foreground">Variantes con stock bajo (2 o menos)</p>
          <p className="text-3xl font-semibold">{lowStock.length}</p>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold tracking-tighter">Pedidos</h1>
        {recent.length === 0 && (
          <p className="bg-card p-6 text-muted-foreground">
            Aún no hay pedidos. Los pedidos online aparecerán aquí.
          </p>
        )}
        <ul className="flex flex-col gap-4">
          {recent.map((order) => {
            const lines = items.filter((i) => i.orderId === order.id)
            const method = paymentMethods.find((m) => m.id === order.paymentMethod)
            return (
              <li key={order.id} className="flex flex-col gap-4 bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-sm font-semibold">{order.code}</p>
                    <p className="font-semibold">{order.customerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.address}, {order.district}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.createdAt.toLocaleString('es-PE', { timeZone: 'America/Lima' })} ·{' '}
                      {method?.label ?? order.paymentMethod}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-lg font-semibold">{formatPrice(order.totalCents)}</p>
                    <form action={updateOrderStatus.bind(null, order.id)} className="flex gap-2">
                      <label htmlFor={`status-${order.id}`} className="sr-only">
                        Estado del pedido {order.code}
                      </label>
                      <select
                        id={`status-${order.id}`}
                        name="status"
                        defaultValue={order.status}
                        className="h-9 border border-input bg-background px-2 text-sm capitalize"
                      >
                        {orderStatuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="h-9 bg-primary px-3 text-sm font-semibold text-primary-foreground"
                      >
                        Guardar
                      </button>
                    </form>
                  </div>
                </div>
                <ul className="flex flex-col gap-1 border-t border-border pt-3 text-sm">
                  {lines.map((l) => (
                    <li key={l.id} className="flex justify-between gap-4">
                      <span>
                        {l.quantity} x {l.productName} · Talla {l.size} · {l.color}
                      </span>
                      <span>{formatPrice(l.unitPriceCents * l.quantity)}</span>
                    </li>
                  ))}
                </ul>
                {(order.measurements || order.notes) && (
                  <div className="bg-secondary p-3 text-sm">
                    {order.measurements && (
                      <p>
                        <strong>Medidas:</strong> {order.measurements}
                      </p>
                    )}
                    {order.notes && (
                      <p>
                        <strong>Notas:</strong> {order.notes}
                      </p>
                    )}
                  </div>
                )}
                <a
                  href={whatsappLink(`Hola ${order.customerName}, te escribimos de Aplikar Moda por tu pedido ${order.code}.`).replace(
                    /wa\.me\/\d+/,
                    `wa.me/51${order.phone.replace(/\D/g, '').slice(-9)}`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="self-start text-sm font-semibold text-primary underline underline-offset-4"
                >
                  Escribir a la clienta por WhatsApp ({order.phone})
                </a>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
