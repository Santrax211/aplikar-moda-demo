import { createProduct } from '@/app/actions/admin'
import { ProductForm } from '@/components/admin/product-form'

export default function NewProductPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tighter">Nuevo producto</h1>
      <ProductForm action={createProduct} submitLabel="Crear producto" />
    </div>
  )
}
