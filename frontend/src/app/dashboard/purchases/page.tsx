import { listPurchases } from '../../../lib/api/purchases';
import DashboardLayout from '../../../components/DashboardLayout';
import PurchasesList from '../../../components/purchases/PurchasesList';

export default async function PurchasesPage() {
  // Load initial data
  const initialData = await listPurchases({
    page: 1,
    pageSize: 10,
    sortBy: 'date',
    sortOrder: 'desc',
  });

  return (
    <DashboardLayout>
      <PurchasesList initialData={initialData} />
    </DashboardLayout>
  );
}
