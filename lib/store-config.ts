// Datos de contacto y pago de la tienda. Reemplázalos por los reales.
export const storeConfig = {
  name: 'Aplikar Moda',
  whatsappNumber: '51999999999',
  yapePlinNumber: '999 999 999',
  yapePlinHolder: 'Aplikar Moda',
  bankAccounts: [
    { bank: 'BCP', account: '000-00000000-0-00', cci: '002-000-000000000000-00' },
    { bank: 'Interbank', account: '000-0000000000', cci: '003-000-000000000000-00' },
  ],
  instagram: 'https://instagram.com/aplikarmoda',
}

export const categories = [
  'Corsets',
  'Vestidos',
  'Tops',
  'Boleros',
  'Chales',
  'Polos',
  'Faldas',
] as const

export const paymentMethods = [
  {
    id: 'yape_plin',
    label: 'Yape o Plin',
    description: 'Paga al instante escaneando o al número de la tienda.',
  },
  {
    id: 'transferencia',
    label: 'Transferencia bancaria',
    description: 'BCP o Interbank. Envíanos la constancia por WhatsApp.',
  },
  {
    id: 'tarjeta',
    label: 'Tarjeta de crédito o débito',
    description: 'Te enviamos un enlace de pago seguro para Visa o Mastercard.',
  },
] as const

export type PaymentMethodId = (typeof paymentMethods)[number]['id']

export const orderStatuses = [
  'pendiente',
  'pagado',
  'en confección',
  'enviado',
  'entregado',
  'cancelado',
] as const
