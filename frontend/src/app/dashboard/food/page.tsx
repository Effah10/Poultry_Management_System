import { FoodListResponse } from '@/types/food';
import FoodList from '@/components/food/FoodList';
import DashboardLayout from '@/components/DashboardLayout';

async function getFood(): Promise<FoodListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/food?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch food inventory');
  }

  return response.json();
}

export default async function FoodPage() {
  const initialData = await getFood();

  return (
    <DashboardLayout>
      <FoodList initialData={initialData} />
    </DashboardLayout>
  );
}
