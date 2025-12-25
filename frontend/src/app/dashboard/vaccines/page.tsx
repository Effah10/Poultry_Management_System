import { VaccineListResponse } from '@/types/vaccine';
import VaccineList from '@/components/vaccines/VaccineList';
import DashboardLayout from '@/components/DashboardLayout';

async function getVaccines(): Promise<VaccineListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/vaccines?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch vaccines');
  }

  return response.json();
}

export default async function VaccinesPage() {
  const initialData = await getVaccines();

  return (
    <DashboardLayout>
      <VaccineList initialData={initialData} />
    </DashboardLayout>
  );
}
