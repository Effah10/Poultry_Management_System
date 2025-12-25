import { ExpensesTrend } from '../../lib/api/expenses-report';
import { 
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';

interface ExpensesTrendChartProps {
  trends: ExpensesTrend[];
  dateRange: string;
}

// Utility function for consistent date formatting
const formatDateConsistent = (dateString: string) => {
  const date = new Date(dateString);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const day = date.getDate();
  return `${month} ${day}`;
};

export default function ExpensesTrendChart({ trends, dateRange }: ExpensesTrendChartProps) {
  if (trends.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Expenses Trend</h3>
          <span className="text-sm text-gray-500">{dateRange}</span>
        </div>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <ChartBarIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">No expense data available</p>
            <p className="text-sm">Add some expenses to see trends</p>
          </div>
        </div>
      </div>
    );
  }

  const totalExpenses = trends.reduce((sum, trend) => sum + trend.amount, 0);
  const avgExpenses = totalExpenses / trends.length;
  const maxExpenses = Math.max(...trends.map(trend => trend.amount));

  // Calculate trend direction
  const firstHalf = trends.slice(0, Math.ceil(trends.length / 2));
  const secondHalf = trends.slice(Math.ceil(trends.length / 2));
  
  const firstHalfAvg = firstHalf.reduce((sum, trend) => sum + trend.amount, 0) / firstHalf.length;
  const secondHalfAvg = secondHalf.reduce((sum, trend) => sum + trend.amount, 0) / secondHalf.length;
  const isTrendingUp = secondHalfAvg > firstHalfAvg;
  const trendPercentage = firstHalfAvg > 0 ? ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100 : 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Expenses Trend</h3>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">{dateRange}</span>
          <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            isTrendingUp 
              ? 'bg-red-100 text-red-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {isTrendingUp ? (
              <ArrowTrendingUpIcon className="w-3 h-3 mr-1" />
            ) : (
              <ArrowTrendingDownIcon className="w-3 h-3 mr-1" />
            )}
            {Math.abs(trendPercentage).toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="h-64 flex items-end space-x-1 mb-4">
        {trends.map((trend, index) => {
          const height = maxExpenses > 0 ? (trend.amount / maxExpenses) * 200 : 0;
          const isHighExpense = trend.amount > avgExpenses;
          
          return (
            <div key={trend.date} className="flex-1 flex flex-col items-center">
              <div
                className={`w-full rounded-t transition-all duration-300 ${
                  isHighExpense ? 'bg-red-400' : 'bg-gray-300'
                }`}
                style={{ height: `${height}px` }}
                title={`${trend.date}: GHS ${trend.amount.toLocaleString()}`}
              />
              {index % 3 === 0 && (
                <span className="text-xs text-gray-500 mt-1 transform -rotate-45">
                  {formatDateConsistent(trend.date)}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="font-medium text-gray-700">Total Expenses</p>
          <p className="text-lg font-bold text-gray-900">
            GHS {totalExpenses.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="font-medium text-gray-700">Average Daily</p>
          <p className="text-lg font-bold text-gray-900">
            GHS {avgExpenses.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="font-medium text-gray-700">Peak Day</p>
          <p className="text-lg font-bold text-gray-900">
            GHS {maxExpenses.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className={`flex items-center px-2 py-1 rounded-full ${
          isTrendingUp 
            ? 'bg-red-100 text-red-800' 
            : 'bg-green-100 text-green-800'
        }`}>
          {isTrendingUp ? (
            <ArrowTrendingUpIcon className="w-4 h-4 mr-1" />
          ) : (
            <ArrowTrendingDownIcon className="w-4 h-4 mr-1" />
          )}
          {isTrendingUp ? 'Growing' : 'Declining'}
        </div>
      </div>
    </div>
  );
}
