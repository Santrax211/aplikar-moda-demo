'use client'

import { useActionState } from 'react'
import type { FormState } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Product } from '@/lib/db/schema'
import { categories } from '@/lib/store-config'

type Props = {
  action: (state: FormState, formData: FormData) => Promise<FormState>
  product?: Product
  submitLabel: string
}

export function ProductForm({ action, product, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined)

  return (
    <form action={formAction} className="grid gap-4 bg-card p-6 sm:grid-cols-2">
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="name">Nombre</Label>
        <Input id="name" name="name" required defaultValue={product?.name} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="category">Categoría</Label>
        <select
          id="category"
          name="category"
          defaultValue={product?.category ?? categories[0]}
          className="h-9 border border-input bg-background px-3 text-sm"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="price">Precio (S/)</Label>
        <Input
          id="price"
          name="price"
          type="number"
          step="0.01"
          min="0.01"
          required
          defaultValue={product ? (product.priceCents / 100).toFixed(2) : undefined}
        />
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="imageUrl">URL de imagen</Label>
        <Input
          id="imageUrl"
          name="imageUrl"
          placeholder="https://... o /images/archivo.png"
          defaultValue={product?.imageUrl ?? ''}
        />
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={product?.description ?? ''}
        />
      </div>
      <div className="flex flex-wrap gap-6 text-sm sm:col-span-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="active"
            defaultChecked={product?.active ?? true}
            className="accent-primary"
          />
          Visible en la tienda
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={product?.featured ?? false}
            className="accent-primary"
          />
          Destacado
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="customizable"
            defaultChecked={product?.customizable ?? false}
            className="accent-primary"
          />
          Acepta ajuste a la medida
        </label>
      </div>
      <div className="flex items-center gap-4 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? 'Guardando...' : submitLabel}
        </Button>
        {state?.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        {state?.success && (
          <p role="status" className="text-sm text-success">
            {state.success}
          </p>
        )}
      </div>
    </form>
  )
}
