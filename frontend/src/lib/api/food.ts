import { Food, CreateFoodData, UpdateFoodData, FoodFilters, FoodListResponse } from '../../types/food';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export async function listFood(filters: FoodFilters): Promise<FoodListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.type) params.append('type', filters.type);
  if (filters.supplier) params.append('supplier', filters.supplier);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = getAbsoluteUrl(`/api/food?${params.toString()}`);
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch food inventory');
  }

  return response.json();
}

export async function createFood(data: CreateFoodData): Promise<Food> {
  const url = getAbsoluteUrl('/api/food');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create food record');
  }

  return response.json();
}

export async function updateFood(id: string, data: UpdateFoodData): Promise<Food> {
  const url = getAbsoluteUrl(`/api/food/${id}`);
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update food record');
  }

  return response.json();
}

export async function deleteFood(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/food/${id}`);
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete food record');
  }
}

export async function bulkDeleteFood(ids: string[]): Promise<void> {
  const url = getAbsoluteUrl('/api/food/bulk-delete');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete food records');
  }
}
