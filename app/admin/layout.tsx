import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAdmin } from '@/app/actions/admin'
import { SignOutButton } from '@/components/admin/sign-out-button'

export const metadata: Metadata = {
  title: 'Administración',
  robots: { index: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin()

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b border-foreground bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="text-lg font-bold tracking-tight">
              Aplikar Admin
            </Link>
            <nav aria-label="Administración" className="flex gap-4 text-sm font-medium">
              <Link href="/admin" className="hover:text-primary">
                Pedidos
              </Link>
              <Link href="/admin/productos" className="hover:text-primary">
                Productos y stock
              </Link>
              <Link href="/" className="text-muted-foreground hover:text-primary">
                Ver tienda
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="hidden sm:inline">{user.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</main>
    </div>
  )
}
