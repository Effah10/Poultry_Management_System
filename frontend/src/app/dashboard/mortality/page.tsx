import { MortalityListResponse } from '@/types/mortality';
import { Shed } from '@/types/shed';
import MortalityList from '@/components/mortality/MortalityList';
import DashboardLayout from '@/components/DashboardLayout';

async function getMortality(): Promise<MortalityListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/mortality?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch mortality records');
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

export default async function MortalityPage() {
  const [initialData, sheds] = await Promise.all([
    getMortality(),
    getSheds()
  ]);

  return (
    <DashboardLayout>
      <MortalityList initialData={initialData} sheds={sheds} />
    </DashboardLayout>
  );
}
