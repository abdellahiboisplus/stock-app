
  'use client'

import { useState, useMemo } from 'react'
import { Badge, EmptyState } from '@/app/_components/ui'
import type { MovementWithRelations, Article, Warehouse } from '@/lib/types'

export function MovementsView({ movements, articles, warehouses }: { movements: MovementWithRelations[]; articles: Article[]; warehouses: Warehouse[] }) {
  const [articleId, setArticleId] = useState('')
  const [warehouseId, setWarehouseId] = useState('')
  const [type, setType] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const filtered = useMemo(() => {
    return movements.filter((m) => {
      if (articleId && m.article_id !== articleId) return false
      if (warehouseId && m.warehouse_id !== warehouseId) return false
      if (type && m.type !== type) return false
      if (dateFrom && m.created_at < dateFrom) return false
      if (dateTo && m.created_at > dateTo + 'T23:59:59') return false
      return true
    })
  }, [movements, articleId, warehouseId, type, dateFrom, dateTo])

  function resetFilters() {
    setArticleId('')
    setWarehouseId('')
    setType('')
    setDateFrom('')
    setDateTo('')
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 mb-6 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
        <div>
          <label className="block text-xs font-medium text-neutral-600 mb-1">Article</label>
          <select value={articleId} onChange={(e) => setArticleId(e.target.value)} className="px-3 py-2 border border-neutral-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900">
            <option value="">Tous</option>
            {articles.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600 mb-1">Entrepôt</label>
          <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="px-3 py-2 border border-neutral-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900">
            <option value="">Tous</option>
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600 mb-1">Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="px-3 py-2 border border-neutral-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900">
            <option value="">Tous</option>
            <option value="IN">Entrée</option>
            <option value="OUT">Sortie</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600 mb-1">Du</label>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900" />
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600 mb-1">Au</label>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 border border-neutral-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900" />
        </div>
        <button onClick={resetFilters} className="px-3 py-2 text-sm text-neutral-600 hover:text-neutral-900 transition-colors">Réinitialiser</button>
      </div>
      <p className="text-sm text-neutral-500 mb-3">{filtered.length} mouvement{filtered.length > 1 ? 's' : ''}</p>
      {filtered.length === 0 ? (
        <EmptyState message="Aucun mouvement trouvé" />
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Date</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Type</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Article</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Entrepôt</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Document</th>
                <th className="text-right px-4 py-2.5 font-medium text-neutral-600">Quantité</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="px-4 py-2.5 text-neutral-500">{new Date(m.created_at).toLocaleDateString('fr-FR')}</td>
                  <td className="px-4 py-2.5"><Badge variant={m.type === 'IN' ? 'success' : 'warning'}>{m.type === 'IN' ? 'Entrée' : 'Sortie'}</Badge></td>
                  <td className="px-4 py-2.5 font-medium">{m.article.name}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{m.warehouse.name}</td>
                  <td className="px-4 py-2.5 text-neutral-500">{m.document.number}</td>
                  <td className="px-4 py-2.5 text-right font-medium">{m.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}