'use client';

import { BeakerIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface MortalityCausesChartProps {
  causesBreakdown: Array<{
    cause: string;
    count: number;
    percentage: number;
  }>;
}

export default function MortalityCausesChart({ causesBreakdown }: MortalityCausesChartProps) {
  const totalDeaths = causesBreakdown.reduce((sum, cause) => sum + cause.count, 0);
  
  // Sort by count descending
  const sortedCauses = [...causesBreakdown].sort((a, b) => b.count - a.count);
  
  // Color palette for different causes
  const colors = [
    'bg-red-500',
    'bg-orange-500', 
    'bg-yellow-500',
    'bg-green-500',
    'bg-blue-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500'
  ];

  const getColorClass = (index: number) => {
    return colors[index % colors.length];
  };

  const getIconForCause = (cause: string) => {
    const lowerCause = cause.toLowerCase();
    if (lowerCause.includes('disease') || lowerCause.includes('infection')) {
      return <BeakerIcon className="w-4 h-4" />;
    }
    return <ExclamationTriangleIcon className="w-4 h-4" />;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Causes of Death</h3>
          <p className="text-sm text-gray-600">Breakdown by cause category</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Total Deaths</p>
          <p className="text-2xl font-bold text-gray-900">{totalDeaths}</p>
        </div>
      </div>

      <div className="space-y-4">
        {sortedCauses.map((cause, index) => {
          const colorClass = getColorClass(index);
          const isTopCause = index === 0;
          
          return (
            <div key={cause.cause} className="relative">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className={`p-1 rounded ${colorClass.replace('bg-', 'bg-').replace('-500', '-100')}`}>
                    {getIconForCause(cause.cause)}
                  </div>
                  <span className="text-sm font-medium text-gray-900">{cause.cause}</span>
                  {isTopCause && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Most Common
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-gray-900">{cause.count}</span>
                  <span className="text-xs text-gray-500 ml-2">({cause.percentage.toFixed(1)}%)</span>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className={`h-4 rounded-full transition-all duration-500 ${colorClass}`}
                  style={{ width: `${cause.percentage}%` }}
                />
              </div>
              
              {/* Percentage indicator */}
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-gray-500">Percentage</span>
                <span className="text-xs font-medium text-gray-600">
                  {cause.percentage.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600">Top Cause</p>
            <p className="text-lg font-semibold text-gray-900 truncate">
              {sortedCauses[0]?.cause || 'N/A'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Categories</p>
            <p className="text-lg font-semibold text-gray-900">{causesBreakdown.length}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Top %</p>
            <p className="text-lg font-semibold text-gray-900">
              {sortedCauses[0]?.percentage.toFixed(1) || 0}%
            </p>
          </div>
        </div>
      </div>

      {/* Insights */}
      {sortedCauses.length > 0 && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-start">
            <BeakerIcon className="w-4 h-4 text-blue-600 mr-2 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-800">Insights</p>
              <p className="text-sm text-blue-700">
                {sortedCauses[0].cause} accounts for {sortedCauses[0].percentage.toFixed(1)}% of all deaths. 
                {sortedCauses[0].percentage > 50 && ' This suggests a specific health issue that needs immediate attention.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
