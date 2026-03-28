'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase'
import { warehouseSchema, warehouseUpdateSchema } from '@/lib/validations'
import type { ActionResult, Warehouse } from '@/lib/types'

export async function getWarehouses(): Promise<Warehouse[]> {
  const supabase = createClient()
  const { data, error } = await supabase.from('warehouses').select('*').order('name')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function getWarehouse(id: string): Promise<Warehouse | null> {
  const supabase = createClient()
  const { data, error } = await supabase.from('warehouses').select('*').eq('id', id).single()
  if (error) return null
  return data
}

export async function createWarehouse(formData: FormData): Promise<ActionResult<Warehouse>> {
  const raw = {
    name: formData.get('name') as string,
    location: formData.get('location') as string,
  }
  const parsed = warehouseSchema.safeParse(raw)
  if (!parsed.success) return { success: false, error: parsed.error.errors[0].message }
  const supabase = createClient()
  const { data, error } = await supabase.from('warehouses').insert(parsed.data).select().single()
  if (error) return { success: false, error: error.message }
  revalidatePath('/warehouses')
  revalidatePath('/dashboard')
  return { success: true, data }
}

export async function updateWarehouse(id: string, formData: FormData): Promise<ActionResult<Warehouse>> {
  const raw = {
    name: formData.get('name') as string,
    location: formData.get('location') as string,
  }
  const parsed = warehouseUpdateSchema.safeParse(raw)
  if (!parsed.success) return { success: false, error: parsed.error.errors[0].message }
  const supabase = createClient()
  const { data, error } = await supabase.from('warehouses').update(parsed.data).eq('id', id).select().single()
  if (error) return { success: false, error: error.message }
  revalidatePath('/warehouses')
  revalidatePath('/dashboard')
  return { success: true, data }
}

export async function deleteWarehouse(id: string): Promise<ActionResult> {
  const supabase = createClient()
  const { count } = await supabase.from('documents').select('*', { count: 'exact', head: true }).eq('warehouse_id', id)
  if (count && count > 0) {
    return { success: false, error: 'Impossible de supprimer: entrepôt utilisé dans des documents' }
  }
  const { error } = await supabase.from('warehouses').delete().eq('id', id)
  if (error) return { success: false, error: error.message }
  revalidatePath('/warehouses')
  revalidatePath('/dashboard')
  return { success: true }
}