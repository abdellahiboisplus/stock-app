'use client'

import { useState, useMemo } from 'react'
import { Badge, EmptyState, StatCard } from '@/app/_components/ui'
import type { Warehouse } from '@/lib/types'
import type { ArticleStock } from '@/lib/actions/stock'

export function StockView({ stockData, warehouses }: { stockData: ArticleStock[]; warehouses: Warehouse[] }) {
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState('all')
  const [openArticle, setOpenArticle] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return stockData.filter((a) => {
      if (search) {
        const q = search.toLowerCase()
        if (!a.article_name.toLowerCase().includes(q) && !(a.article_code && a.article_code.toLowerCase().includes(q))) return false
      }
      if (stockFilter === 'ok' && a.total_stock <= a.min_stock) return false
      if (stockFilter === 'low' && (a.total_stock > a.min_stock || a.total_stock === 0)) return false
      if (stockFilter === 'out' && a.total_stock !== 0) return false
      return true
    })
  }, [stockData, search, stockFilter])

  const totalStock = stockData.reduce((s, a) => s + a.total_stock, 0)
  const alertCount = stockData.filter((a) => a.total_stock <= a.min_stock).length
  const ruptureCount = stockData.filter((a) => a.total_stock === 0).length
  const okCount = stockData.filter((a) => a.total_stock > a.min_stock).length

  const tabs = [
    { key: 'all', label: 'Tous', count: stockData.length },
    { key: 'ok', label: 'En stock', count: okCount },
    { key: 'low', label: 'Stock bas', count: alertCount - ruptureCount },
    { key: 'out', label: 'Rupture', count: ruptureCount },
  ]

  function toggleArticle(id: string) {
    setOpenArticle(openArticle === id ? null : id)
  }

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total articles" value={stockData.length} />
        <StatCard label="En stock" value={okCount} color="emerald" />
        <StatCard label="Stock bas" value={alertCount - ruptureCount} color="amber" />
        <StatCard label="Rupture" value={ruptureCount} color="red" />
      </div>

      <div className="flex items-center gap-3 mb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setStockFilter(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${stockFilter === t.key ? (t.key === 'out' ? 'bg-red-600 text-white' : t.key === 'low' ? 'bg-amber-600 text-white' : t.key === 'ok' ? 'bg-emerald-600 text-white' : 'bg-neutral-900 text-white') : 'bg-white text-neutral-600 border border-neutral-200 hover:border-neutral-300'}`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom ou code..."
          className="w-full max-w-sm px-3.5 py-2.5 border border-neutral-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder:text-neutral-400"
        />
      </div>

      <p className="text-xs text-neutral-400 mb-3">{filtered.length} article{filtered.length !== 1 ? 's' : ''}</p>

      {filtered.length === 0 ? (
        <EmptyState message="Aucun article trouve" />
      ) : (
        <div className="space-y-2">
          {filtered.map((a) => {
            const isOpen = openArticle === a.article_id
            const status = a.total_stock === 0 ? 'danger' : a.total_stock <= a.min_stock ? 'warning' : 'success'
            const statusLabel = a.total_stock === 0 ? 'Rupture' : a.total_stock <= a.min_stock ? 'Bas' : 'OK'

            return (
              <div key={a.article_id} className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleArticle(a.article_id)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-neutral-50/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${status === 'success' ? 'bg-emerald-50 text-emerald-600' : status === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                      {a.total_stock}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-neutral-900">{a.article_name}</p>
                      <p className="text-xs text-neutral-500">{a.article_code || '--'} | {a.article_unit || '--'} | Min: {a.min_stock}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={status}>{statusLabel}</Badge>
                    <span className="text-neutral-400 text-sm">{isOpen ? '▲' : '▼'}</span>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-neutral-100 px-5 py-3 bg-neutral-50/30">
                    <table className="w-full text-sm">
                      <thead>
                        <tr>
                          <th className="text-left py-2 font-medium text-neutral-500 text-xs uppercase tracking-wider">Entrepot</th>
                          <th className="text-right py-2 font-medium text-neutral-500 text-xs uppercase tracking-wider">Entrees</th>
                          <th className="text-right py-2 font-medium text-neutral-500 text-xs uppercase tracking-wider">Sorties</th>
                          <th className="text-right py-2 font-medium text-neutral-500 text-xs uppercase tracking-wider">Stock</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {a.warehouses.map((w) => (
                          <tr key={w.warehouse_id}>
                            <td className="py-2.5 font-medium text-neutral-700">{w.warehouse_name}</td>
                            <td className="py-2.5 text-right text-emerald-600 font-semibold">{w.total_in}</td>
                            <td className="py-2.5 text-right text-amber-600 font-semibold">{w.total_out}</td>
                            <td className="py-2.5 text-right font-bold text-lg">{w.stock}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="border-t border-neutral-200">
                        <tr>
                          <td className="py-2.5 font-semibold text-neutral-600">Total</td>
                          <td className="py-2.5 text-right text-emerald-600 font-bold">{a.warehouses.reduce((s, w) => s + w.total_in, 0)}</td>
                          <td className="py-2.5 text-right text-amber-600 font-bold">{a.warehouses.reduce((s, w) => s + w.total_out, 0)}</td>
                          <td className="py-2.5 text-right font-bold text-lg">{a.total_stock}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}