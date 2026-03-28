'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteArticle } from '@/lib/actions/articles'
import { Badge, EmptyState } from '@/app/_components/ui'
import type { ArticleWithStock } from '@/lib/types'
import Link from 'next/link'

export function ArticlesTable({ articles }: { articles: ArticleWithStock[] }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [error, setError] = useState('')

  const filtered = search
    ? articles.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()) || a.code?.toLowerCase().includes(search.toLowerCase()))
    : articles

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Supprimer l'article "${name}" ?`)) return
    setDeleting(id)
    setError('')
    const result = await deleteArticle(id)
    if (!result.success) {
      setError(result.error ?? 'Erreur')
      setDeleting(null)
    } else {
      router.refresh()
    }
  }

  return (
    <div>
      <div className="mb-4">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par nom ou code..." className="w-full max-w-sm px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent placeholder:text-neutral-400" />
      </div>
      {error && <div className="mb-4 px-4 py-3 bg-red-50 text-red-700 border border-red-200 rounded-md text-sm">{error}</div>}
      {filtered.length === 0 ? (
        <EmptyState message="Aucun article trouvé" />
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Nom</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Code</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Unité</th>
                <th className="text-right px-4 py-2.5 font-medium text-neutral-600">Stock</th>
                <th className="text-right px-4 py-2.5 font-medium text-neutral-600">Min</th>
                <th className="text-right px-4 py-2.5 font-medium text-neutral-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="px-4 py-2.5 font-medium">{a.name}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{a.code ?? '—'}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{a.unit ?? '—'}</td>
                  <td className="px-4 py-2.5 text-right">
                    <Badge variant={a.stock <= a.min_stock ? (a.stock === 0 ? 'danger' : 'warning') : 'success'}>{a.stock}</Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right text-neutral-500">{a.min_stock}</td>
                  <td className="px-4 py-2.5 text-right space-x-2">
                    <Link href={`/articles/${a.id}`} className="text-neutral-600 hover:text-neutral-900 transition-colors">Modifier</Link>
                    <button onClick={() => handleDelete(a.id, a.name)} disabled={deleting === a.id} className="text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors">
                      {deleting === a.id ? '...' : 'Supprimer'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}