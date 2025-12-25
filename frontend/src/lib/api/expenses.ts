import { Expense, CreateExpenseData, UpdateExpenseData, ExpensesFilters, ExpensesListResponse } from '../../types/expenses';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export async function listExpenses(filters: ExpensesFilters): Promise<ExpensesListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.category) params.append('category', filters.category);
  if (filters.paymentMethod) params.append('paymentMethod', filters.paymentMethod);
  if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.append('dateTo', filters.dateTo);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = getAbsoluteUrl(`/api/expenses?${params.toString()}`);
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch expenses records');
  }

  return response.json();
}

export async function createExpense(data: CreateExpenseData): Promise<Expense> {
  const url = getAbsoluteUrl('/api/expenses');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create expense record');
  }

  return response.json();
}

export async function updateExpense(id: string, data: UpdateExpenseData): Promise<Expense> {
  const url = getAbsoluteUrl(`/api/expenses/${id}`);
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update expense record');
  }

  return response.json();
}

export async function deleteExpense(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/expenses/${id}`);
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete expense record');
  }
}

export async function bulkDeleteExpenses(ids: string[]): Promise<void> {
  const url = getAbsoluteUrl('/api/expenses/bulk-delete');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete expense records');
  }
}
