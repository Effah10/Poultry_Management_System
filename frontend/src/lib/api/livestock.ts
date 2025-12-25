import { Livestock, LivestockFilters, LivestockListResponse, CreateLivestockData, UpdateLivestockData, BulkDeleteRequest } from '../../types/livestock';

const API_BASE = '/api/livestock';

// Helper function to build query string from filters
function buildQueryString(filters: LivestockFilters): string {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.pageSize) params.append('pageSize', filters.pageSize.toString());
  if (filters.breed) params.append('breed', filters.breed);
  if (filters.shed) params.append('shed', filters.shed);
  if (filters.status) params.append('status', filters.status);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  
  return params.toString();
}

// Generic API request handler with timeout
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
      ...options,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout. Please try again.');
    }
    throw error;
  }
}

// API functions
export async function listLivestock(filters: LivestockFilters = {}): Promise<LivestockListResponse> {
  const queryString = buildQueryString(filters);
  const endpoint = queryString ? `?${queryString}` : '';
  return apiRequest<LivestockListResponse>(endpoint);
}

export async function createLivestock(data: CreateLivestockData): Promise<Livestock> {
  return apiRequest<Livestock>('', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateLivestock(id: string, data: UpdateLivestockData): Promise<Livestock> {
  return apiRequest<Livestock>(`/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteLivestock(id: string): Promise<void> {
  return apiRequest<void>(`/${id}`, {
    method: 'DELETE',
  });
}

export async function bulkDeleteLivestock(ids: string[]): Promise<void> {
  return apiRequest<void>('/bulk-delete', {
    method: 'POST',
    body: JSON.stringify({ ids } as BulkDeleteRequest),
  });
}

