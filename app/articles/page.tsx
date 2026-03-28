import { getArticlesWithStock } from '@/lib/actions/articles'
import { PageHeader } from '@/app/_components/ui'
import { ArticlesTable } from './_components/articles-table'
import Link from 'next/link'

export default async function ArticlesPage() {
  const articles = await getArticlesWithStock()
  return (
    <div>
      <PageHeader
        title="Articles"
        action={
          <Link href="/articles/new" className="px-4 py-2 bg-neutral-900 text-white rounded-md text-sm font-medium hover:bg-neutral-800 transition-colors">
            + Nouvel article
          </Link>
        }
      />
      <ArticlesTable articles={articles} />
    </div>
  )
}