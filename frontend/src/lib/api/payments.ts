import { Payment, CreatePaymentData, UpdatePaymentData, PaymentsFilters, PaymentsListResponse } from '../../types/payments';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export async function listPayments(filters: PaymentsFilters): Promise<PaymentsListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.source) params.append('source', filters.source);
  if (filters.paymentMethod) params.append('paymentMethod', filters.paymentMethod);
  if (filters.status) params.append('status', filters.status);
  if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.append('dateTo', filters.dateTo);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = getAbsoluteUrl(`/api/payments?${params.toString()}`);
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch payments records');
  }

  return response.json();
}

export async function createPayment(data: CreatePaymentData): Promise<Payment> {
  const url = getAbsoluteUrl('/api/payments');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create payment record');
  }

  return response.json();
}

export async function updatePayment(id: string, data: UpdatePaymentData): Promise<Payment> {
  const url = getAbsoluteUrl(`/api/payments/${id}`);
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update payment record');
  }

  return response.json();
}

export async function deletePayment(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/payments/${id}`);
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete payment record');
  }
}

export async function bulkDeletePayments(ids: string[]): Promise<void> {
  const url = getAbsoluteUrl('/api/payments/bulk-delete');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete payment records');
  }
}
