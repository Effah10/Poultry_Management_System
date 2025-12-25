export interface Purchase {
  id: string;
  itemName: string;
  category: 'Feed' | 'Vaccine' | 'Equipment' | 'Other';
  supplier: string;
  quantity: number;
  unitPrice: number;
  totalCost: number;
  date: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreatePurchaseData {
  itemName: string;
  category: 'Feed' | 'Vaccine' | 'Equipment' | 'Other';
  supplier: string;
  quantity: number;
  unitPrice: number;
  date: string;
  notes?: string;
}

export interface PurchaseFilters {
  page: number;
  pageSize: number;
  q?: string;
  category?: string;
  supplier?: string;
  sortBy?: 'date' | 'totalCost' | 'itemName';
  sortOrder?: 'asc' | 'desc';
}

export interface PurchaseListResponse {
  data: Purchase[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
