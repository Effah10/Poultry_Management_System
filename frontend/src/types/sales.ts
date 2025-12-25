export interface Sale {
  id: string;
  date: string; // YYYY-MM-DD
  productType: 'Eggs' | 'Livestock' | 'Feed' | 'Other';
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  customerName: string;
  paymentStatus: 'Paid' | 'Pending';
  notes?: string;
  eggProductionId?: string; // Link to egg production record if applicable
  createdAt: string;
  updatedAt?: string;
}

export interface CreateSaleData {
  date: string;
  productType: 'Eggs' | 'Livestock' | 'Feed' | 'Other';
  quantity: number;
  unitPrice: number;
  customerName: string;
  paymentStatus: 'Paid' | 'Pending';
  notes?: string;
  eggProductionId?: string;
}

export interface UpdateSaleData {
  date?: string;
  productType?: 'Eggs' | 'Livestock' | 'Feed' | 'Other';
  quantity?: number;
  unitPrice?: number;
  customerName?: string;
  paymentStatus?: 'Paid' | 'Pending';
  notes?: string;
  eggProductionId?: string;
}

export interface SalesFilters {
  q?: string;
  productType?: string;
  paymentStatus?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'date' | 'productType' | 'totalAmount' | 'customerName' | 'paymentStatus' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface SalesListResponse {
  data: Sale[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface SalesSummary {
  totalSalesThisMonth: number;
  todaysSales: number;
  bestSellingProduct: string;
  pendingPayments: number;
}

export interface EggProductionOption {
  id: string;
  date: string;
  shedName: string;
  eggsCollected: number;
  crackedRejected: number;
  netProduction: number;
}
