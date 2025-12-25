'use client';

import { useState, useEffect } from 'react';
import { SalesReportData, fetchSalesData, computeSalesMetrics, getDateRangeOptions } from '@/lib/api/sales-report';
import SalesSummaryCards from '@/components/reports/SalesSummaryCards';
import SalesTrendChart from '@/components/reports/SalesTrendChart';
import SalesBreakdown from '@/components/reports/SalesBreakdown';
import TopProductsChart from '@/components/reports/TopProductsChart';
import { 
  CalendarIcon,
  ChevronDownIcon,
  CurrencyDollarIcon,
  PlusIcon,
  PencilIcon
} from '@heroicons/react/24/outline';

interface SalesReportContentProps {
  initialData: SalesReportData;
  initialDateRange: { from: string; to: string };
  initialRangeKey: string;
}

export default function SalesReportContent({ 
  initialData, 
  initialDateRange, 
  initialRangeKey 
}: SalesReportContentProps) {
  const [reportData, setReportData] = useState<SalesReportData>(initialData);
  const [dateRange, setDateRange] = useState(initialDateRange);
  const [customDateRange, setCustomDateRange] = useState<{ from: string; to: string }>({
    from: '',
    to: ''
  });
  const [rangeKey, setRangeKey] = useState(initialRangeKey);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Function to refresh sales data
  const refreshSalesData = async () => {
    try {
      setIsLoading(true);
      const sales = await fetchSalesData();
      const newReportData = computeSalesMetrics(sales, dateRange);
      setReportData(newReportData);
    } catch (error) {
      console.error('Error refreshing sales data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const dateRangeOptions = getDateRangeOptions();

  // Listen for sales data changes
  useEffect(() => {
    const handleSalesDataChanged = () => {
      refreshSalesData();
    };

    window.addEventListener('salesDataChanged', handleSalesDataChanged);
    
    return () => {
      window.removeEventListener('salesDataChanged', handleSalesDataChanged);
    };
  }, [dateRange]);

  // Recalculate metrics when date range changes (only for predefined ranges)
  useEffect(() => {
    // Only recalculate if it's not a custom range (custom ranges are handled by Apply button)
    if (rangeKey !== 'custom') {
      const recalculateMetrics = async () => {
        setIsLoading(true);
        try {
          const sales = await fetchSalesData();
          const newReportData = computeSalesMetrics(sales, dateRange);
          setReportData(newReportData);
        } catch (error) {
          console.error('Error recalculating metrics:', error);
        } finally {
          setIsLoading(false);
        }
      };

      recalculateMetrics();
    }
  }, [dateRange, rangeKey]);

  const handleDateRangeChange = (newRangeKey: string) => {
    const newRange = dateRangeOptions[newRangeKey as keyof typeof dateRangeOptions];
    setDateRange(newRange);
    setRangeKey(newRangeKey);
    setIsDropdownOpen(false);
  };


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-800 border-t border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Icon */}
            <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center">
              <CurrencyDollarIcon className="w-6 h-6 text-white" />
            </div>
            
            {/* Title and Description */}
            <div>
              <h1 className="text-2xl font-bold text-white">Sales Report</h1>
              <p className="text-gray-300">Sales performance and insights</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Navigation Buttons */}
            <div className="flex items-center space-x-2">
              <a
                href="/dashboard/sales"
                className="inline-flex items-center px-3 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 transition-colors"
              >
                <PlusIcon className="w-4 h-4 mr-2" />
                Add Sale
              </a>
              <a
                href="/dashboard/sales"
                className="inline-flex items-center px-3 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 transition-colors"
              >
                <PencilIcon className="w-4 h-4 mr-2" />
                Manage
              </a>
            </div>
            
            {/* Date Range Selector */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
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
                              setDateRange(customDateRange);
                              setRangeKey('custom');
                              
                              // Recalculate metrics for custom range
                              setIsLoading(true);
                              try {
                                const sales = await fetchSalesData();
                                const newReportData = computeSalesMetrics(sales, customDateRange);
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

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <SalesSummaryCards summary={reportData.summary} />
      </div>

      {/* Charts and Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Chart */}
        <div className="lg:col-span-2">
          <SalesTrendChart 
            trends={reportData.trends} 
            dateRange={dateRangeOptions[rangeKey as keyof typeof dateRangeOptions]?.label || 'Custom Range'}
          />
        </div>

        {/* Top Products Chart */}
        <div>
          <TopProductsChart productBreakdown={reportData.productBreakdown} />
        </div>
      </div>

      {/* Sales Breakdown Table */}
      <div className="bg-white">
        <SalesBreakdown sales={reportData.sales} />
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
            <span className="text-gray-700">Updating sales data...</span>
          </div>
        </div>
      )}
    </div>
  );
}
