'use client';

import { BuildingOfficeIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface MortalityShedComparisonProps {
  shedComparison: Array<{
    shedName: string;
    deaths: number;
    aliveLivestock: number;
    mortalityRate: number;
  }>;
}

export default function MortalityShedComparison({ shedComparison }: MortalityShedComparisonProps) {
  const maxDeaths = Math.max(...shedComparison.map(shed => shed.deaths));
  const maxRate = Math.max(...shedComparison.map(shed => shed.mortalityRate));
  
  // Sort by deaths descending
  const sortedSheds = [...shedComparison].sort((a, b) => b.deaths - a.deaths);

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Shed Comparison</h3>
          <p className="text-sm text-gray-600">Mortality rates across sheds</p>
        </div>
        <div className="flex items-center space-x-2">
          <BuildingOfficeIcon className="w-5 h-5 text-gray-500" />
          <span className="text-sm text-gray-600">{shedComparison.length} Sheds</span>
        </div>
      </div>

      <div className="space-y-4">
        {sortedSheds.map((shed, index) => {
          const isHighMortality = shed.mortalityRate > 10;
          const isHighestDeaths = index === 0;
          
          return (
            <div key={shed.shedName} className="relative">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-900">{shed.shedName}</span>
                  {isHighestDeaths && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Highest
                    </span>
                  )}
                  {isHighMortality && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      High Rate
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-gray-900">{shed.deaths} deaths</span>
                  <span className="text-xs text-gray-500 ml-2">({shed.mortalityRate.toFixed(1)}%)</span>
                  <div className="text-xs text-green-600 mt-1">{shed.aliveLivestock} alive</div>
                </div>
              </div>
              
              {/* Deaths Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${
                    isHighMortality 
                      ? 'bg-red-500' 
                      : shed.deaths > maxDeaths * 0.5 
                        ? 'bg-orange-400' 
                        : 'bg-blue-400'
                  }`}
                  style={{ width: `${maxDeaths > 0 ? (shed.deaths / maxDeaths) * 100 : 0}%` }}
                />
              </div>
              
              {/* Mortality Rate Bar */}
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${
                    isHighMortality 
                      ? 'bg-red-400' 
                      : shed.mortalityRate > maxRate * 0.5 
                        ? 'bg-orange-300' 
                        : 'bg-blue-300'
                  }`}
                  style={{ width: `${maxRate > 0 ? (shed.mortalityRate / maxRate) * 100 : 0}%` }}
                />
              </div>
              
              {/* Rate indicator */}
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-gray-500">Mortality Rate</span>
                <span className={`text-xs font-medium ${
                  isHighMortality ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {shed.mortalityRate.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600">Total Deaths</p>
            <p className="text-xl font-bold text-gray-900">
              {shedComparison.reduce((sum, shed) => sum + shed.deaths, 0)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Average Rate</p>
            <p className="text-xl font-bold text-gray-900">
              {(shedComparison.reduce((sum, shed) => sum + shed.mortalityRate, 0) / shedComparison.length).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Alert for problematic sheds */}
      {shedComparison.some(shed => shed.mortalityRate > 10) && (
        <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-md">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="w-4 h-4 text-orange-600 mr-2" />
            <p className="text-sm text-orange-800">
              Some sheds show high mortality rates. Consider investigating environmental factors or health protocols.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
