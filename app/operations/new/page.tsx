'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createDocument, addDocumentItem, validateDocument, checkStockForOut } from '@/lib/actions/documents'
import { getWarehouses } from '@/lib/actions/warehouses'
import { getArticles } from '@/lib/actions/articles'
import { Alert, BackLink, EmptyState } from '@/app/_components/ui'
import { SearchSelect } from '../_components/search-select'
import type { Warehouse, Article } from '@/lib/types'

type ItemLine = {
  article_id: string
  article_name: string
  article_code: string | null
  article_unit: string | null
  quantity: number
}

export default function NewOperationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const type = searchParams.get('type') || 'IN'
  const isEntry = type === 'IN'

  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [warehouseId, setWarehouseId] = useState('')
  const [items, setItems] = useState<ItemLine[]>([])
  const [selectedArticle, setSelectedArticle] = useState('')
  const [selectedQty, setSelectedQty] = useState(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getWarehouses().then(setWarehouses)
    getArticles().then(setArticles)
  }, [])

  function handleAddItem() {
    if (!selectedArticle) { setError('Selectionnez un article'); return }
    if (selectedQty < 1) { setError('Quantite minimum 1'); return }
    const article = articles.find((a) => a.id === selectedArticle)
    if (!article) return
    const existing = items.find((i) => i.article_id === selectedArticle)
    if (existing) {
      setItems(items.map((i) => i.article_id === selectedArticle ? { ...i, quantity: i.quantity + selectedQty } : i))
    } else {
      setItems([...items, {
        article_id: selectedArticle,
        article_name: article.name,
        article_code: article.code,
        article_unit: article.unit,
        quantity: selectedQty,
      }])
    }
    setSelectedArticle('')
    setSelectedQty(1)
    setError('')
  }

  function removeItem(articleId: string) {
    setItems(items.filter((i) => i.article_id !== articleId))
  }

  async function handleValidate() {
    if (!warehouseId) { setError('Selectionnez un entrepot'); return }
    if (items.length === 0) { setError('Ajoutez au moins un article'); return }
    setLoading(true)
    setError('')

    if (type === 'OUT') {
      const stockCheck = await checkStockForOut(
        warehouseId,
        items.map((i) => ({ article_id: i.article_id, quantity: i.quantity }))
      )
      if (!stockCheck.success) {
        setError(stockCheck.error || 'Stock insuffisant')
        setLoading(false)
        return
      }
    }

    const docForm = new FormData()
    docForm.set('type', type)
    docForm.set('warehouse_id', warehouseId)
    docForm.set('notes', '')
    const docResult = await createDocument(docForm)
    if (!docResult.success || !docResult.data) {
      setError(docResult.error || 'Erreur creation document')
      setLoading(false)
      return
    }
    const docId = docResult.data.id

    for (const item of items) {
      const itemForm = new FormData()
      itemForm.set('document_id', docId)
      itemForm.set('article_id', item.article_id)
      itemForm.set('quantity', String(item.quantity))
      const itemResult = await addDocumentItem(itemForm)
      if (!itemResult.success) {
        setError(itemResult.error || 'Erreur ajout article')
        setLoading(false)
        return
      }
    }

    const valResult = await validateDocument(docId)
    if (!valResult.success) {
      setError(valResult.error || 'Erreur validation')
      setLoading(false)
      return
    }

    window.open('/documents/' + docId + '/pdf', '_blank')
    router.push('/operations')
  }

  const totalQty = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <div>
      <BackLink href="/operations" label="Operations" />

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold text-white ${isEntry ? 'bg-emerald-500' : 'bg-amber-500'}`}>
            {isEntry ? '+' : '-'}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              {isEntry ? 'Nouvelle Entree' : 'Nouvelle Sortie'}
            </h1>
            <p className="text-sm text-neutral-500">
              {isEntry ? 'Numero auto: BE-XXX' : 'Numero auto: BS-XXX'}
            </p>
          </div>
        </div>
      </div>

      {error && <div className="mb-6"><Alert message={error} /></div>}

      <div className="max-w-3xl space-y-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-neutral-700 mb-4">Entrepot</h2>
          <SearchSelect
            label="Choisir un entrepot"
            required
            placeholder="Rechercher un entrepot..."
            value={warehouseId}
            onChange={setWarehouseId}
            options={warehouses.map((w) => ({ value: w.id, label: w.name, sub: w.location || undefined }))}
          />
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-neutral-700 mb-4">Articles</h2>
          <div className="flex items-end gap-3 mb-4">
            <div className="flex-1">
              <SearchSelect
                label="Rechercher un article"
                required
                placeholder="Nom ou code article..."
                value={selectedArticle}
                onChange={setSelectedArticle}
                options={articles.map((a) => ({ value: a.id, label: a.name, sub: a.code || undefined }))}
              />
            </div>
            <div className="w-28">
              <label className="block text-sm font-medium text-neutral-600 mb-1.5">Quantite</label>
              <input
                type="number"
                value={selectedQty}
                onChange={(e) => setSelectedQty(Number(e.target.value))}
                min={1}
                className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
            <button
              onClick={handleAddItem}
              className="px-5 py-2.5 bg-neutral-900 text-white rounded-lg text-sm font-medium hover:bg-neutral-800 transition-all shadow-sm"
            >
              Ajouter
            </button>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-8 text-neutral-400 text-sm border-t border-neutral-100 mt-4">
              Aucun article ajoute
            </div>
          ) : (
            <div className="border border-neutral-200 rounded-lg overflow-hidden mt-4">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50/80 border-b border-neutral-100">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium text-neutral-500 text-xs uppercase tracking-wider">#</th>
                    <th className="text-left px-4 py-2.5 font-medium text-neutral-500 text-xs uppercase tracking-wider">Article</th>
                    <th className="text-left px-4 py-2.5 font-medium text-neutral-500 text-xs uppercase tracking-wider">Code</th>
                    <th className="text-left px-4 py-2.5 font-medium text-neutral-500 text-xs uppercase tracking-wider">Unite</th>
                    <th className="text-right px-4 py-2.5 font-medium text-neutral-500 text-xs uppercase tracking-wider">Qte</th>
                    <th className="text-right px-4 py-2.5 font-medium text-neutral-500 text-xs uppercase tracking-wider"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {items.map((item, i) => (
                    <tr key={item.article_id} className="hover:bg-neutral-50/50">
                      <td className="px-4 py-3 text-neutral-400">{i + 1}</td>
                      <td className="px-4 py-3 font-medium text-neutral-900">{item.article_name}</td>
                      <td className="px-4 py-3 text-neutral-500">{item.article_code || '--'}</td>
                      <td className="px-4 py-3 text-neutral-500">{item.article_unit || '--'}</td>
                      <td className="px-4 py-3 text-right font-semibold">{item.quantity}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => removeItem(item.article_id)}
                          className="px-2 py-1 text-xs text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                        >
                          Retirer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-neutral-200 bg-neutral-50/80">
                  <tr>
                    <td colSpan={4} className="px-4 py-3 text-right text-sm font-medium text-neutral-600">Total</td>
                    <td className="px-4 py-3 text-right text-lg font-bold text-neutral-900">{totalQty}</td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>

        <div className="flex justify-end pb-8">
          <button
            onClick={handleValidate}
            disabled={loading || items.length === 0}
            className={`px-8 py-3 text-white rounded-xl text-sm font-semibold transition-all duration-200 shadow-md disabled:opacity-50 ${isEntry ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'}`}
          >
            {loading ? 'Traitement...' : 'Valider et Imprimer'}
          </button>
        </div>
      </div>
    </div>
  )
}