'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase'
import { documentItemSchema } from '@/lib/validations'
import type { ActionResult, Document, DocumentWithRelations, DocumentItem } from '@/lib/types'

async function generateDocNumber(type: string): Promise<string> {
  const prefix = type === 'IN' ? 'BE' : 'BS'
  const supabase = createClient()
  const { data } = await supabase
    .from('documents')
    .select('number')
    .like('number', prefix + '-%')
    .order('number', { ascending: false })
    .limit(1)
  if (data && data.length > 0) {
    const lastNum = parseInt(data[0].number.replace(prefix + '-', ''), 10)
    return prefix + '-' + String(lastNum + 1).padStart(3, '0')
  }
  return prefix + '-001'
}

function revalidateAll(docId?: string) {
  revalidatePath('/documents')
  revalidatePath('/operations')
  revalidatePath('/stock')
  revalidatePath('/dashboard')
  revalidatePath('/movements')
  if (docId) revalidatePath('/documents/' + docId)
}

export async function getDocuments(type?: string): Promise<Document[]> {
  const supabase = createClient()
  let query = supabase.from('documents').select('*').order('created_at', { ascending: false })
  if (type) query = query.eq('type', type)
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function getDocument(id: string): Promise<DocumentWithRelations | null> {
  const supabase = createClient()
  const { data: doc, error: docErr } = await supabase.from('documents').select('*').eq('id', id).single()
  if (docErr || !doc) return null
  const { data: warehouse } = await supabase.from('warehouses').select('*').eq('id', doc.warehouse_id).single()
  const { data: items } = await supabase.from('document_items').select('*, article:articles(*)').eq('document_id', id)
  return { ...doc, warehouse: warehouse!, items: items ?? [] }
}

export async function createDocument(formData: FormData): Promise<ActionResult<Document>> {
  const type = formData.get('type') as string
  const warehouse_id = formData.get('warehouse_id') as string
  const notes = formData.get('notes') as string

  if (!type || (type !== 'IN' && type !== 'OUT')) {
    return { success: false, error: 'Type invalide' }
  }
  if (!warehouse_id) {
    return { success: false, error: 'Selectionnez un entrepot' }
  }

  const number = await generateDocNumber(type)
  const supabase = createClient()
  const { data, error } = await supabase
    .from('documents')
    .insert({ number, type, warehouse_id, status: 'draft', notes: notes || null })
    .select()
    .single()

  if (error) return { success: false, error: error.message }
  revalidateAll()
  return { success: true, data }
}

export async function addDocumentItem(formData: FormData): Promise<ActionResult<DocumentItem>> {
  const raw = {
    document_id: formData.get('document_id') as string,
    article_id: formData.get('article_id') as string,
    quantity: Number(formData.get('quantity')),
  }
  const parsed = documentItemSchema.safeParse(raw)
  if (!parsed.success) return { success: false, error: parsed.error.errors[0].message }
  const supabase = createClient()
  const { data: doc } = await supabase.from('documents').select('status').eq('id', raw.document_id).single()
  if (doc?.status === 'validated') return { success: false, error: 'Document valide, ajout impossible' }
  const { data, error } = await supabase.from('document_items').insert(parsed.data).select().single()
  if (error) return { success: false, error: error.message }
  revalidateAll(raw.document_id)
  return { success: true, data }
}

export async function removeDocumentItem(itemId: string, documentId: string): Promise<ActionResult> {
  const supabase = createClient()
  const { data: doc } = await supabase.from('documents').select('status').eq('id', documentId).single()
  if (doc?.status === 'validated') return { success: false, error: 'Document valide, suppression impossible' }
  const { error } = await supabase.from('document_items').delete().eq('id', itemId)
  if (error) return { success: false, error: error.message }
  revalidateAll(documentId)
  return { success: true }
}

export async function checkStockForOut(
  warehouseId: string,
  items: { article_id: string; quantity: number }[]
): Promise<ActionResult> {
  const supabase = createClient()
  const { data: movements } = await supabase
    .from('movements')
    .select('article_id, warehouse_id, type, quantity')
    .eq('warehouse_id', warehouseId)

  const stockMap = new Map<string, number>()
  for (const m of movements ?? []) {
    const current = stockMap.get(m.article_id) ?? 0
    stockMap.set(m.article_id, m.type === 'IN' ? current + m.quantity : current - m.quantity)
  }

  for (const item of items) {
    const available = stockMap.get(item.article_id) ?? 0
    if (available < item.quantity) {
      const { data: art } = await supabase.from('articles').select('name').eq('id', item.article_id).single()
      const { data: wh } = await supabase.from('warehouses').select('name').eq('id', warehouseId).single()
      if (available === 0) {
        return {
          success: false,
          error: (art?.name || 'Article') + ' : aucun stock dans ' + (wh?.name || 'cet entrepot')
        }
      }
      return {
        success: false,
        error: (art?.name || 'Article') + ' : stock insuffisant dans ' + (wh?.name || 'cet entrepot') + ' (disponible: ' + available + ', demande: ' + item.quantity + ')'
      }
    }
  }

  return { success: true }
}

export async function validateDocument(id: string): Promise<ActionResult> {
  const supabase = createClient()
  const { data: doc } = await supabase.from('documents').select('*').eq('id', id).single()
  if (!doc) return { success: false, error: 'Document introuvable' }
  if (doc.status === 'validated') return { success: false, error: 'Document deja valide' }
  const { data: items } = await supabase.from('document_items').select('*').eq('document_id', id)
  if (!items || items.length === 0) return { success: false, error: 'Ajoutez au moins un article' }

  if (doc.type === 'OUT') {
    const stockCheck = await checkStockForOut(
      doc.warehouse_id,
      items.map((i) => ({ article_id: i.article_id, quantity: i.quantity }))
    )
    if (!stockCheck.success) return stockCheck
  }

  const movementsToInsert = items.map((item) => ({
    article_id: item.article_id,
    warehouse_id: doc.warehouse_id,
    document_id: doc.id,
    type: doc.type,
    quantity: item.quantity,
  }))
  const { error: movErr } = await supabase.from('movements').insert(movementsToInsert)
  if (movErr) return { success: false, error: movErr.message }
  const { error: updErr } = await supabase.from('documents').update({ status: 'validated' }).eq('id', id)
  if (updErr) return { success: false, error: updErr.message }
  revalidateAll(id)
  return { success: true }
}