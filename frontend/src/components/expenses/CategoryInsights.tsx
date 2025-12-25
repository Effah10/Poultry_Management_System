'use client';

import { Expense, CategoryInsight } from '../../types/expenses';

interface CategoryInsightsProps {
  expenses: Expense[];
}

export default function CategoryInsights({ expenses }: CategoryInsightsProps) {
  // Calculate category insights
  const categoryTotals = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const totalAmount = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);

  const insights: CategoryInsight[] = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalAmount > 0 ? (amount / totalAmount) * 100 : 0,
      color: getCategoryColor(category)
    }))
    .sort((a, b) => b.amount - a.amount);

  function getCategoryColor(category: string): string {
    const colors: Record<string, string> = {
      'Feed': '#10b981', // green
      'Vaccines': '#3b82f6', // blue
      'Salaries': '#f59e0b', // yellow
      'Utilities': '#ef4444', // red
      'Maintenance': '#8b5cf6', // purple
      'Other': '#6b7280' // gray
    };
    return colors[category] || '#6b7280';
  }

  if (insights.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Category Insights</h3>
        </div>
        <div className="text-center text-gray-500 py-8">
          <p>No expense data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Category Insights</h3>
        <span className="text-sm text-gray-500">Total: GHS {totalAmount.toFixed(2)}</span>
      </div>
      
      <div className="space-y-4">
        {/* Simple Bar Chart */}
        <div className="space-y-3">
          {insights.map((insight, index) => (
            <div key={insight.category} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700">{insight.category}</span>
                <span className="text-gray-600">
                  GHS {insight.amount.toFixed(2)} ({insight.percentage.toFixed(1)}%)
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
        
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">
              {insights.length}
            </div>
            <div className="text-xs text-gray-500">Categories</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-gray-900">
              {insights[0]?.category || 'N/A'}
            </div>
            <div className="text-xs text-gray-500">Largest Category</div>
          </div>
        </div>
      </div>
    </div>
  );
}
