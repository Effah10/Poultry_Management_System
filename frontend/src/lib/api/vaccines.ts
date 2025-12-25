import { Vaccine, CreateVaccineData, UpdateVaccineData, VaccineFilters, VaccineListResponse } from '../../types/vaccine';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export async function listVaccines(filters: VaccineFilters): Promise<VaccineListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.type) params.append('type', filters.type);
  if (filters.supplier) params.append('supplier', filters.supplier);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = getAbsoluteUrl(`/api/vaccines?${params.toString()}`);
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch vaccines');
  }

  return response.json();
}

export async function createVaccine(data: CreateVaccineData): Promise<Vaccine> {
  const url = getAbsoluteUrl('/api/vaccines');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create vaccine');
  }

  return response.json();
}

export async function updateVaccine(id: string, data: UpdateVaccineData): Promise<Vaccine> {
  const url = getAbsoluteUrl(`/api/vaccines/${id}`);
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update vaccine');
  }

  return response.json();
}

export async function deleteVaccine(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/vaccines/${id}`);
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete vaccine');
  }
}

export async function bulkDeleteVaccines(ids: string[]): Promise<void> {
  const url = getAbsoluteUrl('/api/vaccines/bulk-delete');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete vaccines');
  }
}
