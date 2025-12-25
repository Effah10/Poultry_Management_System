export interface Food {
  id: string;
  name: string;
  type: 'Starter' | 'Grower' | 'Layer' | 'Finisher' | 'Broiler' | 'Breeder' | 'Other';
  quantity: number;
  unit: 'kg' | 'bags' | 'tons';
  supplier: string;
  expiryDate?: string; // YYYY-MM-DD (optional)
  batchNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateFoodData {
  name: string;
  type: 'Starter' | 'Grower' | 'Layer' | 'Finisher' | 'Broiler' | 'Breeder' | 'Other';
  quantity: number;
  unit: 'kg' | 'bags' | 'tons';
  supplier: string;
  expiryDate?: string;
  batchNumber?: string;
  notes?: string;
}

export interface UpdateFoodData {
  name?: string;
  type?: 'Starter' | 'Grower' | 'Layer' | 'Finisher' | 'Broiler' | 'Breeder' | 'Other';
  quantity?: number;
  unit?: 'kg' | 'bags' | 'tons';
  supplier?: string;
  expiryDate?: string;
  batchNumber?: string;
  notes?: string;
}

export interface FoodFilters {
  q?: string;
  type?: string;
  supplier?: string;
  sortBy?: 'name' | 'type' | 'quantity' | 'expiryDate' | 'supplier' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface FoodListResponse {
  data: Food[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FoodSummary {
  totalFoodStock: number;
  lowStockCount: number;
  expiredCount: number;
  nearExpiryCount: number;
  recentlyAddedCount: number;
  feedConsumedThisWeek: number;
}

export interface FeedUsage {
  id: string;
  date: string; // YYYY-MM-DD
  shedId: string;
  shedName: string;
  feedId: string;
  feedName: string;
  feedType: string;
  quantityUsed: number;
  unit: 'kg' | 'bags' | 'tons';
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateFeedUsageData {
  date: string;
  shedId: string;
  feedId: string;
  quantityUsed: number;
  notes?: string;
}

export interface UpdateFeedUsageData {
  date?: string;
  shedId?: string;
  feedId?: string;
  quantityUsed?: number;
  notes?: string;
}

export interface FeedUsageFilters {
  q?: string;
  shedId?: string;
  feedId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'date' | 'shedName' | 'feedName' | 'quantityUsed' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface FeedUsageListResponse {
  data: FeedUsage[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
