import { notFound } from 'next/navigation'
import { getWarehouse } from '@/lib/actions/warehouses'
import { WarehouseForm } from '../_components/warehouse-form'

export default async function EditWarehousePage({ params }: { params: { id: string } }) {
  const warehouse = await getWarehouse(params.id)
  if (!warehouse) notFound()
  return <WarehouseForm warehouse={warehouse} />
}