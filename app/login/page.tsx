'use client'

import { useState } from 'react'
import { login } from '@/lib/actions/auth'
import { SubmitButton, InputField, Alert } from '@/app/_components/ui'

export default function LoginPage() {
  const [error, setError] = useState('')

  async function handleSubmit(formData: FormData) {
    setError('')
    const result = await login(formData)
    if (result && !result.success) {
      setError(result.error ?? 'Erreur de connexion')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="w-full max-w-sm mx-auto p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-neutral-900">StockPro</h1>
          <p className="text-sm text-neutral-500 mt-1">Connectez-vous</p>
        </div>
        {error && <div className="mb-4"><Alert message={error} /></div>}
        <form action={handleSubmit} className="space-y-4">
          <InputField label="Email" name="email" type="email" placeholder="admin@example.com" required />
          <InputField label="Mot de passe" name="password" type="password" placeholder="••••••" required />
          <SubmitButton className="w-full">Se connecter</SubmitButton>
        </form>
      </div>
    </div>
  )
}