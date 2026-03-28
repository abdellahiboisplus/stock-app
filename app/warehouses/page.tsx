import { getWarehouses } from '@/lib/actions/warehouses'
import { PageHeader } from '@/app/_components/ui'
import { WarehousesTable } from './_components/warehouses-table'
import Link from 'next/link'

export default async function WarehousesPage() {
  const warehouses = await getWarehouses()
  return (
    <div>
      <PageHeader
        title="Entrepôts"
        action={
          <Link href="/warehouses/new" className="px-4 py-2 bg-neutral-900 text-white rounded-md text-sm font-medium hover:bg-neutral-800 transition-colors">
            + Nouvel entrepôt
          </Link>
        }
      />
      <WarehousesTable warehouses={warehouses} />
    </div>
  )
}