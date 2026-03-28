'use client'

import { useState, useMemo } from 'react'
import { Badge, EmptyState } from '@/app/_components/ui'
import type { Document as StockDocument } from '@/lib/types'
import Link from 'next/link'

export function OperationsView({ documents }: { documents: StockDocument[] }) {
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')

  const filtered = useMemo(() => {
    return documents.filter((d) => {
      if (tab === 'in' && d.type !== 'IN') return false
      if (tab === 'out' && d.type !== 'OUT') return false
      if (search) {
        return d.number.toLowerCase().includes(search.toLowerCase())
      }
      return true
    })
  }, [documents, search, tab])

  const countAll = documents.length
  const countIn = documents.filter((d) => d.type === 'IN').length
  const countOut = documents.filter((d) => d.type === 'OUT').length

  const tabs = [
    { key: 'all', label: 'Toutes', count: countAll },
    { key: 'in', label: 'Entrees', count: countIn },
    { key: 'out', label: 'Sorties', count: countOut },
  ]

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${tab === t.key ? 'bg-neutral-900 text-white shadow-sm' : 'bg-white text-neutral-600 border border-neutral-200 hover:border-neutral-300'}`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par numero..."
          className="w-full max-w-sm px-3.5 py-2.5 border border-neutral-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder:text-neutral-400"
        />
      </div>

      <p className="text-xs text-neutral-400 mb-3">{filtered.length} resultat{filtered.length !== 1 ? 's' : ''}</p>

      {filtered.length === 0 ? (
        <EmptyState message="Aucune operation trouvee" />
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50/80 border-b border-neutral-100">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-neutral-500 text-xs uppercase tracking-wider">Numero</th>
                <th className="text-left px-5 py-3 font-medium text-neutral-500 text-xs uppercase tracking-wider">Type</th>
                <th className="text-left px-5 py-3 font-medium text-neutral-500 text-xs uppercase tracking-wider">Statut</th>
                <th className="text-left px-5 py-3 font-medium text-neutral-500 text-xs uppercase tracking-wider">Date</th>
                <th className="text-right px-5 py-3 font-medium text-neutral-500 text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-neutral-900">{d.number}</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={d.type === 'IN' ? 'success' : 'warning'}>
                      {d.type === 'IN' ? 'Entree' : 'Sortie'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={d.status === 'validated' ? 'success' : 'default'}>
                      {d.status === 'validated' ? 'Valide' : 'Brouillon'}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-neutral-500">
                    {new Date(d.created_at).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={'/documents/' + d.id} className="px-3 py-1.5 text-xs font-medium text-neutral-600 bg-neutral-100 rounded-md hover:bg-neutral-200 transition-colors">
                        Ouvrir
                      </Link>
                      {d.status === 'validated' && (
                        <Link href={'/documents/' + d.id + '/pdf'} target="_blank" className="px-3 py-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 rounded-md hover:bg-emerald-100 transition-colors">
                          Imprimer
                        </Link>
                      )}
                    </div>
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