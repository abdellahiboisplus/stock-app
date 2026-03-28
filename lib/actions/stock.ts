'use server'

import { createClient } from '@/lib/supabase'

export type WarehouseStock = {
  warehouse_id: string
  warehouse_name: string
  total_in: number
  total_out: number
  stock: number
}

export type ArticleStock = {
  article_id: string
  article_name: string
  article_code: string | null
  article_unit: string | null
  min_stock: number
  total_stock: number
  warehouses: WarehouseStock[]
}

export async function getStock(): Promise<ArticleStock[]> {
  const supabase = createClient()

  const { data: articles } = await supabase.from('articles').select('*').order('name')
  const { data: warehouses } = await supabase.from('warehouses').select('*').order('name')
  const { data: movements } = await supabase.from('movements').select('article_id, warehouse_id, type, quantity')

  if (!articles || !warehouses) return []

  const map = new Map<string, { total_in: number; total_out: number }>()

  for (const m of movements || []) {
    const key = m.article_id + '__' + m.warehouse_id
    const current = map.get(key) || { total_in: 0, total_out: 0 }
    if (m.type === 'IN') {
      current.total_in += m.quantity
    } else {
      current.total_out += m.quantity
    }
    map.set(key, current)
  }

  const result: ArticleStock[] = []

  for (const a of articles) {
    const warehouseStocks: WarehouseStock[] = []
    let totalStock = 0

    for (const w of warehouses) {
      const key = a.id + '__' + w.id
      const data = map.get(key) || { total_in: 0, total_out: 0 }
      const stock = data.total_in - data.total_out
      totalStock += stock
      warehouseStocks.push({
        warehouse_id: w.id,
        warehouse_name: w.name,
        total_in: data.total_in,
        total_out: data.total_out,
        stock: stock,
      })
    }

    result.push({
      article_id: a.id,
      article_name: a.name,
      article_code: a.code,
      article_unit: a.unit,
      min_stock: a.min_stock,
      total_stock: totalStock,
      warehouses: warehouseStocks,
    })
  }

  return result
}