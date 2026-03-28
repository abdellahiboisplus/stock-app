import { notFound } from 'next/navigation'
import { getArticle } from '@/lib/actions/articles'
import { ArticleForm } from '../_components/article-form'

export default async function EditArticlePage({ params }: { params: { id: string } }) {
  const article = await getArticle(params.id)
  if (!article) notFound()
  return <ArticleForm article={article} />
}