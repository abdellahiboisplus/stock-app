'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { addDocumentItem, removeDocumentItem } from '@/lib/actions/documents'
import { SubmitButton, SelectField, InputField, Alert, EmptyState } from '@/app/_components/ui'
import type { DocumentWithRelations, Article } from '@/lib/types'

export function DocumentItems({ document: doc, articles, isDraft }: { document: DocumentWithRelations; articles: Article[]; isDraft: boolean }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [removing, setRemoving] = useState<string | null>(null)

  async function handleAdd(formData: FormData) {
    formData.set('document_id', doc.id)
    const result = await addDocumentItem(formData)
    if (!result.success) {
      setError(result.error ?? 'Erreur')
    } else {
      setError('')
      router.refresh()
    }
  }

  async function handleRemove(itemId: string) {
    setRemoving(itemId)
    const result = await removeDocumentItem(itemId, doc.id)
    if (!result.success) {
      setError(result.error ?? 'Erreur')
    } else {
      router.refresh()
    }
    setRemoving(null)
  }

  return (
    <div>
      {error && <div className="mb-4"><Alert message={error} /></div>}
      {isDraft && (
        <form action={handleAdd} className="flex items-end gap-3 mb-6 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
          <div className="flex-1">
            <SelectField label="Article" name="article_id" required options={articles.map((a) => ({ value: a.id, label: `${a.name}${a.code ? ` (${a.code})` : ''}` }))} />
          </div>
          <div className="w-32">
            <InputField label="Quantité" name="quantity" type="number" defaultValue={1} required />
          </div>
          <SubmitButton>Ajouter</SubmitButton>
        </form>
      )}
      {doc.items.length === 0 ? (
        <EmptyState message="Aucun article ajouté" />
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">#</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Article</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Code</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Unité</th>
                <th className="text-right px-4 py-2.5 font-medium text-neutral-600">Quantité</th>
                {isDraft && <th className="text-right px-4 py-2.5 font-medium text-neutral-600">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {doc.items.map((item, i) => (
                <tr key={item.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-2.5 text-neutral-400">{i + 1}</td>
                  <td className="px-4 py-2.5 font-medium">{item.article.name}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{item.article.code ?? '—'}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{item.article.unit ?? '—'}</td>
                  <td className="px-4 py-2.5 text-right font-medium">{item.quantity}</td>
                  {isDraft && (
                    <td className="px-4 py-2.5 text-right">
                      <button onClick={() => handleRemove(item.id)} disabled={removing === item.id} className="text-red-500 hover:text-red-700 disabled:opacity-50 text-xs">
                        {removing === item.id ? '...' : 'Retirer'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-neutral-200 bg-neutral-50">
              <tr>
                <td colSpan={4} className="px-4 py-2.5 text-right font-medium text-neutral-600">Total articles</td>
                <td className="px-4 py-2.5 text-right font-bold">{doc.items.length}</td>
                {isDraft && <td />}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  )
}