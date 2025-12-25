import { ExpensesListResponse } from '@/types/expenses';
import ExpensesList from '@/components/expenses/ExpensesList';
import DashboardLayout from '@/components/DashboardLayout';

async function getExpenses(): Promise<ExpensesListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/expenses?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch expenses records');
  }

  return response.json();
}

export default async function ExpensesPage() {
  const initialData = await getExpenses();

  return (
    <DashboardLayout>
      <ExpensesList initialData={initialData} />
    </DashboardLayout>
  );
}
