export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  category: 'Feed' | 'Vaccines' | 'Salaries' | 'Utilities' | 'Maintenance' | 'Other';
  amount: number;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'Cheque' | 'Mobile Money' | 'Other';
  supplierPayee: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateExpenseData {
  date: string;
  category: 'Feed' | 'Vaccines' | 'Salaries' | 'Utilities' | 'Maintenance' | 'Other';
  amount: number;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'Cheque' | 'Mobile Money' | 'Other';
  supplierPayee: string;
  notes?: string;
}

export interface UpdateExpenseData {
  date?: string;
  category?: 'Feed' | 'Vaccines' | 'Salaries' | 'Utilities' | 'Maintenance' | 'Other';
  amount?: number;
  paymentMethod?: 'Cash' | 'Bank Transfer' | 'Cheque' | 'Mobile Money' | 'Other';
  supplierPayee?: string;
  notes?: string;
}

export interface ExpensesFilters {
  q?: string;
  category?: string;
  paymentMethod?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'date' | 'category' | 'amount' | 'supplierPayee' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

export interface ExpensesListResponse {
  data: Expense[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ExpensesSummary {
  totalExpensesThisMonth: number;
  todaysExpenses: number;
  largestExpenseCategory: string;
  netBalance: number;
}

export interface CategoryInsight {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}
