'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createArticle, updateArticle } from '@/lib/actions/articles'
import { SubmitButton, InputField, SelectField, Alert, BackLink } from '@/app/_components/ui'
import type { Article } from '@/lib/types'

export function ArticleForm({ article }: { article?: Article }) {
  const router = useRouter()
  const isEdit = !!article
  const [error, setError] = useState('')

  async function handleSubmit(formData: FormData) {
    setError('')
    const result = isEdit
      ? await updateArticle(article!.id, formData)
      : await createArticle(formData)
    if (result.success) {
      router.push('/articles')
    } else {
      setError(result.error ?? 'Erreur')
    }
  }

  return (
    <div>
      <BackLink href="/articles" label="Articles" />
      <h1 className="text-xl font-semibold text-neutral-900 mb-6">
        {isEdit ? 'Modifier article' : 'Nouvel article'}
      </h1>
      {isEdit && article?.code && (
        <p className="text-sm text-neutral-500 mb-4">Code : {article.code}</p>
      )}
      {error && (
        <div className="mb-4">
          <Alert message={error} />
        </div>
      )}
      <form action={handleSubmit} className="max-w-lg space-y-4">
        <InputField
          label="Nom"
          name="name"
          defaultValue={article?.name ?? ''}
          placeholder="Nom article"
          required
        />
        <SelectField
          label="Unite"
          name="unit"
          required
          defaultValue={article?.unit ?? ''}
          options={[
            { value: 'pcs', label: 'Piece (pcs)' },
            { value: 'kg', label: 'Kilogramme (kg)' },
            { value: 'g', label: 'Gramme (g)' },
            { value: 'm', label: 'Metre (m)' },
            { value: 'l', label: 'Litre (l)' },
            { value: 'ml', label: 'Millilitre (ml)' },
            { value: 'unite', label: 'Unite' },
            { value: 'boite', label: 'Boite' },
            { value: 'carton', label: 'Carton' },
            { value: 'rouleau', label: 'Rouleau' },
            { value: 'sac', label: 'Sac' },
            { value: 'palette', label: 'Palette' },
          ]}
        />
        <InputField
          label="Stock minimum"
          name="min_stock"
          type="number"
          defaultValue={article?.min_stock ?? 0}
        />
        <div className="pt-2">
          <SubmitButton>{isEdit ? 'Mettre a jour' : 'Creer'}</SubmitButton>
        </div>
      </form>
    </div>
  )
}