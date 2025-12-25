import { SalesListResponse } from '@/types/sales';
import SalesList from '@/components/sales/SalesList';
import DashboardLayout from '@/components/DashboardLayout';

async function getSales(): Promise<SalesListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/sales?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch sales records');
  }

  return response.json();
}

export default async function SalesPage() {
  const initialData = await getSales();

  return (
    <DashboardLayout>
      <SalesList initialData={initialData} />
    </DashboardLayout>
  );
}
