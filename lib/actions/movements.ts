'use server'

import { createClient } from '@/lib/supabase'
import { movementFiltersSchema } from '@/lib/validations'
import type { MovementWithRelations, MovementFilters } from '@/lib/types'

export async function getMovements(filters?: MovementFilters): Promise<MovementWithRelations[]> {
  const supabase = createClient()
  if (filters) {
    const parsed = movementFiltersSchema.safeParse(filters)
    if (!parsed.success) filters = {}
  }
  let query = supabase
    .from('movements')
    .select('*, article:articles(*), warehouse:warehouses(*), document:documents(*)')
    .order('created_at', { ascending: false })
  if (filters?.article_id) query = query.eq('article_id', filters.article_id)
  if (filters?.warehouse_id) query = query.eq('warehouse_id', filters.warehouse_id)
  if (filters?.type) query = query.eq('type', filters.type)
  if (filters?.date_from) query = query.gte('created_at', filters.date_from)
  if (filters?.date_to) query = query.lte('created_at', filters.date_to + 'T23:59:59')
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
}