'use client';

import { useState, useEffect } from 'react';
import { CalendarIcon, ChevronDownIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { MortalityReportData, MortalityReportFilters, fetchMortalityData, fetchShedsData, fetchLivestockAssignments, computeMortalityMetrics } from '@/lib/api/mortality-report';
import { Shed } from '@/types/shed';
import MortalitySummaryCards from '@/components/reports/MortalitySummaryCards';
import MortalityTrendChart from '@/components/reports/MortalityTrendChart';
import MortalityShedComparison from '@/components/reports/MortalityShedComparison';
import MortalityCausesChart from '@/components/reports/MortalityCausesChart';
import MortalityTable from '@/components/reports/MortalityTable';
import DashboardLayout from '@/components/DashboardLayout';

interface MortalityReportContentProps {
  initialData: MortalityReportData;
  initialFilters: MortalityReportFilters;
  sheds: Shed[];
}

export default function MortalityReportContent({
  initialData,
  initialFilters,
  sheds
}: MortalityReportContentProps) {
  const [reportData, setReportData] = useState<MortalityReportData>(initialData);
  const [filters, setFilters] = useState<MortalityReportFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dateRangeOptions = {
    last7days: {
      label: 'Last 7 Days',
      from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      to: new Date().toISOString().split('T')[0]
    },
    last30days: {
      label: 'Last 30 Days',
      from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      to: new Date().toISOString().split('T')[0]
    },
    last90days: {
      label: 'Last 90 Days',
      from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      to: new Date().toISOString().split('T')[0]
    },
    lastyear: {
      label: 'Last Year',
      from: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      to: new Date().toISOString().split('T')[0]
    }
  };

  const getCurrentRangeKey = () => {
    const current = filters.dateRange;
    for (const [key, option] of Object.entries(dateRangeOptions)) {
      if (option.from === current.from && option.to === current.to) {
        return key;
      }
    }
    return 'custom';
  };

  const [rangeKey, setRangeKey] = useState(getCurrentRangeKey());
  const [customDateRange, setCustomDateRange] = useState<{ from: string; to: string }>({
    from: filters.dateRange.from,
    to: filters.dateRange.to
  });

  // Function to refresh mortality data
  const refreshMortalityData = async () => {
    try {
      setIsLoading(true);
      const mortalityData = await fetchMortalityData();
      const sheds = await fetchShedsData();
      const assignments = await fetchLivestockAssignments();
      const newReportData = computeMortalityMetrics(mortalityData, sheds, assignments, filters);
      setReportData(newReportData);
    } catch (error) {
      console.error('Error refreshing mortality data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Listen for mortality data changes
  useEffect(() => {
    const handleMortalityDataChanged = () => {
      refreshMortalityData();
    };

    const handleShedDataChanged = () => {
      refreshMortalityData();
    };

    window.addEventListener('mortalityDataChanged', handleMortalityDataChanged);
    window.addEventListener('shedDataChanged', handleShedDataChanged);
    
    return () => {
      window.removeEventListener('mortalityDataChanged', handleMortalityDataChanged);
      window.removeEventListener('shedDataChanged', handleShedDataChanged);
    };
  }, [filters]);

  // Recalculate metrics when filters change (only for predefined ranges)
  useEffect(() => {
    // Only recalculate if it's not a custom range (custom ranges are handled by Apply button)
    if (rangeKey !== 'custom') {
      const recalculateMetrics = async () => {
        setIsLoading(true);
        try {
          const mortalityData = await fetchMortalityData();
          const sheds = await fetchShedsData();
          const assignments = await fetchLivestockAssignments();
          const newReportData = computeMortalityMetrics(mortalityData, sheds, assignments, filters);
          setReportData(newReportData);
        } catch (error) {
          console.error('Error recalculating metrics:', error);
        } finally {
          setIsLoading(false);
        }
      };

      recalculateMetrics();
    }
  }, [filters, rangeKey]);

  const handleDateRangeChange = (newRangeKey: string) => {
    const selectedRange = dateRangeOptions[newRangeKey as keyof typeof dateRangeOptions];
    if (selectedRange) {
      setFilters(prev => ({ ...prev, dateRange: selectedRange }));
      setRangeKey(newRangeKey);
      setIsDropdownOpen(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-slate-800 border-t border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="p-2 bg-teal-600 rounded-full mr-4">
                <ExclamationTriangleIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Mortality Report</h1>
                <p className="text-gray-300">Livestock death analysis and trends</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <a
                href="/dashboard/sheds/death-list"
                className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors"
              >
                View Death List
              </a>
              <a
                href="/dashboard/mortality"
                className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors"
              >
                Manage Records
              </a>
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-md hover:bg-teal-700 transition-colors"
                >
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  {dateRangeOptions[rangeKey as keyof typeof dateRangeOptions]?.label || 'Custom Range'}
                  <ChevronDownIcon className="w-4 h-4 ml-2" />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                    <div className="py-1">
                      {/* Predefined Date Ranges */}
                      <div className="px-3 py-2">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Quick Ranges</p>
                        {Object.entries(dateRangeOptions).map(([key, option]) => (
                          <button
                            key={key}
                            onClick={() => handleDateRangeChange(key)}
                            className={`flex items-center w-full px-3 py-2 text-sm rounded-md mb-1 ${
                              rangeKey === key 
                                ? 'bg-teal-50 text-teal-700 font-medium' 
                                : 'text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                      
                      {/* Custom Date Range */}
                      <div className="border-t border-gray-200">
                        <div className="px-3 py-3 bg-gray-50">
                          <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                            <CalendarIcon className="w-4 h-4 mr-2" />
                            Custom Date Range
                          </p>
                          <div className="space-y-3">
                            {/* Selected Date Preview */}
                            {customDateRange.from && customDateRange.to && (
                              <div className="bg-teal-50 border border-teal-200 rounded-md p-2">
                                <p className="text-xs font-medium text-teal-700">
                                  Selected Range: {customDateRange.from} to {customDateRange.to}
                                </p>
                              </div>
                            )}
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">From Date</label>
                              <input
                                type="date"
                                value={customDateRange.from}
                                onChange={(e) => setCustomDateRange(prev => ({ ...prev, from: e.target.value }))}
                                className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
                                style={{ color: '#000000' }}
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">To Date</label>
                              <input
                                type="date"
                                value={customDateRange.to}
                                onChange={(e) => setCustomDateRange(prev => ({ ...prev, to: e.target.value }))}
                                className="w-full px-3 py-2 text-sm text-black border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white"
                                style={{ color: '#000000' }}
                              />
                            </div>
                            <div className="flex justify-end">
                              <button
                                onClick={async () => {
                                  setIsDropdownOpen(false);
                                  
                                  // Update the main date range with custom values
                                  setFilters(prev => ({ ...prev, dateRange: customDateRange }));
                                  setRangeKey('custom');
                                  
                                  // Recalculate metrics for custom range
                                  setIsLoading(true);
                                  try {
                                    const mortalityData = await fetchMortalityData();
                                    const sheds = await fetchShedsData();
                                    const assignments = await fetchLivestockAssignments();
                                    const newReportData = computeMortalityMetrics(mortalityData, sheds, assignments, { ...filters, dateRange: customDateRange });
                                    setReportData(newReportData);
                                  } catch (error) {
                                    console.error('Error recalculating metrics:', error);
                                  } finally {
                                    setIsLoading(false);
                                  }
                                }}
                                className="px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 transition-colors"
                              >
                                Apply Range
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
            <span className="ml-2 text-gray-600">Loading mortality data...</span>
          </div>
        )}

        {/* Content */}
        {!isLoading && (
          <>
            {/* Summary Cards */}
            <MortalitySummaryCards
              totalDeaths={reportData.totalDeaths}
              totalAliveLivestock={reportData.totalAliveLivestock}
              totalAssignedLivestock={reportData.totalAssignedLivestock}
              mortalityRate={reportData.mortalityRate}
              shedWithHighestDeaths={reportData.shedWithHighestDeaths}
              mostCommonCause={reportData.mostCommonCause}
              hotspotAlert={reportData.hotspotAlert}
            />

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MortalityTrendChart dailyTrends={reportData.dailyTrends} />
              <MortalityShedComparison shedComparison={reportData.shedComparison} />
            </div>

            {/* Causes Chart */}
            <MortalityCausesChart causesBreakdown={reportData.causesBreakdown} />

            {/* Mortality Table */}
            <MortalityTable mortalityRecords={reportData.mortalityRecords} sheds={sheds} />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
