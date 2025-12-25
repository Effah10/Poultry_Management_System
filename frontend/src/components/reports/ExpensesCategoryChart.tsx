import { CategoryData } from '../../lib/api/expenses-report';
import { 
  ChartPieIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

interface ExpensesCategoryChartProps {
  categories: CategoryData[];
}

const categoryColors = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#EAB308', // Yellow
  '#22C55E', // Green
  '#06B6D4', // Cyan
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#6B7280', // Gray
  '#F59E0B'  // Amber
];

export default function ExpensesCategoryChart({ categories }: ExpensesCategoryChartProps) {
  if (categories.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Expenses by Category</h3>
        </div>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <ChartPieIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No category data available</p>
            <p className="text-sm">Add some expenses to see breakdown</p>
          </div>
        </div>
      </div>
    );
  }

  const totalAmount = categories.reduce((sum, category) => sum + category.amount, 0);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Expenses by Category</h3>
        <div className="flex items-center text-sm text-gray-500">
          <CurrencyDollarIcon className="w-4 h-4 mr-1" />
          GHS {totalAmount.toLocaleString()}
        </div>
      </div>

      <div className="space-y-4">
        {categories.map((category, index) => {
          const color = categoryColors[index % categoryColors.length];
          const percentage = category.percentage;
          
          return (
            <div key={category.category} className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-sm font-medium text-gray-900">
                    {category.category}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-gray-900">
                    GHS {category.amount.toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-500 ml-2">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: color
                  }}
                />
              </div>
              
              <div className="flex justify-between text-xs text-gray-500">
                <span>{category.count} transactions</span>
                <span>Avg: GHS {(category.amount / category.count).toFixed(2)}/transaction</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <p className="font-medium text-gray-700">Total Categories</p>
          <p className="text-lg font-bold text-gray-900">
            {categories.length}
          </p>
        </div>
      </div>
    </div>
  );
}
