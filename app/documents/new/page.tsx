'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createDocument } from '@/lib/actions/documents'
import { getWarehouses } from '@/lib/actions/warehouses'
import { SubmitButton, SelectField, TextareaField, Alert, BackLink } from '@/app/_components/ui'
import type { Warehouse } from '@/lib/types'

export default function NewDocumentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const type = searchParams.get('type') || 'IN'
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    getWarehouses().then(setWarehouses)
  }, [])

  async function handleSubmit(formData: FormData) {
    formData.set('type', type)
    setError('')
    const result = await createDocument(formData)
    if (result.success && result.data) {
      router.push(`/documents/${result.data.id}`)
    } else {
      setError(result.error ?? 'Erreur')
    }
  }

  const isEntry = type === 'IN'

  return (
    <div>
      <BackLink href="/documents" label="Documents" />
      <h1 className="text-xl font-semibold text-neutral-900 mb-2">
        {isEntry ? "Nouveau Bon d'Entrée" : 'Nouveau Bon de Sortie'}
      </h1>
      <p className="text-sm text-neutral-500 mb-6">
        Le numéro sera généré automatiquement ({isEntry ? 'BE-XXX' : 'BS-XXX'})
      </p>
      {error && <div className="mb-4"><Alert message={error} /></div>}
      <form action={handleSubmit} className="max-w-lg space-y-4">
        <SelectField
          label="Entrepôt"
          name="warehouse_id"
          required
          options={warehouses.map((w) => ({ value: w.id, label: w.name }))}
        />
        <TextareaField
          label="Notes"
          name="notes"
          placeholder="Notes optionnelles..."
        />
        <div className="pt-2">
          <SubmitButton>
            {isEntry ? "Créer le bon d'entrée" : 'Créer le bon de sortie'}
          </SubmitButton>
        </div>
      </form>
    </div>
  )
}