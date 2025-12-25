'use client';

import { SalesSummary } from '../../lib/api/sales-report';
import { 
  CurrencyDollarIcon, 
  ChartBarIcon, 
  CalendarIcon, 
  TrophyIcon,
  StarIcon
} from '@heroicons/react/24/outline';

interface SalesSummaryCardsProps {
  summary: SalesSummary;
}

export default function SalesSummaryCards({ summary }: SalesSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Sales */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Sales</p>
            <p className="text-2xl font-bold text-gray-900">{summary.totalSales.toLocaleString()}</p>
            <p className="text-xs text-gray-500">transactions</p>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <ChartBarIcon className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Total Revenue */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Revenue</p>
            <p className="text-2xl font-bold text-gray-900">GHS {summary.totalRevenue.toLocaleString()}</p>
            <p className="text-xs text-gray-500">total amount</p>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <CurrencyDollarIcon className="w-6 h-6 text-green-600" />
          </div>
        </div>
      </div>

      {/* Average Sale per Day */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Avg Sale per Day</p>
            <p className="text-2xl font-bold text-gray-900">GHS {summary.avgSalePerDay.toLocaleString()}</p>
            <p className="text-xs text-gray-500">daily average</p>
          </div>
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
            <CalendarIcon className="w-6 h-6 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Top Selling Product */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Top Selling Product</p>
            <p className="text-lg font-bold text-gray-900 truncate">{summary.topSellingProduct}</p>
            <p className="text-xs text-gray-500">by revenue</p>
          </div>
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
            <TrophyIcon className="w-6 h-6 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Best Day Highlight */}
      {summary.bestDay.revenue > 0 && (
        <div className="md:col-span-2 lg:col-span-4">
          <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg border border-teal-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center mr-3">
                  <StarIcon className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-teal-800">Best Sales Day</p>
                  <p className="text-lg font-bold text-teal-900">
                    {(() => {
                      const date = new Date(summary.bestDay.date);
                      const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                      const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                      const weekday = weekdays[date.getDay()];
                      const month = months[date.getMonth()];
                      const day = date.getDate();
                      const year = date.getFullYear();
                      return `${weekday}, ${month} ${day}, ${year}`;
                    })()}
                  </p>
                  <p className="text-sm text-teal-700">
                    Generated GHS {summary.bestDay.revenue.toLocaleString()} in revenue
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-teal-900">GHS {summary.bestDay.revenue.toLocaleString()}</p>
                <p className="text-sm text-teal-600">single day revenue</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
