'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { validateDocument } from '@/lib/actions/documents'

export function ValidateButton({ documentId }: { documentId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleValidate() {
    if (!confirm('Valider ce document ? Cette action générera les mouvements de stock et verrouillera le document.')) return
    setLoading(true)
    setError('')
    const result = await validateDocument(documentId)
    if (!result.success) {
      setError(result.error ?? 'Erreur')
      setLoading(false)
    } else {
      router.refresh()
    }
  }

  return (
    <div>
      {error && <div className="text-sm text-red-600 mb-2">{error}</div>}
      <button onClick={handleValidate} disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors">
        {loading ? 'Validation...' : 'Valider le document'}
      </button>
    </div>
  )
}