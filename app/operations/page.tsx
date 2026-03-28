import { getDocuments } from '@/lib/actions/documents'
import { PageHeader } from '@/app/_components/ui'
import { OperationsView } from './_components/operations-view'
import Link from 'next/link'

export default async function OperationsPage() {
  const documents = await getDocuments()
  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Operations</h1>
          <p className="text-sm text-neutral-500 mt-1">Entrees et sorties de stock</p>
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
      <OperationsView documents={documents} />
    </div>
  )
}
