'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
    const password = String(form.get('password') ?? '')
    setLoading(true)
    setError(null)

    const result =
      mode === 'sign-up'
        ? await authClient.signUp.email({
            email,
            password,
            name: String(form.get('name') ?? 'Administración'),
          })
        : await authClient.signIn.email({ email, password })

    setLoading(false)
    if (result.error) {
      if (mode === 'sign-in') {
        setError('Correo o contraseña incorrectos.')
      } else if (result.error.code === 'PASSWORD_TOO_SHORT') {
        setError('Usa una contraseña de al menos 8 caracteres.')
      } else if (result.error.code === 'USER_ALREADY_EXISTS') {
        setError('Ya existe una cuenta con ese correo.')
      } else {
        setError(
          `No se pudo crear la cuenta: ${result.error.message ?? 'error desconocido'}`,
        )
      }
      return
    }
    router.push('/admin')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {mode === 'sign-up' && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Nombre</Label>
          <Input id="name" name="name" required autoComplete="name" />
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Correo</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={loading} className="h-11">
        {loading ? 'Procesando...' : mode === 'sign-up' ? 'Crear cuenta' : 'Ingresar'}
      </Button>
    </form>
  )
}
