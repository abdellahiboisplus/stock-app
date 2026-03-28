'use client'

import { useFormStatus } from 'react-dom'
import { ReactNode } from 'react'

export function SubmitButton({ children = 'Enregistrer', className = '' }: { children?: ReactNode; className?: string }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={`px-5 py-2.5 bg-neutral-900 text-white rounded-lg text-sm font-medium hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm ${className}`}
    >
      {pending ? 'Chargement...' : children}
    </button>
  )
}

export function InputField({ label, name, type = 'text', defaultValue = '', placeholder = '', required = false }: { label: string; name: string; type?: string; defaultValue?: string | number; placeholder?: string; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-neutral-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder:text-neutral-400 transition-all duration-200"
      />
    </div>
  )
}

export function SelectField({ label, name, options, defaultValue = '', required = false }: { label: string; name: string; options: { value: string; label: string }[]; defaultValue?: string; required?: boolean }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-neutral-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-200"
      >
        <option value="">-- Selectionner --</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

export function TextareaField({ label, name, defaultValue = '', placeholder = '', rows = 3 }: { label: string; name: string; defaultValue?: string; placeholder?: string; rows?: number }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-neutral-600">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder:text-neutral-400 resize-none transition-all duration-200"
      />
    </div>
  )
}

export function Alert({ message, type = 'error' }: { message: string; type?: 'error' | 'success' }) {
  const styles = type === 'error'
    ? 'bg-red-50 text-red-700 border-red-100'
    : 'bg-emerald-50 text-emerald-700 border-emerald-100'
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-sm ${styles}`}>
      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white ${type === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}>
        {type === 'error' ? '!' : '\u2713'}
      </span>
      {message}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">{title}</h1>
        {subtitle && <p className="text-sm text-neutral-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Badge({ children, variant = 'default' }: { children: ReactNode; variant?: 'default' | 'success' | 'warning' | 'danger' }) {
  const styles: Record<string, string> = {
    default: 'bg-neutral-100 text-neutral-600',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    warning: 'bg-amber-50 text-amber-700 border border-amber-100',
    danger: 'bg-red-50 text-red-700 border border-red-100',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${styles[variant]}`}>
      {children}
    </span>
  )
}

export function EmptyState({ message, icon }: { message: string; icon?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-neutral-400">
      <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mb-3 text-lg">
        {icon ?? '\u25CB'}
      </div>
      <p className="text-sm">{message}</p>
    </div>
  )
}

export function BackLink({ href, label = 'Retour' }: { href: string; label?: string }) {
  return (
    <a href={href} className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 mb-6 transition-colors">
      &larr; {label}
    </a>
  )
}

export function StatCard({ label, value, icon, color = 'neutral', href }: { label: string; value: number | string; icon?: string; color?: 'neutral' | 'emerald' | 'amber' | 'red'; href?: string }) {
  const colors: Record<string, string> = {
    neutral: 'bg-white border-neutral-200',
    emerald: 'bg-emerald-50/50 border-emerald-100',
    amber: 'bg-amber-50/50 border-amber-100',
    red: 'bg-red-50/50 border-red-100',
  }
  const textColors: Record<string, string> = {
    neutral: 'text-neutral-900',
    emerald: 'text-emerald-700',
    amber: 'text-amber-700',
    red: 'text-red-700',
  }
  const inner = (
    <div className={`${colors[color]} border rounded-xl p-5 transition-all duration-200 ${href ? 'hover:shadow-md cursor-pointer' : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-neutral-500">{label}</p>
        {icon && <span className="text-lg opacity-40">{icon}</span>}
      </div>
      <p className={`text-3xl font-bold ${textColors[color]}`}>{value}</p>
    </div>
  )
  if (href) {
    return <a href={href}>{inner}</a>
  }
  return inner
}
