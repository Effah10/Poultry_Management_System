export interface Livestock {
  id: string;
  tag: string;
  breed: string;
  ageWeeks: number;
  count: number;
  shedId?: string;
  shedName?: string;
  healthStatus: 'Healthy' | 'Sick' | 'Quarantined';
  arrivalDate: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface LivestockFilters {
  q?: string;
  page?: number;
  pageSize?: number;
  breed?: string;
  shed?: string;
  status?: string;
  sortBy?: 'arrivalDate' | 'count' | 'tag';
  sortOrder?: 'asc' | 'desc';
}

export interface LivestockListResponse {
  data: Livestock[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateLivestockData {
  tag: string;
  breed: string;
  ageWeeks: number;
  count: number;
  shedId?: string;
  shedName?: string;
  healthStatus: 'Healthy' | 'Sick' | 'Quarantined';
  arrivalDate: string;
  notes?: string;
}

export interface UpdateLivestockData extends Partial<CreateLivestockData> {
  id: string;
}

export interface BulkDeleteRequest {
  ids: string[];
}

