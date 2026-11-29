import { storeConfig } from './store-config'

const currency = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
})

export function formatPrice(cents: number) {
  return currency.format(cents / 100)
}

export function whatsappLink(message: string) {
  return `https://wa.me/${storeConfig.whatsappNumber}?text=${encodeURIComponent(message)}`
}
