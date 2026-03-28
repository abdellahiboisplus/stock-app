export type Article = {
  id: string
  name: string
  code: string | null
  unit: string | null
  min_stock: number
  created_at: string
}

export type ArticleInsert = Omit<Article, 'id' | 'created_at'>
export type ArticleUpdate = Partial<ArticleInsert>

export type ArticleWithStock = Article & {
  stock: number
}

export type Warehouse = {
  id: string
  name: string
  location: string | null
  created_at: string
}

export type WarehouseInsert = Omit<Warehouse, 'id' | 'created_at'>
export type WarehouseUpdate = Partial<WarehouseInsert>

export type DocumentType = 'IN' | 'OUT'
export type DocumentStatus = 'draft' | 'validated'

export type Document = {
  id: string
  number: string
  type: DocumentType
  warehouse_id: string
  status: DocumentStatus
  notes: string | null
  created_at: string
}

export type DocumentInsert = Omit<Document, 'id' | 'created_at' | 'status'>
export type DocumentUpdate = Partial<Omit<DocumentInsert, 'number'>>

export type DocumentWithRelations = Document & {
  warehouse: Warehouse
  items: DocumentItemWithArticle[]
}

export type DocumentItem = {
  id: string
  document_id: string
  article_id: string
  quantity: number
}

export type DocumentItemInsert = Omit<DocumentItem, 'id'>
export type DocumentItemUpdate = Partial<Omit<DocumentItemInsert, 'document_id'>>

export type DocumentItemWithArticle = DocumentItem & {
  article: Article
}

export type MovementType = 'IN' | 'OUT'

export type Movement = {
  id: string
  article_id: string
  warehouse_id: string
  document_id: string
  type: MovementType
  quantity: number
  created_at: string
}

export type MovementWithRelations = Movement & {
  article: Article
  warehouse: Warehouse
  document: Document
}

export type DashboardStats = {
  total_articles: number
  total_warehouses: number
  recent_movements: MovementWithRelations[]
  low_stock_articles: ArticleWithStock[]
}

export type MovementFilters = {
  article_id?: string
  warehouse_id?: string
  type?: MovementType
  date_from?: string
  date_to?: string
}

export type ActionResult<T = void> = {
  success: boolean
  data?: T
  error?: string
}