import { Expense } from '../../types/expenses';

const getAbsoluteUrl = (path: string) => {
  if (typeof window !== 'undefined') {
    return path; // Client-side: use relative URL
  }
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}${path}`; // Server-side: use absolute URL
};

export interface ExpensesSummary {
  totalExpenses: number;
  avgExpensePerDay: number;
  largestExpense: {
    amount: number;
    category: string;
    description: string;
    date: string;
  };
  numberOfTransactions: number;
}

export interface ExpensesTrend {
  date: string;
  amount: number;
}

export interface CategoryData {
  category: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface ExpensesReportData {
  summary: ExpensesSummary;
  trends: ExpensesTrend[];
  categories: CategoryData[];
  expenses: Expense[];
}

export async function fetchExpensesData(): Promise<Expense[]> {
  try {
    const response = await fetch(getAbsoluteUrl('/api/expenses?pageSize=100'));
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching expenses data:', error);
    return [];
  }
}

export function computeExpensesMetrics(expenses: Expense[], dateRange: { from: string; to: string }): ExpensesReportData {
  // Filter expenses by date range
  const filteredExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    const fromDate = new Date(dateRange.from);
    const toDate = new Date(dateRange.to);
    return expenseDate >= fromDate && expenseDate <= toDate;
  });

  // Calculate summary metrics
  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const numberOfTransactions = filteredExpenses.length;
  
  // Calculate number of days in range
  const fromDate = new Date(dateRange.from);
  const toDate = new Date(dateRange.to);
  const daysInRange = Math.max(1, Math.ceil((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24)) + 1);
  const avgExpensePerDay = totalExpenses / daysInRange;

  // Find largest expense
  const largestExpense = filteredExpenses.reduce((max, expense) => 
    expense.amount > max.amount ? expense : max, 
    filteredExpenses[0] || { amount: 0, category: '', description: '', date: '' }
  );

  // Calculate trends (daily expenses)
  const trendsMap = new Map<string, number>();
  filteredExpenses.forEach(expense => {
    const date = expense.date;
    trendsMap.set(date, (trendsMap.get(date) || 0) + expense.amount);
  });

  const trends: ExpensesTrend[] = Array.from(trendsMap.entries())
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Calculate category breakdown
  const categoryMap = new Map<string, { amount: number; count: number }>();
  filteredExpenses.forEach(expense => {
    const existing = categoryMap.get(expense.category) || { amount: 0, count: 0 };
    categoryMap.set(expense.category, {
      amount: existing.amount + expense.amount,
      count: existing.count + 1
    });
  });

  const categories: CategoryData[] = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      amount: data.amount,
      percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0,
      count: data.count
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    summary: {
      totalExpenses,
      avgExpensePerDay,
      largestExpense: {
        amount: largestExpense.amount,
        category: largestExpense.category,
        description: largestExpense.supplier || largestExpense.notes || 'No description',
        date: largestExpense.date
      },
      numberOfTransactions
    },
    trends,
    categories,
    expenses: filteredExpenses
  };
}

export function getDateRangeOptions() {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const last7Days = new Date(today);
  last7Days.setDate(last7Days.getDate() - 7);
  
  const last30Days = new Date(today);
  last30Days.setDate(last30Days.getDate() - 30);
  
  const last90Days = new Date(today);
  last90Days.setDate(last90Days.getDate() - 90);

  // Add a broader range to include historical data
  const lastYear = new Date(today);
  lastYear.setFullYear(lastYear.getFullYear() - 1);

  return [
    {
      key: 'last7days',
      label: 'Last 7 Days',
      from: last7Days.toISOString().split('T')[0],
      to: yesterday.toISOString().split('T')[0]
    },
    {
      key: 'last30days',
      label: 'Last 30 Days',
      from: last30Days.toISOString().split('T')[0],
      to: yesterday.toISOString().split('T')[0]
    },
    {
      key: 'last90days',
      label: 'Last 90 Days',
      from: last90Days.toISOString().split('T')[0],
      to: yesterday.toISOString().split('T')[0]
    },
    {
      key: 'lastyear',
      label: 'Last Year',
      from: lastYear.toISOString().split('T')[0],
      to: yesterday.toISOString().split('T')[0]
    },
    {
      key: 'alltime',
      label: 'All Time',
      from: '2020-01-01',
      to: yesterday.toISOString().split('T')[0]
    }
  ];
}
