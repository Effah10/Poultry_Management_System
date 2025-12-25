import { Purchase, CreatePurchaseData, PurchaseFilters, PurchaseListResponse } from '../../types/purchase';

const API_BASE = '/api/purchases';

export async function listPurchases(filters: PurchaseFilters): Promise<PurchaseListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.category) params.append('category', filters.category);
  if (filters.supplier) params.append('supplier', filters.supplier);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  // Handle both server and client environments
  let url: string;
  if (typeof window !== 'undefined') {
    // Client-side: use relative URL
    url = `${API_BASE}?${params.toString()}`;
  } else {
    // Server-side: use absolute URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    url = `${baseUrl}${API_BASE}?${params.toString()}`;
  }
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch purchases');
  }
  
  return response.json();
}

export async function createPurchase(data: CreatePurchaseData): Promise<Purchase> {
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
    throw new Error('Failed to create purchase');
  }

  return response.json();
}

export async function updatePurchase(id: string, data: CreatePurchaseData): Promise<Purchase> {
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
    throw new Error('Failed to update purchase');
  }

  return response.json();
}

export async function deletePurchase(id: string): Promise<void> {
  const url = typeof window !== 'undefined' 
    ? `${API_BASE}/${id}` 
    : `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}${API_BASE}/${id}`;
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete purchase');
  }
}

export async function bulkDeletePurchases(ids: string[]): Promise<void> {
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
    throw new Error('Failed to delete purchases');
  }
}
