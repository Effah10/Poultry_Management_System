'use client';

import { useState, useEffect } from 'react';
import { ExpensesReportData, fetchExpensesData, computeExpensesMetrics, getDateRangeOptions } from '@/lib/api/expenses-report';
import ExpensesSummaryCards from '@/components/reports/ExpensesSummaryCards';
import ExpensesTrendChart from '@/components/reports/ExpensesTrendChart';
import ExpensesCategoryChart from '@/components/reports/ExpensesCategoryChart';
import ExpensesTable from '@/components/reports/ExpensesTable';
import { 
  CalendarIcon,
  ChevronDownIcon,
  LightBulbIcon,
  PlusIcon,
  PencilIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

interface ExpensesReportContentProps {
  initialData: ExpensesReportData;
  initialDateRange: { from: string; to: string };
  initialRangeKey: string;
}

export default function ExpensesReportContent({ 
  initialData, 
  initialDateRange, 
  initialRangeKey 
}: ExpensesReportContentProps) {
  const [reportData, setReportData] = useState<ExpensesReportData>(initialData);
  const [dateRange, setDateRange] = useState(initialDateRange);
  const [customDateRange, setCustomDateRange] = useState<{ from: string; to: string }>({
    from: '',
    to: ''
  });
  const [rangeKey, setRangeKey] = useState(initialRangeKey);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Function to refresh expenses data
  const refreshExpensesData = async () => {
    try {
      setIsLoading(true);
      const expenses = await fetchExpensesData();
      const newReportData = computeExpensesMetrics(expenses, dateRange);
      setReportData(newReportData);
    } catch (error) {
      console.error('Error refreshing expenses data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const dateRangeOptions = getDateRangeOptions();

  // Listen for expenses data changes
  useEffect(() => {
    const handleExpensesDataChanged = () => {
      refreshExpensesData();
    };

    window.addEventListener('expensesDataChanged', handleExpensesDataChanged);
    
    return () => {
      window.removeEventListener('expensesDataChanged', handleExpensesDataChanged);
    };
  }, [dateRange]);

  // Recalculate metrics when date range changes (only for predefined ranges)
  useEffect(() => {
    // Only recalculate if it's not a custom range (custom ranges are handled by Apply button)
    if (rangeKey !== 'custom') {
      const recalculateMetrics = async () => {
        setIsLoading(true);
        try {
          const expenses = await fetchExpensesData();
          const newReportData = computeExpensesMetrics(expenses, dateRange);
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
    const selectedRange = dateRangeOptions.find(option => option.key === newRangeKey);
    if (selectedRange) {
      setDateRange({ from: selectedRange.from, to: selectedRange.to });
      setRangeKey(newRangeKey);
    }
    setIsDropdownOpen(false);
  };

  // Generate spending insights
  const generateSpendingInsights = () => {
    if (reportData.categories.length === 0) return null;

    const topCategory = reportData.categories[0];
    const totalExpenses = reportData.summary.totalExpenses;
    const topCategoryPercentage = topCategory.percentage;

    if (topCategoryPercentage > 50) {
      return `${topCategory.category} accounts for ${topCategoryPercentage.toFixed(0)}% of your expenses this period.`;
    } else if (topCategoryPercentage > 30) {
      return `Your largest expense category is ${topCategory.category} at ${topCategoryPercentage.toFixed(0)}% of total expenses.`;
    } else {
      return `Your expenses are well-distributed across ${reportData.categories.length} categories.`;
    }
  };

  const spendingInsight = generateSpendingInsights();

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
              <h1 className="text-2xl font-bold text-white">Expenses Report</h1>
              <p className="text-gray-300">Expense analysis and spending insights</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Navigation Buttons */}
            <div className="flex items-center space-x-2">
              <a
                href="/dashboard/expenses"
                className="inline-flex items-center px-3 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 transition-colors"
              >
                <PlusIcon className="w-4 h-4 mr-2" />
                Add Expense
              </a>
              <a
                href="/dashboard/expenses"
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
                {dateRangeOptions.find(option => option.key === rangeKey)?.label || 'Select Range'}
                <ChevronDownIcon className="w-4 h-4 ml-2" />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                  <div className="py-1">
                    {/* Predefined Date Ranges */}
                    <div className="px-3 py-2">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Quick Ranges</p>
                      {dateRangeOptions.map((option) => (
                        <button
                          key={option.key}
                          onClick={() => handleDateRangeChange(option.key)}
                          className={`flex items-center w-full px-3 py-2 text-sm rounded-md mb-1 ${
                            rangeKey === option.key 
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
                                  const expenses = await fetchExpensesData();
                                  const newReportData = computeExpensesMetrics(expenses, customDateRange);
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
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          <span className="ml-2 text-gray-600">Loading expenses data...</span>
        </div>
      )}

      {/* Summary Cards */}
      <ExpensesSummaryCards summary={reportData.summary} />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="lg:col-span-1">
          <ExpensesTrendChart 
            trends={reportData.trends} 
            dateRange={dateRangeOptions.find(option => option.key === rangeKey)?.label || 'Selected Range'}
          />
        </div>

        {/* Category Chart */}
        <div className="lg:col-span-1">
          <ExpensesCategoryChart categories={reportData.categories} />
        </div>
      </div>

      {/* Spending Insights */}
      {spendingInsight && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <LightBulbIcon className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-blue-800 mb-1">Spending Insights</h4>
              <p className="text-sm text-blue-700">{spendingInsight}</p>
            </div>
          </div>
        </div>
      )}

      {/* Expenses Table */}
      <ExpensesTable expenses={reportData.expenses} />
    </div>
  );
}
