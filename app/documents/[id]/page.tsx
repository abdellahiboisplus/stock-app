import { notFound } from 'next/navigation'
import { getDocument } from '@/lib/actions/documents'
import { getArticles } from '@/lib/actions/articles'
import { BackLink, Badge } from '@/app/_components/ui'
import { DocumentItems } from './_components/document-items'
import { ValidateButton } from './_components/validate-button'
import Link from 'next/link'

export default async function DocumentDetailPage({ params }: { params: { id: string } }) {
  const doc = await getDocument(params.id)
  if (!doc) notFound()
  const articles = await getArticles()
  const isDraft = doc.status === 'draft'

  return (
    <div>
      <BackLink href="/documents" label="Documents" />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900">Document {doc.number}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={doc.type === 'IN' ? 'success' : 'warning'}>{doc.type === 'IN' ? 'Entrée' : 'Sortie'}</Badge>
            <Badge variant={doc.status === 'validated' ? 'success' : 'default'}>{doc.status === 'validated' ? 'Validé' : 'Brouillon'}</Badge>
            <span className="text-sm text-neutral-500">— {doc.warehouse.name}</span>
          </div>
          {doc.notes && <p className="text-sm text-neutral-500 mt-2">{doc.notes}</p>}
        </div>
        <div className="flex gap-2">
          {doc.status === 'validated' && (
            <Link href={`/documents/${doc.id}/pdf`} className="px-4 py-2 border border-neutral-300 rounded-md text-sm font-medium hover:bg-neutral-50 transition-colors">
              Télécharger PDF
            </Link>
          )}
          {isDraft && <ValidateButton documentId={doc.id} />}
        </div>
      </div>
      <DocumentItems document={doc} articles={articles} isDraft={isDraft} />
    </div>
  )
}