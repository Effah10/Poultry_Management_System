import { FeedUsage, CreateFeedUsageData, UpdateFeedUsageData, FeedUsageFilters, FeedUsageListResponse } from '../../types/food';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export async function listFeedUsage(filters: FeedUsageFilters): Promise<FeedUsageListResponse> {
  const params = new URLSearchParams();
  
  if (filters.q) params.append('q', filters.q);
  if (filters.shedId) params.append('shedId', filters.shedId);
  if (filters.feedId) params.append('feedId', filters.feedId);
  if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.append('dateTo', filters.dateTo);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  params.append('page', filters.page.toString());
  params.append('pageSize', filters.pageSize.toString());

  const url = getAbsoluteUrl(`/api/feed-usage?${params.toString()}`);
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch feed usage records');
  }

  return response.json();
}

export async function createFeedUsage(data: CreateFeedUsageData): Promise<FeedUsage> {
  const url = getAbsoluteUrl('/api/feed-usage');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create feed usage record');
  }

  return response.json();
}

export async function updateFeedUsage(id: string, data: UpdateFeedUsageData): Promise<FeedUsage> {
  const url = getAbsoluteUrl(`/api/feed-usage/${id}`);
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update feed usage record');
  }

  return response.json();
}

export async function deleteFeedUsage(id: string): Promise<void> {
  const url = getAbsoluteUrl(`/api/feed-usage/${id}`);
  
  const response = await fetch(url, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete feed usage record');
  }
}

export async function bulkDeleteFeedUsage(ids: string[]): Promise<void> {
  const url = getAbsoluteUrl('/api/feed-usage/bulk-delete');
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete feed usage records');
  }
}
