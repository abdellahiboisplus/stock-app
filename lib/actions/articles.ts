'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase'
import { articleSchema, articleUpdateSchema } from '@/lib/validations'
import type { ActionResult, Article, ArticleWithStock } from '@/lib/types'

async function generateArticleCode(): Promise<string> {
  const supabase = createClient()
  const { data } = await supabase
    .from('articles')
    .select('code')
    .like('code', 'ART-%')
    .order('code', { ascending: false })
    .limit(1)
  if (data && data.length > 0 && data[0].code) {
    const lastNum = parseInt(data[0].code.replace('ART-', ''), 10)
    return `ART-${String(lastNum + 1).padStart(3, '0')}`
  }
  return 'ART-001'
}

export async function getArticles(search?: string): Promise<Article[]> {
  const supabase = createClient()
  let query = supabase.from('articles').select('*').order('created_at', { ascending: false })
  if (search) {
    query = query.or(`name.ilike.%${search}%,code.ilike.%${search}%`)
  }
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function getArticle(id: string): Promise<Article | null> {
  const supabase = createClient()
  const { data, error } = await supabase.from('articles').select('*').eq('id', id).single()
  if (error) return null
  return data
}

export async function getArticlesWithStock(): Promise<ArticleWithStock[]> {
  const supabase = createClient()
  const { data: articles, error: artErr } = await supabase.from('articles').select('*').order('name')
  if (artErr) throw new Error(artErr.message)
  const { data: movements, error: movErr } = await supabase.from('movements').select('article_id, type, quantity')
  if (movErr) throw new Error(movErr.message)
  const stockMap = new Map<string, number>()
  for (const m of movements ?? []) {
    const current = stockMap.get(m.article_id) ?? 0
    stockMap.set(m.article_id, m.type === 'IN' ? current + m.quantity : current - m.quantity)
  }
  return (articles ?? []).map((a) => ({ ...a, stock: stockMap.get(a.id) ?? 0 }))
}

export async function createArticle(formData: FormData): Promise<ActionResult<Article>> {
  const code = await generateArticleCode()
  const raw = {
    name: formData.get('name') as string,
    code: code,
    unit: formData.get('unit') as string,
    min_stock: Number(formData.get('min_stock')) || 0,
  }
  const parsed = articleSchema.safeParse(raw)
  if (!parsed.success) return { success: false, error: parsed.error.errors[0].message }
  const supabase = createClient()
  const { data, error } = await supabase.from('articles').insert(parsed.data).select().single()
  if (error) {
    if (error.code === '23505') return { success: false, error: 'Ce code article existe déjà' }
    return { success: false, error: error.message }
  }
  revalidatePath('/articles')
  revalidatePath('/dashboard')
  return { success: true, data }
}

export async function updateArticle(id: string, formData: FormData): Promise<ActionResult<Article>> {
  const raw = {
    name: formData.get('name') as string,
    unit: formData.get('unit') as string,
    min_stock: Number(formData.get('min_stock')) || 0,
  }
  const parsed = articleUpdateSchema.safeParse(raw)
  if (!parsed.success) return { success: false, error: parsed.error.errors[0].message }
  const supabase = createClient()
  const { data, error } = await supabase.from('articles').update(parsed.data).eq('id', id).select().single()
  if (error) return { success: false, error: error.message }
  revalidatePath('/articles')
  revalidatePath('/dashboard')
  return { success: true, data }
}

export async function deleteArticle(id: string): Promise<ActionResult> {
  const supabase = createClient()
  const { count } = await supabase.from('movements').select('*', { count: 'exact', head: true }).eq('article_id', id)
  if (count && count > 0) {
    return { success: false, error: 'Impossible de supprimer: article utilisé dans des mouvements' }
  }
  const { error } = await supabase.from('articles').delete().eq('id', id)
  if (error) return { success: false, error: error.message }
  revalidatePath('/articles')
  revalidatePath('/dashboard')
  return { success: true }
}