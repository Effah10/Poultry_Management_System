'use client';

import { useState, useEffect } from 'react';
import { StockItem, StockSummary, fetchInventory, fetchUsageLogs, fetchShedAssignments, computeStockMetrics } from '@/lib/api/reports';
import StockSummaryCards from '@/components/reports/StockSummaryCards';
import StockProjectionChart from '@/components/reports/StockProjectionChart';
import StockTable from '@/components/reports/StockTable';
import StockWhatIf from '@/components/reports/StockWhatIf';

interface StockReportContentProps {
  initialStockItems: StockItem[];
  initialSummary: StockSummary;
  initialMultiplier: number;
  initialThreshold: number;
}

export default function StockReportContent({ 
  initialStockItems, 
  initialSummary, 
  initialMultiplier, 
  initialThreshold 
}: StockReportContentProps) {
  const [stockItems, setStockItems] = useState<StockItem[]>(initialStockItems);
  const [summary, setSummary] = useState<StockSummary>(initialSummary);
  const [multiplier, setMultiplier] = useState(initialMultiplier);
  const [threshold, setThreshold] = useState(initialThreshold);
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Recalculate metrics when multiplier or threshold changes
  useEffect(() => {
    const recalculateMetrics = async () => {
      setIsLoading(true);
      try {
        const [inventory, usageLogs, shedData] = await Promise.all([
          fetchInventory(),
          fetchUsageLogs(),
          fetchShedAssignments()
        ]);

        const { stockItems: newStockItems, summary: newSummary } = computeStockMetrics(
          inventory.food,
          inventory.vaccines,
          usageLogs,
          shedData.sheds,
          shedData.assignments,
          multiplier,
          threshold
        );

        setStockItems(newStockItems);
        setSummary(newSummary);
      } catch (error) {
        console.error('Error recalculating metrics:', error);
      } finally {
        setIsLoading(false);
      }
    };

    recalculateMetrics();
  }, [multiplier, threshold]);

  const handleItemSelect = (item: StockItem) => {
    setSelectedItem(item);
  };

  const handleMultiplierChange = (newMultiplier: number) => {
    setMultiplier(newMultiplier);
  };

  const handleThresholdChange = (newThreshold: number) => {
    setThreshold(newThreshold);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center mr-3">
              <span className="text-white font-bold text-lg">📊</span>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">Stock Report</h1>
              <p className="text-gray-300 text-sm">Inventory analysis and projections</p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <StockSummaryCards summary={summary} />
      </div>

      {/* What-If Analysis and Projection Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StockWhatIf
          multiplier={multiplier}
          onMultiplierChange={handleMultiplierChange}
          lowStockThreshold={threshold}
          onThresholdChange={handleThresholdChange}
        />
        <StockProjectionChart
          stockItems={stockItems}
          selectedItem={selectedItem}
          onItemSelect={handleItemSelect}
          multiplier={multiplier}
        />
      </div>

      {/* Stock Analysis Table */}
      <div className="bg-white">
        <StockTable
          stockItems={stockItems}
          onItemSelect={handleItemSelect}
        />
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
            <span className="text-gray-700">Recalculating metrics...</span>
          </div>
        </div>
      )}
    </div>
  );
}
