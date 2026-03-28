import { getMovements } from '@/lib/actions/movements'
import { getArticles } from '@/lib/actions/articles'
import { getWarehouses } from '@/lib/actions/warehouses'
import { PageHeader } from '@/app/_components/ui'
import { MovementsView } from './_components/movements-view'

export default async function MovementsPage() {
  const [movements, articles, warehouses] = await Promise.all([
    getMovements(),
    getArticles(),
    getWarehouses(),
  ])
  return (
    <div>
      <PageHeader title="Historique des mouvements" />
      <MovementsView movements={movements} articles={articles} warehouses={warehouses} />
    </div>
  )
}