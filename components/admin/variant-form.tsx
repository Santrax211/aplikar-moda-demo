'use client'

import { useActionState, useEffect, useRef } from 'react'
import { addVariant } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function VariantForm({ productId }: { productId: number }) {
  const [state, formAction, pending] = useActionState(addVariant.bind(null, productId), undefined)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state?.success) formRef.current?.reset()
  }, [state])

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-wrap items-end gap-3 border border-dashed border-input p-4"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="size">Talla</Label>
        <Input id="size" name="size" required placeholder="S, M, L o ÚNICA" className="w-32" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="color">Color</Label>
        <Input id="color" name="color" required placeholder="Vino" className="w-32" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="colorHex">Tono</Label>
        <input
          id="colorHex"
          name="colorHex"
          type="color"
          defaultValue="#5e1526"
          className="h-9 w-14 border border-input bg-background"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="stock">Stock</Label>
        <Input id="stock" name="stock" type="number" min={0} required defaultValue={0} className="w-24" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? 'Agregando...' : 'Agregar variante'}
      </Button>
      {state?.error && (
        <p role="alert" className="w-full text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  )
}
