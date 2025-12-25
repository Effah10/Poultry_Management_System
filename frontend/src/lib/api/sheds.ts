import { Shed, CreateShedData, ShedFilters, ShedListResponse } from '../../types/shed';

const API_BASE = '/api/sheds';

export async function listSheds(filters: ShedFilters): Promise<ShedListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.location) params.append('location', filters.location);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = typeof window !== 'undefined' 
    ? `${API_BASE}?${params.toString()}` 
    : `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}${API_BASE}?${params.toString()}`;
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch sheds');
  }
  
  return response.json();
}

export async function createShed(data: CreateShedData): Promise<Shed> {
  const url = typeof window !== 'undefined' 
    ? API_BASE 
    : `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}${API_BASE}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create shed');
  }

  return response.json();
}

export async function updateShed(id: string, data: CreateShedData): Promise<Shed> {
  const url = typeof window !== 'undefined' 
    ? `${API_BASE}/${id}` 
    : `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}${API_BASE}/${id}`;
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update shed');
  }

  return response.json();
}

export async function deleteShed(id: string): Promise<void> {
  const url = typeof window !== 'undefined' 
    ? `${API_BASE}/${id}` 
    : `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}${API_BASE}/${id}`;
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete shed');
  }
}

export async function bulkDeleteSheds(ids: string[]): Promise<void> {
  const url = typeof window !== 'undefined' 
    ? `${API_BASE}/bulk-delete` 
    : `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}${API_BASE}/bulk-delete`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete sheds');
  }
}