import { ExpensesSummary } from '../../lib/api/expenses-report';
import { 
  CurrencyDollarIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

interface ExpensesSummaryCardsProps {
  summary: ExpensesSummary;
}

export default function ExpensesSummaryCards({ summary }: ExpensesSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Total Expenses */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-red-100 rounded-md flex items-center justify-center">
              <CurrencyDollarIcon className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Total Expenses</p>
            <p className="text-2xl font-bold text-gray-900">GHS {summary.totalExpenses.toLocaleString()}</p>
            <p className="text-xs text-gray-500">total amount</p>
          </div>
        </div>
      </div>

      {/* Average Expense per Day */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
              <ChartBarIcon className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Avg Expense per Day</p>
            <p className="text-2xl font-bold text-gray-900">GHS {summary.avgExpensePerDay.toLocaleString()}</p>
            <p className="text-xs text-gray-500">daily average</p>
          </div>
        </div>
      </div>

      {/* Largest Expense */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-orange-100 rounded-md flex items-center justify-center">
              <ExclamationTriangleIcon className="w-5 h-5 text-orange-600" />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Largest Expense</p>
            <p className="text-2xl font-bold text-gray-900">GHS {summary.largestExpense.amount.toLocaleString()}</p>
            <p className="text-xs text-gray-500 truncate">{summary.largestExpense.category}</p>
          </div>
        </div>
      </div>

      {/* Number of Transactions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
              <DocumentTextIcon className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Transactions</p>
            <p className="text-2xl font-bold text-gray-900">{summary.numberOfTransactions.toLocaleString()}</p>
            <p className="text-xs text-gray-500">total records</p>
          </div>
        </div>
      </div>
    </div>
  );
}
