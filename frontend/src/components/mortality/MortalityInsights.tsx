'use client';

import { MortalityRecord, MortalityInsight } from '../../types/mortality';

interface MortalityInsightsProps {
  mortality: MortalityRecord[];
}

export default function MortalityInsights({ mortality }: MortalityInsightsProps) {
  // Calculate insights by shed
  const deathsByShed = mortality.reduce((acc, record) => {
    acc[record.shedName] = (acc[record.shedName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Calculate insights by cause
  const deathsByCause = mortality.reduce((acc, record) => {
    acc[record.causeOfDeath] = (acc[record.causeOfDeath] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalDeaths = mortality.length;

  const shedInsights: MortalityInsight[] = Object.entries(deathsByShed)
    .map(([shed, count]) => ({
      category: shed,
      count,
      percentage: totalDeaths > 0 ? (count / totalDeaths) * 100 : 0,
      color: getShedColor(shed)
    }))
    .sort((a, b) => b.count - a.count);

  const causeInsights: MortalityInsight[] = Object.entries(deathsByCause)
    .map(([cause, count]) => ({
      category: cause,
      count,
      percentage: totalDeaths > 0 ? (count / totalDeaths) * 100 : 0,
      color: getCauseColor(cause)
    }))
    .sort((a, b) => b.count - a.count);

  function getShedColor(shed: string): string {
    const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    const index = shed.charCodeAt(0) % colors.length;
    return colors[index];
  }

  function getCauseColor(cause: string): string {
    const colors: Record<string, string> = {
      'Disease': '#ef4444', // red
      'Accident': '#f59e0b', // yellow
      'Natural': '#10b981', // green
      'Predator': '#8b5cf6', // purple
      'Heat Stress': '#f97316', // orange
      'Cold Stress': '#06b6d4', // cyan
      'Other': '#6b7280' // gray
    };
    return colors[cause] || '#6b7280';
  }

  if (mortality.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Mortality Insights</h3>
        </div>
        <div className="text-center text-gray-500 py-8">
          <p>No mortality data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Deaths by Shed */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Deaths by Shed</h3>
          <span className="text-sm text-gray-500">Total: {totalDeaths}</span>
        </div>
        
        <div className="space-y-3">
          {shedInsights.map((insight, index) => (
            <div key={insight.category} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{insight.category}</span>
                <span className="text-gray-600">
                  {insight.count} ({insight.percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 relative overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${insight.percentage}%`,
                    backgroundColor: insight.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deaths by Cause */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Deaths by Cause</h3>
          <span className="text-sm text-gray-500">Total: {totalDeaths}</span>
        </div>
        
        <div className="space-y-3">
          {causeInsights.map((insight, index) => (
            <div key={insight.category} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{insight.category}</span>
                <span className="text-gray-600">
                  {insight.count} ({insight.percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 relative overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${insight.percentage}%`,
                    backgroundColor: insight.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
