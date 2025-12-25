import { 
  ChartBarIcon, 
  CurrencyDollarIcon, 
  ExclamationTriangleIcon, 
  CubeIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';
import DashboardLayout from '@/components/DashboardLayout';
import ReportsOverviewCard from '@/components/reports/ReportsOverviewCard';

// Mock data - in a real app, this would come from APIs
const reportsData = {
  stock: {
    totalItems: 24,
    lowStockItems: 3,
    lastUpdated: '2025-01-15'
  },
  sales: {
    totalRevenue: 15420,
    monthlyGrowth: 15.2,
    lastUpdated: '2025-01-15'
  },
  expenses: {
    totalExpenses: 8750,
    monthlyGrowth: -8.5,
    lastUpdated: '2025-01-15'
  },
  mortality: {
    totalDeaths: 12,
    mortalityRate: 2.1,
    lastUpdated: '2025-01-15'
  }
};

// Monthly highlight data
const monthlyHighlight = {
  title: "Egg Sales Revenue Up 15%",
  description: "Your egg sales have increased significantly compared to last month, showing strong market demand.",
  trend: "up" as const,
  percentage: 15.2,
  icon: ArrowTrendingUpIcon
};

export default function ReportsOverviewPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports Overview</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Quick insights into your poultry farm performance. Click any report for full details.
          </p>
        </div>

        {/* Monthly Highlight */}
        <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-xl p-6 border border-teal-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-teal-100 rounded-full">
                <monthlyHighlight.icon className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{monthlyHighlight.title}</h3>
                <p className="text-sm text-gray-600">{monthlyHighlight.description}</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`flex items-center space-x-1 ${
                monthlyHighlight.trend === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                {monthlyHighlight.trend === 'up' ? (
                  <ArrowTrendingUpIcon className="w-5 h-5" />
                ) : (
                  <ArrowTrendingDownIcon className="w-5 h-5" />
                )}
                <span className="text-2xl font-bold">+{monthlyHighlight.percentage}%</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">vs last month</p>
            </div>
          </div>
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {/* Stock Report */}
          <ReportsOverviewCard
            title="Stock Report"
            description="Inventory levels and stock projections"
            icon={<CubeIcon className="w-6 h-6" />}
            primaryMetric={{
              value: reportsData.stock.totalItems.toString(),
              label: "Total Items"
            }}
            secondaryMetric={{
              value: reportsData.stock.lowStockItems.toString(),
              label: "Low Stock Alert"
            }}
            href="/dashboard/reports/stock"
            color="blue"
          />

          {/* Sales Report */}
          <ReportsOverviewCard
            title="Sales Report"
            description="Revenue tracking and sales performance"
            icon={<CurrencyDollarIcon className="w-6 h-6" />}
            primaryMetric={{
              value: `GHS ${reportsData.sales.totalRevenue.toLocaleString()}`,
              label: "Total Revenue"
            }}
            secondaryMetric={{
              value: `+${reportsData.sales.monthlyGrowth}%`,
              label: "Monthly Growth"
            }}
            href="/dashboard/reports/sales"
            color="green"
          />

          {/* Expenses Report */}
          <ReportsOverviewCard
            title="Expenses Report"
            description="Cost analysis and spending insights"
            icon={<ChartBarIcon className="w-6 h-6" />}
            primaryMetric={{
              value: `GHS ${reportsData.expenses.totalExpenses.toLocaleString()}`,
              label: "Total Expenses"
            }}
            secondaryMetric={{
              value: `${reportsData.expenses.monthlyGrowth}%`,
              label: "Monthly Change"
            }}
            href="/dashboard/reports/expenses"
            color="orange"
          />

          {/* Mortality Report */}
          <ReportsOverviewCard
            title="Mortality Report"
            description="Livestock health and death tracking"
            icon={<ExclamationTriangleIcon className="w-6 h-6" />}
            primaryMetric={{
              value: reportsData.mortality.totalDeaths.toString(),
              label: "Total Deaths"
            }}
            secondaryMetric={{
              value: `${reportsData.mortality.mortalityRate}%`,
              label: "Mortality Rate"
            }}
            href="/dashboard/reports/mortality"
            color="red"
          />
        </div>

        {/* Additional Info */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Report Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Real-time data updates</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Export to PDF & CSV</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span>Interactive charts</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span>Custom date ranges</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
