import { EggProduction, CreateEggProductionData, UpdateEggProductionData, EggProductionFilters, EggProductionListResponse } from '../../types/egg-production';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export async function listEggProduction(filters: EggProductionFilters): Promise<EggProductionListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.shedId) params.append('shedId', filters.shedId);
  if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.append('dateTo', filters.dateTo);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = getAbsoluteUrl(`/api/egg-production?${params.toString()}`);
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch egg production records');
  }

  return response.json();
}

export async function createEggProduction(data: CreateEggProductionData): Promise<EggProduction> {
  const url = getAbsoluteUrl('/api/egg-production');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create egg production record');
  }

  return response.json();
}

export async function updateEggProduction(id: string, data: UpdateEggProductionData): Promise<EggProduction> {
  const url = getAbsoluteUrl(`/api/egg-production/${id}`);
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update egg production record');
  }

  return response.json();
}

export async function deleteEggProduction(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/egg-production/${id}`);
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete egg production record');
  }
}

export async function bulkDeleteEggProduction(ids: string[]): Promise<void> {
  const url = getAbsoluteUrl('/api/egg-production/bulk-delete');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete egg production records');
  }
}
