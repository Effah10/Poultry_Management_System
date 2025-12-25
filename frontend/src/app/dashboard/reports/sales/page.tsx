import { fetchSalesData, computeSalesMetrics, getDateRangeOptions } from '@/lib/api/sales-report';
import SalesReportContent from './SalesReportContent';
import DashboardLayout from '@/components/DashboardLayout';

export default async function SalesReportPage() {
  // Fetch sales data
  const sales = await fetchSalesData();
  
  // Get default date range (last 30 days)
  const dateRangeOptions = getDateRangeOptions();
  const defaultRange = dateRangeOptions['30days'];
  
  // Compute metrics with default values
  const reportData = computeSalesMetrics(sales, {
    from: defaultRange.from,
    to: defaultRange.to
  });

  return (
    <DashboardLayout>
      <SalesReportContent 
        initialData={reportData}
        initialDateRange={defaultRange}
        initialRangeKey="30days"
      />
    </DashboardLayout>
  );
}
