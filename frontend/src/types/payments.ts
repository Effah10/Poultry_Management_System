export interface Payment {
  id: string;
  paymentId: string; // Payment ID / Reference
  date: string; // YYYY-MM-DD
  source: 'Sales' | 'Services' | 'Other';
  customerPayerName: string;
  amount: number;
  paymentMethod: 'Cash' | 'Mobile Money' | 'Bank Transfer' | 'Cheque' | 'Other';
  status: 'Paid' | 'Pending' | 'Failed';
  notes?: string;
  saleId?: string; // Link to sales record if applicable
  createdAt: string;
  updatedAt?: string;
}

export interface CreatePaymentData {
  paymentId: string;
  date: string;
  source: 'Sales' | 'Services' | 'Other';
  customerPayerName: string;
  amount: number;
  paymentMethod: 'Cash' | 'Mobile Money' | 'Bank Transfer' | 'Cheque' | 'Other';
  status: 'Paid' | 'Pending' | 'Failed';
  notes?: string;
  saleId?: string;
}

export interface UpdatePaymentData {
  paymentId?: string;
  date?: string;
  source?: 'Sales' | 'Services' | 'Other';
  customerPayerName?: string;
  amount?: number;
  paymentMethod?: 'Cash' | 'Mobile Money' | 'Bank Transfer' | 'Cheque' | 'Other';
  status?: 'Paid' | 'Pending' | 'Failed';
  notes?: string;
  saleId?: string;
}

export interface PaymentsFilters {
  q?: string;
  source?: string;
  paymentMethod?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'date' | 'source' | 'amount' | 'customerPayerName' | 'status' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface PaymentsListResponse {
  data: Payment[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaymentsSummary {
  totalPaymentsReceived: number;
  totalPendingPayments: number;
  totalExpenses: number;
  netBalance: number;
}

export interface PaymentInsight {
  period: string;
  amount: number;
  count: number;
}
