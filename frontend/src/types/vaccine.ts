export interface Vaccine {
  id: string;
  name: string;
  type: 'Live' | 'Inactivated' | 'Recombinant' | 'Toxoid' | 'Other';
  quantity: number;
  expiryDate: string; // YYYY-MM-DD
  supplier: string;
  batchNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateVaccineData {
  name: string;
  type: 'Live' | 'Inactivated' | 'Recombinant' | 'Toxoid' | 'Other';
  quantity: number;
  expiryDate: string;
  supplier: string;
  batchNumber?: string;
  notes?: string;
}

export interface UpdateVaccineData {
  name?: string;
  type?: 'Live' | 'Inactivated' | 'Recombinant' | 'Toxoid' | 'Other';
  quantity?: number;
  expiryDate?: string;
  supplier?: string;
  batchNumber?: string;
  notes?: string;
}

export interface VaccineFilters {
  q?: string;
  type?: string;
  supplier?: string;
  sortBy?: 'name' | 'type' | 'quantity' | 'expiryDate' | 'supplier' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface VaccineListResponse {
  data: Vaccine[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface VaccineSummary {
  totalVaccines: number;
  lowStockCount: number;
  expiredCount: number;
  nearExpiryCount: number;
  recentlyAddedCount: number;
}
