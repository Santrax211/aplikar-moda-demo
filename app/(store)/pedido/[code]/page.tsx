import type { Metadata } from 'next'
import Link from 'next/link'
import { whatsappLink } from '@/lib/format'
import { paymentMethods, storeConfig } from '@/lib/store-config'

export const metadata: Metadata = { title: 'Pedido registrado', robots: { index: false } }

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>
  searchParams: Promise<{ pago?: string }>
}) {
  const { code } = await params
  const { pago } = await searchParams
  const safeCode = code.replace(/[^A-Z0-9-]/gi, '').slice(0, 12)
  const method = paymentMethods.find((m) => m.id === pago) ?? paymentMethods[0]

  const message = `Hola Aplikar Moda, acabo de registrar el pedido ${safeCode}. Pago con ${method.label}.`

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-16 md:px-8">
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          Pedido registrado
        </p>
        <h1 className="text-5xl font-bold leading-[0.95] tracking-tighter md:text-7xl">Gracias por tu compra</h1>
        <p className="leading-relaxed text-muted-foreground">
          Tu código de pedido es{' '}
          <strong className="font-mono text-foreground">{safeCode}</strong>. Separamos tus
          prendas y te escribiremos para coordinar el envío.
        </p>
      </div>

      <section className="flex flex-col gap-4 border-t-4 border-primary bg-card p-6">
        <h2 className="text-2xl font-bold tracking-tight">Cómo pagar: {method.label}</h2>
        {method.id === 'yape_plin' && (
          <p className="leading-relaxed">
            Yapea o plinea al <strong>{storeConfig.yapePlinNumber}</strong> a nombre de{' '}
            {storeConfig.yapePlinHolder}. Usa el código {safeCode} como mensaje.
          </p>
        )}
        {method.id === 'transferencia' && (
          <ul className="flex flex-col gap-3">
            {storeConfig.bankAccounts.map((acc) => (
              <li key={acc.bank} className="text-sm leading-relaxed">
                <strong>{acc.bank}</strong>
                <br />
                Cuenta: {acc.account}
                <br />
                CCI: {acc.cci}
              </li>
            ))}
          </ul>
        )}
        {method.id === 'tarjeta' && (
          <p className="leading-relaxed">
            Te enviaremos por WhatsApp un enlace de pago seguro para Visa o Mastercard.
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          Envíanos la constancia por WhatsApp para confirmar tu pedido.
        </p>
        <a
          href={whatsappLink(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center bg-primary text-sm font-semibold text-primary-foreground hover:bg-foreground"
        >
          Enviar constancia por WhatsApp
        </a>
      </section>

      <Link href="/tienda" className="text-sm font-semibold underline underline-offset-4 hover:text-primary">
        Seguir comprando
      </Link>
    </div>
  )
}
