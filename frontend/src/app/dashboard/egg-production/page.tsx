import { EggProductionListResponse } from '@/types/egg-production';
import { Shed } from '@/types/shed';
import EggProductionList from '@/components/egg-production/EggProductionList';
import DashboardLayout from '@/components/DashboardLayout';

async function getEggProduction(): Promise<EggProductionListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/egg-production?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch egg production records');
  }

  return response.json();
}

async function getSheds(): Promise<Shed[]> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/sheds?pageSize=100`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch sheds');
  }

  const data = await response.json();
  return data.data; // Extract the data array from the paginated response
}

export default async function EggProductionPage() {
  const [initialData, sheds] = await Promise.all([
    getEggProduction(),
    getSheds()
  ]);

  return (
    <DashboardLayout>
      <EggProductionList initialData={initialData} sheds={sheds} />
    </DashboardLayout>
  );
}
