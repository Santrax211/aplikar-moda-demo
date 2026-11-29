import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/admin/auth-form'
import { auth, hasAdminAccount } from '@/lib/auth'

export const metadata: Metadata = { title: 'Ingresar', robots: { index: false } }

export default async function SignInPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/admin')
  const setupMode = !(await hasAdminAccount())

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 px-4 py-12">
      <Link href="/" className="text-4xl font-bold tracking-tighter">
        Aplikar Moda
      </Link>
      <div className="w-full max-w-sm border-t-4 border-primary bg-card p-6">
        <h1 className="mb-1 text-xl font-semibold">
          {setupMode ? 'Crea la cuenta de administración' : 'Panel de administración'}
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          {setupMode
            ? 'Solo se permite una cuenta. Será la dueña de la tienda.'
            : 'Ingresa para gestionar productos, stock y pedidos.'}
        </p>
        <AuthForm mode={setupMode ? 'sign-up' : 'sign-in'} />
      </div>
    </main>
  )
}
