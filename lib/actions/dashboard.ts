'use server'

import { createClient } from '@/lib/supabase'
import type { DashboardStats } from '@/lib/types'

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = createClient()
  const { count: total_articles } = await supabase.from('articles').select('*', { count: 'exact', head: true })
  const { count: total_warehouses } = await supabase.from('warehouses').select('*', { count: 'exact', head: true })
  const { data: recent_movements } = await supabase
    .from('movements')
    .select('*, article:articles(*), warehouse:warehouses(*), document:documents(*)')
    .order('created_at', { ascending: false })
    .limit(10)
  const { data: articles } = await supabase.from('articles').select('*')
  const { data: movements } = await supabase.from('movements').select('article_id, type, quantity')
  const stockMap = new Map<string, number>()
  for (const m of movements ?? []) {
    const current = stockMap.get(m.article_id) ?? 0
    stockMap.set(m.article_id, m.type === 'IN' ? current + m.quantity : current - m.quantity)
  }
  const low_stock_articles = (articles ?? [])
    .map((a) => ({ ...a, stock: stockMap.get(a.id) ?? 0 }))
    .filter((a) => a.stock <= a.min_stock)
    .sort((a, b) => a.stock - b.stock)
  return {
    total_articles: total_articles ?? 0,
    total_warehouses: total_warehouses ?? 0,
    recent_movements: recent_movements ?? [],
    low_stock_articles,
  }
}