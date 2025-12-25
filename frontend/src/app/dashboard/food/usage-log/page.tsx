import { FeedUsageListResponse } from '@/types/food';
import { Shed } from '@/types/shed';
import FeedUsageList from '@/components/food/FeedUsageList';
import DashboardLayout from '@/components/DashboardLayout';

async function getFeedUsage(): Promise<FeedUsageListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/feed-usage?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch feed usage records');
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

async function getFood(): Promise<any[]> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/food?pageSize=100`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch food inventory');
  }

  const data = await response.json();
  return data.data; // Extract the data array from the paginated response
}

export default async function FoodUsageLogPage() {
  const [usageData, sheds, food] = await Promise.all([
    getFeedUsage(),
    getSheds(),
    getFood()
  ]);

  return (
    <DashboardLayout>
      <FeedUsageList 
        initialData={usageData} 
        food={food} 
        sheds={sheds} 
      />
    </DashboardLayout>
  );
}
