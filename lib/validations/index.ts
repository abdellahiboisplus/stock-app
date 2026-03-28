import { z } from 'zod'

export const articleSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100, 'Maximum 100 caractères'),
  code: z.string().max(50, 'Maximum 50 caractères').nullable().optional().transform((v) => v || null),
  unit: z.string().max(20, 'Maximum 20 caractères').nullable().optional().transform((v) => v || null),
  min_stock: z.number({ invalid_type_error: 'Doit être un nombre' }).int('Doit être un entier').min(0, 'Minimum 0').default(0),
})

export const articleUpdateSchema = articleSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Au moins un champ requis' }
)

export const warehouseSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100, 'Maximum 100 caractères'),
  location: z.string().max(200, 'Maximum 200 caractères').nullable().optional().transform((v) => v || null),
})

export const warehouseUpdateSchema = warehouseSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Au moins un champ requis' }
)

export const documentSchema = z.object({
  number: z.string().min(1, 'Le numéro est requis').max(50, 'Maximum 50 caractères'),
  type: z.enum(['IN', 'OUT'], { errorMap: () => ({ message: 'Type invalide: IN ou OUT' }) }),
  warehouse_id: z.string().uuid('Entrepôt invalide'),
  notes: z.string().max(500, 'Maximum 500 caractères').nullable().optional().transform((v) => v || null),
})

export const documentUpdateSchema = z.object({
  warehouse_id: z.string().uuid('Entrepôt invalide').optional(),
  notes: z.string().max(500, 'Maximum 500 caractères').nullable().optional().transform((v) => v || null),
})

export const documentItemSchema = z.object({
  document_id: z.string().uuid('Document invalide'),
  article_id: z.string().uuid('Article invalide'),
  quantity: z.number({ invalid_type_error: 'Doit être un nombre' }).int('Doit être un entier').min(1, 'Quantité minimum: 1'),
})

export const documentItemUpdateSchema = z.object({
  article_id: z.string().uuid('Article invalide').optional(),
  quantity: z.number({ invalid_type_error: 'Doit être un nombre' }).int('Doit être un entier').min(1, 'Quantité minimum: 1').optional(),
})

export const movementFiltersSchema = z.object({
  article_id: z.string().uuid().optional(),
  warehouse_id: z.string().uuid().optional(),
  type: z.enum(['IN', 'OUT']).optional(),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Email invalide').max(100, 'Maximum 100 caractères'),
  password: z.string().min(6, 'Minimum 6 caractères').max(100, 'Maximum 100 caractères'),
})

export type ArticleFormData = z.infer<typeof articleSchema>
export type WarehouseFormData = z.infer<typeof warehouseSchema>
export type DocumentFormData = z.infer<typeof documentSchema>
export type DocumentItemFormData = z.infer<typeof documentItemSchema>
export type MovementFiltersData = z.infer<typeof movementFiltersSchema>
export type LoginFormData = z.infer<typeof loginSchema>