import { fetchInventory, fetchUsageLogs, fetchShedAssignments, computeStockMetrics } from '@/lib/api/reports';
import StockReportContent from './StockReportContent';
import DashboardLayout from '@/components/DashboardLayout';

export default async function StockReportPage() {
  // Fetch all required data
  const [inventory, usageLogs, shedData] = await Promise.all([
    fetchInventory(),
    fetchUsageLogs(),
    fetchShedAssignments()
  ]);

  // Compute stock metrics with default values
  const { stockItems, summary } = computeStockMetrics(
    inventory.food,
    inventory.vaccines,
    usageLogs,
    shedData.sheds,
    shedData.assignments,
    1, // Default multiplier
    7  // Default low stock threshold
  );

  return (
    <DashboardLayout>
      <StockReportContent 
        initialStockItems={stockItems}
        initialSummary={summary}
        initialMultiplier={1}
        initialThreshold={7}
      />
    </DashboardLayout>
  );
}
