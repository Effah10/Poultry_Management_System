import { fetchExpensesData, computeExpensesMetrics, getDateRangeOptions } from '@/lib/api/expenses-report';
import DashboardLayout from '@/components/DashboardLayout';
import ExpensesReportContent from './ExpensesReportContent';

export default async function ExpensesReportPage() {
  // Fetch initial data
  const expenses = await fetchExpensesData();
  
  // Get default date range (last 30 days)
  const dateRangeOptions = getDateRangeOptions();
  const defaultRange = dateRangeOptions.find(option => option.key === 'last30days') || dateRangeOptions[0];
  
  // Compute initial metrics
  const initialData = computeExpensesMetrics(expenses, {
    from: defaultRange.from,
    to: defaultRange.to
  });

  return (
    <DashboardLayout>
      <ExpensesReportContent 
        initialData={initialData}
        initialDateRange={{ from: defaultRange.from, to: defaultRange.to }}
        initialRangeKey={defaultRange.key}
      />
    </DashboardLayout>
  );
}
