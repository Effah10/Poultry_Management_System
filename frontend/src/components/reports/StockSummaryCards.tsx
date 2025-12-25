'use client';

import { StockSummary } from '../../lib/api/reports';
import { 
  CubeIcon, 
  BeakerIcon, 
  ExclamationTriangleIcon, 
  ClockIcon 
} from '@heroicons/react/24/outline';

interface StockSummaryCardsProps {
  summary: StockSummary;
}

export default function StockSummaryCards({ summary }: StockSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Total Food Stock */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Food Stock</p>
            <p className="text-2xl font-bold text-gray-900">{summary.totalFoodStock.toLocaleString()} kg</p>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <CubeIcon className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Total Vaccine Units */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Vaccine Units</p>
            <p className="text-2xl font-bold text-gray-900">{summary.totalVaccineUnits.toLocaleString()}</p>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <BeakerIcon className="w-6 h-6 text-green-600" />
          </div>
        </div>
      </div>

      {/* Low Stock Count */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
            <p className="text-2xl font-bold text-gray-900">{summary.lowStockCount}</p>
          </div>
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
          </div>
        </div>
      </div>

      {/* Projected Days to Stockout */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Avg Days to Stockout</p>
            <p className="text-2xl font-bold text-gray-900">{summary.projectedDaysToStockout} days</p>
          </div>
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
            <ClockIcon className="w-6 h-6 text-yellow-600" />
          </div>
        </div>
      </div>
    </div>
  );
}
