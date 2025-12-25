import { fetchMortalityData, fetchShedsData, fetchLivestockAssignments, computeMortalityMetrics } from '@/lib/api/mortality-report';
import { MortalityReportFilters } from '@/lib/api/mortality-report';
import MortalityReportContent from './MortalityReportContent';

export default async function MortalityReportPage() {
  // Fetch initial data
  const mortalityData = await fetchMortalityData();
  const sheds = await fetchShedsData();
  const assignments = await fetchLivestockAssignments();

  // Default date range (last 30 days)
  const defaultDateRange = {
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  };

  const initialFilters: MortalityReportFilters = {
    dateRange: defaultDateRange
  };

  // Compute initial metrics
  const initialData = computeMortalityMetrics(mortalityData, sheds, assignments, initialFilters);

  return (
    <MortalityReportContent
      initialData={initialData}
      initialFilters={initialFilters}
      sheds={sheds}
    />
  );
}
