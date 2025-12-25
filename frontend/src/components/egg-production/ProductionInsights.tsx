'use client';

import { EggProduction, ProductionInsight } from '../../types/egg-production';
import { formatDate } from '../../lib/utils/date';

interface ProductionInsightsProps {
  production: EggProduction[];
}

export default function ProductionInsights({ production }: ProductionInsightsProps) {
  // Calculate insights for the past 7 days
  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date.toISOString().split('T')[0]);
    }
    return days;
  };

  const last7Days = getLast7Days();
  
  const insights: ProductionInsight[] = last7Days.map(date => {
    const dayProduction = production.filter(p => p.date === date);
    const totalCollected = dayProduction.reduce((sum, p) => sum + p.eggsCollected, 0);
    const totalCracked = dayProduction.reduce((sum, p) => sum + p.crackedRejected, 0);
    
    return {
      date,
      eggsCollected: totalCollected,
      crackedRejected: totalCracked,
      netProduction: totalCollected - totalCracked
    };
  });

  const maxProduction = Math.max(...insights.map(i => i.eggsCollected), 1);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Production Insights</h3>
        <span className="text-sm text-gray-500">Last 7 Days</span>
      </div>
      
      <div className="space-y-4">
        {/* Simple Bar Chart */}
        <div className="space-y-2">
          {insights.map((insight, index) => (
            <div key={insight.date} className="flex items-center space-x-3">
              <div className="w-16 text-xs text-gray-500 text-right">
                {formatDate(insight.date).split('/').slice(1).join('/')}
              </div>
              <div className="flex-1 bg-gray-100 rounded-full h-6 relative overflow-hidden">
                <div 
                  className="bg-teal-500 h-full rounded-full transition-all duration-300"
                  style={{ 
                    width: `${(insight.eggsCollected / maxProduction) * 100}%` 
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-gray-700">
                  {insight.eggsCollected}
                </div>
              </div>
              <div className="w-12 text-xs text-gray-500 text-right">
                {insight.crackedRejected > 0 && (
                  <span className="text-red-500">-{insight.crackedRejected}</span>
                )}
              </div>
            </div>
          ))}
        </div>
        
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
          <div className="text-center">
            <div className="text-lg font-semibold text-teal-600">
              {insights.reduce((sum, i) => sum + i.eggsCollected, 0)}
            </div>
            <div className="text-xs text-gray-500">Total Eggs</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">
              {insights.reduce((sum, i) => sum + i.netProduction, 0)}
            </div>
            <div className="text-xs text-gray-500">Net Production</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-red-600">
              {insights.reduce((sum, i) => sum + i.crackedRejected, 0)}
            </div>
            <div className="text-xs text-gray-500">Cracked/Rejected</div>
          </div>
        </div>
      </div>
    </div>
  );
}
