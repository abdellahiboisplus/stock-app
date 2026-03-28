'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteWarehouse } from '@/lib/actions/warehouses'
import { EmptyState } from '@/app/_components/ui'
import type { Warehouse } from '@/lib/types'
import Link from 'next/link'

export function WarehousesTable({ warehouses }: { warehouses: Warehouse[] }) {
  const router = useRouter()
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Supprimer l'entrepôt "${name}" ?`)) return
    setDeleting(id)
    setError('')
    const result = await deleteWarehouse(id)
    if (!result.success) {
      setError(result.error ?? 'Erreur')
      setDeleting(null)
    } else {
      router.refresh()
    }
  }

  if (warehouses.length === 0) return <EmptyState message="Aucun entrepôt" />

  return (
    <div>
      {error && <div className="mb-4 px-4 py-3 bg-red-50 text-red-700 border border-red-200 rounded-md text-sm">{error}</div>}
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 border-b border-neutral-200">
            <tr>
              <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Nom</th>
              <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Emplacement</th>
              <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Créé le</th>
              <th className="text-right px-4 py-2.5 font-medium text-neutral-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {warehouses.map((w) => (
              <tr key={w.id} className="hover:bg-neutral-50 transition-colors">
                <td className="px-4 py-2.5 font-medium">{w.name}</td>
                <td className="px-4 py-2.5 text-neutral-500">{w.location ?? '—'}</td>
                <td className="px-4 py-2.5 text-neutral-500">{new Date(w.created_at).toLocaleDateString('fr-FR')}</td>
                <td className="px-4 py-2.5 text-right space-x-2">
                  <Link href={`/warehouses/${w.id}`} className="text-neutral-600 hover:text-neutral-900 transition-colors">Modifier</Link>
                  <button onClick={() => handleDelete(w.id, w.name)} disabled={deleting === w.id} className="text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors">
                    {deleting === w.id ? '...' : 'Supprimer'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}