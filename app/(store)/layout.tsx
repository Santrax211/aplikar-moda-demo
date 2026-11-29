import { CartProvider } from '@/components/store/cart-provider'
import { CartSheet } from '@/components/store/cart-sheet'
import { SiteFooter } from '@/components/store/site-footer'
import { SiteHeader } from '@/components/store/site-header'

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <SiteHeader />
      <main className="min-h-[60vh]">{children}</main>
      <SiteFooter />
      <CartSheet />
    </CartProvider>
  )
}
