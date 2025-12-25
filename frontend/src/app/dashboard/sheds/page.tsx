import { ShedListResponse } from '@/types/shed';
import ShedList from '@/components/sheds/ShedList';
import DashboardLayout from '@/components/DashboardLayout';

async function getSheds(): Promise<ShedListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/sheds?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch sheds');
  }

  return response.json();
}

export default async function ShedsPage() {
  const initialData = await getSheds();

  return (
    <DashboardLayout>
      <ShedList initialData={initialData} />
    </DashboardLayout>
  );
}
