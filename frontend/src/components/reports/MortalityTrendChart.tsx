'use client';

import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';

interface MortalityTrendChartProps {
  dailyTrends: Array<{
    date: string;
    deaths: number;
  }>;
}

export default function MortalityTrendChart({ dailyTrends }: MortalityTrendChartProps) {
  const formatDateConsistent = (dateString: string): string => {
    const date = new Date(dateString);
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return `${date.getDate()} ${months[date.getMonth()]}`;
  };

  // Calculate trend direction
  const totalDeaths = dailyTrends.reduce((sum, day) => sum + day.deaths, 0);
  const avgDeathsPerDay = dailyTrends.length > 0 ? totalDeaths / dailyTrends.length : 0;
  const maxDeaths = Math.max(...dailyTrends.map(day => day.deaths));
  const minDeaths = Math.min(...dailyTrends.map(day => day.deaths));

  // For longer periods, aggregate by week
  const shouldAggregate = dailyTrends.length > 30;
  const chartData = shouldAggregate ? aggregateByWeek(dailyTrends) : dailyTrends;

  // Function to aggregate daily data into weekly data
  function aggregateByWeek(dailyData: Array<{ date: string; deaths: number }>) {
    const weeklyData: Array<{ date: string; deaths: number }> = [];
    const weeks: { [key: string]: number } = {};
    
    dailyData.forEach(day => {
      const date = new Date(day.date);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeks[weekKey]) {
        weeks[weekKey] = 0;
      }
      weeks[weekKey] += day.deaths;
    });
    
    Object.entries(weeks).forEach(([weekStart, deaths]) => {
      weeklyData.push({ date: weekStart, deaths });
    });
    
    return weeklyData.sort((a, b) => a.date.localeCompare(b.date));
  }
  
  // Calculate trend (comparing first half vs second half)
  const midPoint = Math.floor(dailyTrends.length / 2);
  const firstHalfAvg = dailyTrends.slice(0, midPoint).reduce((sum, day) => sum + day.deaths, 0) / midPoint;
  const secondHalfAvg = dailyTrends.slice(midPoint).reduce((sum, day) => sum + day.deaths, 0) / (dailyTrends.length - midPoint);
  const isIncreasing = secondHalfAvg > firstHalfAvg;

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-200 p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Mortality Trend</h3>
          <p className="text-sm text-gray-600">Daily deaths over time</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-sm text-gray-600">Average per day</p>
            <p className="text-2xl font-bold text-gray-900">{avgDeathsPerDay.toFixed(1)}</p>
          </div>
          <div className="flex items-center">
            {isIncreasing ? (
              <ArrowTrendingUpIcon className="w-5 h-5 text-red-500" />
            ) : (
              <ArrowTrendingDownIcon className="w-5 h-5 text-green-500" />
            )}
            <span className={`ml-1 text-sm font-medium ${
              isIncreasing ? 'text-red-600' : 'text-green-600'
            }`}>
              {isIncreasing ? 'Increasing' : 'Decreasing'}
            </span>
          </div>
        </div>
      </div>

      {/* Compact Chart */}
      <div className="h-48 flex items-end justify-between space-x-1">
        {chartData.map((dataPoint, index) => {
          const height = maxDeaths > 0 ? (dataPoint.deaths / maxDeaths) * 100 : 0;
          const isSpike = dataPoint.deaths > avgDeathsPerDay * 2;
          const isAboveAverage = dataPoint.deaths > avgDeathsPerDay;
          
          return (
            <div key={dataPoint.date} className="flex-1 flex flex-col items-center">
              <div
                className={`w-full rounded-t transition-all duration-300 hover:opacity-80 ${
                  isSpike 
                    ? 'bg-red-500' 
                    : isAboveAverage 
                      ? 'bg-orange-400' 
                      : 'bg-blue-400'
                }`}
                style={{ height: `${Math.max(height, 2)}px` }}
                title={`${formatDateConsistent(dataPoint.date)}: ${dataPoint.deaths} deaths${shouldAggregate ? ' (weekly total)' : ''}`}
              />
            </div>
          );
        })}
      </div>

      {/* X-axis labels */}
      <div className="flex justify-between mt-2 text-xs text-gray-500">
        <span>{chartData.length > 0 ? formatDateConsistent(chartData[0].date) : ''}</span>
        {chartData.length > 10 && (
          <span className="text-gray-400">...</span>
        )}
        <span>{chartData.length > 0 ? formatDateConsistent(chartData[chartData.length - 1].date) : ''}</span>
      </div>

      {/* Aggregation Note */}
      {shouldAggregate && (
        <div className="mt-2 text-center">
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Weekly Aggregation
          </span>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center justify-center space-x-6 mt-4 text-xs">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-blue-400 rounded mr-2"></div>
          <span>Normal</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-orange-400 rounded mr-2"></div>
          <span>Above Average</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-red-500 rounded mr-2"></div>
          <span>Spike</span>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-gray-200">
        <div className="text-center">
          <p className="text-sm text-gray-600">Peak Day</p>
          <p className="text-lg font-semibold text-gray-900">{maxDeaths}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-600">Total Days</p>
          <p className="text-lg font-semibold text-gray-900">{dailyTrends.length}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-600">Zero Death Days</p>
          <p className="text-lg font-semibold text-gray-900">
            {dailyTrends.filter(day => day.deaths === 0).length}
          </p>
        </div>
      </div>
    </div>
  );
}
