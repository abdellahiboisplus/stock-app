import { getDocuments } from '@/lib/actions/documents'
import { PageHeader, Badge, EmptyState } from '@/app/_components/ui'
import Link from 'next/link'

export default async function DocumentsPage() {
  const documents = await getDocuments()
  return (
    <div>
      <PageHeader
        title="Documents"
        action={
          <Link
            href="/documents/new"
            className="px-4 py-2 bg-neutral-900 text-white rounded-md text-sm font-medium hover:bg-neutral-800 transition-colors"
          >
            + Nouveau document
          </Link>
        }
      />
      {documents.length === 0 ? (
        <EmptyState message="Aucun document" />
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Numéro</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Type</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Statut</th>
                <th className="text-left px-4 py-2.5 font-medium text-neutral-600">Date</th>
                <th className="text-right px-4 py-2.5 font-medium text-neutral-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {documents.map((d) => (
                <tr key={d.id} className="hover:bg-neutral-50 transition-colors">
                  <td className="px-4 py-2.5 font-medium">{d.number}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant={d.type === 'IN' ? 'success' : 'warning'}>
                      {d.type === 'IN' ? 'Entrée' : 'Sortie'}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant={d.status === 'validated' ? 'success' : 'default'}>
                      {d.status === 'validated' ? 'Validé' : 'Brouillon'}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 text-neutral-500">
                    {new Date(d.created_at).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-4 py-2.5 text-right space-x-2">
                    <Link
                      href={`/documents/${d.id}`}
                      className="text-neutral-600 hover:text-neutral-900 transition-colors"
                    >
                      Ouvrir
                    </Link>
                    {d.status === 'validated' && (
                      <Link
                        href={`/documents/${d.id}/pdf`}
                        className="text-neutral-600 hover:text-neutral-900 transition-colors"
                      >
                        PDF
                      </Link>
                    )}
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