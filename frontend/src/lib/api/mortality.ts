import { MortalityRecord, CreateMortalityData, UpdateMortalityData, MortalityFilters, MortalityListResponse } from '../../types/mortality';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export async function listMortality(filters: MortalityFilters): Promise<MortalityListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.shedId) params.append('shedId', filters.shedId);
  if (filters.causeOfDeath) params.append('causeOfDeath', filters.causeOfDeath);
  if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.append('dateTo', filters.dateTo);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = getAbsoluteUrl(`/api/mortality?${params.toString()}`);
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch mortality records');
  }

  return response.json();
}

export async function createMortality(data: CreateMortalityData): Promise<MortalityRecord> {
  const url = getAbsoluteUrl('/api/mortality');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create mortality record');
  }

  return response.json();
}

export async function updateMortality(id: string, data: UpdateMortalityData): Promise<MortalityRecord> {
  const url = getAbsoluteUrl(`/api/mortality/${id}`);
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update mortality record');
  }

  return response.json();
}

export async function deleteMortality(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/mortality/${id}`);
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete mortality record');
  }
}

export async function bulkDeleteMortality(ids: string[]): Promise<void> {
  const url = getAbsoluteUrl('/api/mortality/bulk-delete');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete mortality records');
  }
}
