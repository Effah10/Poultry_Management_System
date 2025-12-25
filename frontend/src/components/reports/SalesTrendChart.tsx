'use client';

import { SalesTrend } from '../../lib/api/sales-report';
import { 
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

interface SalesTrendChartProps {
  trends: SalesTrend[];
  dateRange: string;
}

// Utility function for consistent date formatting
const formatDateConsistent = (dateString: string) => {
  const date = new Date(dateString);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const day = date.getDate();
  return `${month} ${day}`;
};

export default function SalesTrendChart({ trends, dateRange }: SalesTrendChartProps) {
  if (trends.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Sales Trend</h3>
          <span className="text-sm text-gray-500">{dateRange}</span>
        </div>
        <div className="text-center py-8 text-gray-500">
          <ChartBarIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No sales data available for the selected period</p>
        </div>
      </div>
    );
  }

  // Calculate trend direction
  const totalRevenue = trends.reduce((sum, trend) => sum + trend.revenue, 0);
  const avgRevenue = totalRevenue / trends.length;
  const firstHalf = trends.slice(0, Math.floor(trends.length / 2));
  const secondHalf = trends.slice(Math.floor(trends.length / 2));
  const firstHalfAvg = firstHalf.reduce((sum, trend) => sum + trend.revenue, 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((sum, trend) => sum + trend.revenue, 0) / secondHalf.length;
  
  const isTrendingUp = secondHalfAvg > firstHalfAvg;
  const trendPercentage = firstHalfAvg > 0 ? Math.abs(((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100) : 0;

  // Find max revenue for scaling
  const maxRevenue = Math.max(...trends.map(trend => trend.revenue));
  const minRevenue = Math.min(...trends.map(trend => trend.revenue));

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Sales Trend</h3>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-500">{dateRange}</span>
          <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            isTrendingUp 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {isTrendingUp ? (
              <ArrowTrendingUpIcon className="w-3 h-3 mr-1" />
            ) : (
              <ArrowTrendingDownIcon className="w-3 h-3 mr-1" />
            )}
            {trendPercentage.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Simple bar chart */}
      <div className="space-y-4">
        <div className="h-64 flex items-end space-x-1 bg-gray-50 p-4 rounded-lg">
          {trends.slice(-14).map((trend, index) => {
            const height = maxRevenue > 0 ? (trend.revenue / maxRevenue) * 200 : 0;
            const isHighRevenue = trend.revenue > avgRevenue;
            
            return (
              <div key={trend.date} className="flex-1 flex flex-col items-center">
                <div
                  className={`w-full rounded-t transition-all duration-300 ${
                    isHighRevenue ? 'bg-teal-400' : 'bg-gray-300'
                  }`}
                  style={{ height: `${height}px` }}
                  title={`${trend.date}: GHS ${trend.revenue.toLocaleString()}`}
                />
                {index % 3 === 0 && (
                  <span className="text-xs text-gray-500 mt-1 transform -rotate-45">
                    {formatDateConsistent(trend.date)}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Trend summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="font-medium text-gray-700">Total Revenue</p>
            <p className="text-lg font-bold text-gray-900">
              GHS {totalRevenue.toLocaleString()}
            </p>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="font-medium text-gray-700">Average Daily</p>
            <p className="text-lg font-bold text-gray-900">
              GHS {avgRevenue.toLocaleString()}
            </p>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="font-medium text-gray-700">Peak Day</p>
            <p className="text-lg font-bold text-gray-900">
              GHS {maxRevenue.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Trend indicator */}
        <div className="flex items-center justify-center space-x-2 text-sm">
          <span className="text-gray-600">Trend:</span>
          <div className={`flex items-center px-2 py-1 rounded-full ${
            isTrendingUp 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {isTrendingUp ? (
              <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
            ) : (
              <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
            )}
            {isTrendingUp ? 'Growing' : 'Declining'}
          </div>
        </div>
      </div>
    </div>
  );
}
