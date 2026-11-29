import type { Metadata } from 'next'
import { CheckoutForm } from '@/components/store/checkout-form'

export const metadata: Metadata = { title: 'Finalizar compra' }

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <h1 className="mb-8 text-5xl font-bold tracking-tighter md:text-7xl">Finalizar compra</h1>
      <CheckoutForm />
    </div>
  )
}
