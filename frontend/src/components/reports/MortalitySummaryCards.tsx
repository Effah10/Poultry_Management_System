'use client';

import { ExclamationTriangleIcon, ChartBarIcon, BuildingOfficeIcon, BeakerIcon } from '@heroicons/react/24/outline';

interface MortalitySummaryCardsProps {
  totalDeaths: number;
  totalAliveLivestock: number;
  totalAssignedLivestock: number;
  mortalityRate: number;
  shedWithHighestDeaths: string;
  mostCommonCause: string;
  hotspotAlert?: {
    shedName: string;
    deaths: number;
    message: string;
  };
}

export default function MortalitySummaryCards({
  totalDeaths,
  totalAliveLivestock,
  totalAssignedLivestock,
  mortalityRate,
  shedWithHighestDeaths,
  mostCommonCause,
  hotspotAlert
}: MortalitySummaryCardsProps) {
  const formatDateConsistent = (dateString: string): string => {
    const date = new Date(dateString);
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Total Deaths */}
      <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Deaths</p>
            <p className="text-3xl font-bold text-gray-900">{totalDeaths}</p>
            <p className="text-xs text-gray-500 mt-1">In selected period</p>
          </div>
          <div className="p-3 bg-red-100 rounded-full">
            <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
          </div>
        </div>
      </div>

      {/* Alive Livestock */}
      <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Alive Livestock</p>
            <p className="text-3xl font-bold text-green-600">{totalAliveLivestock}</p>
            <p className="text-xs text-gray-500 mt-1">Currently alive</p>
          </div>
          <div className="p-3 bg-green-100 rounded-full">
            <ChartBarIcon className="w-6 h-6 text-green-600" />
          </div>
        </div>
      </div>

      {/* Mortality Rate */}
      <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Mortality Rate</p>
            <p className="text-3xl font-bold text-gray-900">{mortalityRate.toFixed(1)}%</p>
          </div>
          <div className="p-3 bg-orange-100 rounded-full">
            <ChartBarIcon className="w-6 h-6 text-orange-600" />
          </div>
        </div>
        {mortalityRate > 5 && (
          <div className="mt-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              High Mortality
            </span>
          </div>
        )}
      </div>

      {/* Shed with Highest Deaths */}
      <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Highest Deaths</p>
            <p className="text-lg font-semibold text-gray-900 truncate">{shedWithHighestDeaths}</p>
          </div>
          <div className="p-3 bg-blue-100 rounded-full">
            <BuildingOfficeIcon className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Most Common Cause */}
      <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Most Common Cause</p>
            <p className="text-lg font-semibold text-gray-900 truncate">{mostCommonCause}</p>
          </div>
          <div className="p-3 bg-purple-100 rounded-full">
            <BeakerIcon className="w-6 h-6 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Hotspot Alert */}
      {hotspotAlert && (
        <div className="col-span-full">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <ExclamationTriangleIcon className="w-5 h-5 text-red-600 mr-2" />
              <div>
                <h3 className="text-sm font-semibold text-red-800">Hotspot Alert</h3>
                <p className="text-sm text-red-700">{hotspotAlert.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
