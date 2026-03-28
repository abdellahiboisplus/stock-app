import { getStock } from '@/lib/actions/stock'
import { getWarehouses } from '@/lib/actions/warehouses'
import { StockView } from './_components/stock-view'

export default async function StockPage() {
  const [stockData, warehouses] = await Promise.all([
    getStock(),
    getWarehouses(),
  ])
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-neutral-900">Etat du Stock</h1>
        <p className="text-sm text-neutral-500 mt-1">Stock par article et par entrepot</p>
      </div>
      <StockView stockData={stockData} warehouses={warehouses} />
    </div>
  )
}