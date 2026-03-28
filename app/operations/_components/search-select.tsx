'use client'

import { useState, useRef, useEffect } from 'react'

type Option = {
  value: string
  label: string
  sub?: string
}

export function SearchSelect({ label, options, value, onChange, required = false, placeholder = 'Rechercher...' }: { label: string; options: Option[]; value: string; onChange: (val: string) => void; required?: boolean; placeholder?: string }) {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const selected = options.find((o) => o.value === value)

  const filtered = search
    ? options.filter((o) =>
        o.label.toLowerCase().includes(search.toLowerCase()) ||
        (o.sub && o.sub.toLowerCase().includes(search.toLowerCase()))
      )
    : options

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSelect(val: string) {
    onChange(val)
    setSearch('')
    setOpen(false)
  }

  function handleClear() {
    onChange('')
    setSearch('')
  }

  return (
    <div ref={ref} className="relative">
      <label className="block text-sm font-medium text-neutral-600 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {selected ? (
        <div className="flex items-center justify-between w-full px-3.5 py-2.5 border border-emerald-200 rounded-lg text-sm bg-emerald-50/50">
          <span className="font-medium text-neutral-900">
            {selected.label}
            {selected.sub && <span className="text-neutral-400 ml-1.5 font-normal">({selected.sub})</span>}
          </span>
          <button
            onClick={handleClear}
            className="text-neutral-400 hover:text-red-500 ml-2 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 border border-neutral-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder:text-neutral-400 transition-all"
        />
      )}
      {open && !selected && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-neutral-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-4 py-3 text-sm text-neutral-400">Aucun resultat</div>
          ) : (
            filtered.map((o) => (
              <button
                key={o.value}
                onClick={() => handleSelect(o.value)}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-50 transition-colors border-b border-neutral-50 last:border-0"
              >
                <span className="font-medium text-neutral-900">{o.label}</span>
                {o.sub && <span className="text-neutral-400 ml-1.5">({o.sub})</span>}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
