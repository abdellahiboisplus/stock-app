import { getDashboardStats } from '@/lib/actions/dashboard'
import { Badge, StatCard, EmptyState } from '@/app/_components/ui'
import Link from 'next/link'

export default async function DashboardPage() {
  const stats = await getDashboardStats()
  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
          <p className="text-sm text-neutral-500 mt-1">Vue generale de votre stock</p>
        </div>
        <div className="flex gap-2">
          <Link href="/operations/new?type=IN" className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all duration-200 shadow-sm">
            + Entree
          </Link>
          <Link href="/operations/new?type=OUT" className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-all duration-200 shadow-sm">
            + Sortie
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Articles" value={stats.total_articles} href="/articles" />
        <StatCard label="Entrepots" value={stats.total_warehouses} href="/warehouses" />
        <StatCard label="Alertes stock" value={stats.low_stock_articles.length} color={stats.low_stock_articles.length > 0 ? 'red' : 'emerald'} href="/stock" />
        <StatCard label="Mouvements" value={stats.recent_movements.length} href="/operations" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-100">
            <h2 className="text-sm font-semibold text-neutral-700">Alertes stock bas</h2>
          </div>
          {stats.low_stock_articles.length === 0 ? (
            <EmptyState message="Aucune alerte" />
          ) : (
            <div className="divide-y divide-neutral-100">
              {stats.low_stock_articles.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-neutral-900">{a.name}</p>
                    <p className="text-xs text-neutral-500">{a.code || '--'}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={a.stock === 0 ? 'danger' : 'warning'}>
                      Stock: {a.stock}
                    </Badge>
                    <span className="text-xs text-neutral-400">Min: {a.min_stock}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-700">Derniers mouvements</h2>
            <Link href="/operations" className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">Voir tout</Link>
          </div>
          {stats.recent_movements.length === 0 ? (
            <EmptyState message="Aucun mouvement" />
          ) : (
            <div className="divide-y divide-neutral-100">
              {stats.recent_movements.slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${m.type === 'IN' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                      {m.type === 'IN' ? '+' : '-'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-900">{m.article.name}</p>
                      <p className="text-xs text-neutral-500">{m.warehouse.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${m.type === 'IN' ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {m.type === 'IN' ? '+' : '-'}{m.quantity}
                    </p>
                    <p className="text-xs text-neutral-400">{new Date(m.created_at).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
