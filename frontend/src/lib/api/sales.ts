import { Sale, CreateSaleData, UpdateSaleData, SalesFilters, SalesListResponse } from '../../types/sales';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export async function listSales(filters: SalesFilters): Promise<SalesListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.productType) params.append('productType', filters.productType);
  if (filters.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
  if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.append('dateTo', filters.dateTo);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = getAbsoluteUrl(`/api/sales?${params.toString()}`);
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch sales records');
  }

  return response.json();
}

export async function createSale(data: CreateSaleData): Promise<Sale> {
  const url = getAbsoluteUrl('/api/sales');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create sale record');
  }

  return response.json();
}

export async function updateSale(id: string, data: UpdateSaleData): Promise<Sale> {
  const url = getAbsoluteUrl(`/api/sales/${id}`);
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update sale record');
  }

  return response.json();
}

export async function deleteSale(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/sales/${id}`);
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete sale record');
  }
}

export async function bulkDeleteSales(ids: string[]): Promise<void> {
  const url = getAbsoluteUrl('/api/sales/bulk-delete');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete sales records');
  }
}

export async function getEggProductionOptions(): Promise<any[]> {
  const url = getAbsoluteUrl('/api/egg-production?pageSize=100');
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch egg production options');
  }

  const data = await response.json();
  return data.data;
}
