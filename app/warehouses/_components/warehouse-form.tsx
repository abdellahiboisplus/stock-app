'use client'

import { useFormState } from 'react-dom'
import { useRouter } from 'next/navigation'
import { createWarehouse, updateWarehouse } from '@/lib/actions/warehouses'
import { SubmitButton, InputField, Alert, BackLink } from '@/app/_components/ui'
import type { Warehouse, ActionResult } from '@/lib/types'

const initialState: ActionResult = { success: false }

export function WarehouseForm({ warehouse }: { warehouse?: Warehouse }) {
  const router = useRouter()
  const isEdit = !!warehouse

  const [state, formAction] = useFormState(
    async (_prev: ActionResult, formData: FormData) => {
      const result = isEdit ? await updateWarehouse(warehouse!.id, formData) : await createWarehouse(formData)
      if (result.success) router.push('/warehouses')
      return result
    },
    initialState
  )

  return (
    <div>
      <BackLink href="/warehouses" label="Entrepôts" />
      <h1 className="text-xl font-semibold text-neutral-900 mb-6">{isEdit ? 'Modifier l\'entrepôt' : 'Nouvel entrepôt'}</h1>
      {state.error && <div className="mb-4"><Alert message={state.error} /></div>}
      <form action={formAction} className="max-w-lg space-y-4">
        <InputField label="Nom" name="name" defaultValue={warehouse?.name ?? ''} placeholder="Entrepôt principal" required />
        <InputField label="Emplacement" name="location" defaultValue={warehouse?.location ?? ''} placeholder="Zone industrielle, Ville..." />
        <div className="pt-2">
          <SubmitButton>{isEdit ? 'Mettre à jour' : 'Créer'}</SubmitButton>
        </div>
      </form>
    </div>
  )
}