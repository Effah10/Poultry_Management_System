'use client';

import { ProductBreakdown } from '../../lib/api/sales-report';
import { 
  ChartPieIcon,
  TrophyIcon,
  StarIcon
} from '@heroicons/react/24/outline';

interface TopProductsChartProps {
  productBreakdown: ProductBreakdown[];
}

export default function TopProductsChart({ productBreakdown }: TopProductsChartProps) {
  if (productBreakdown.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Top Products</h3>
        </div>
        <div className="text-center py-8 text-gray-500">
          <ChartPieIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No product data available</p>
        </div>
      </div>
    );
  }

  const totalRevenue = productBreakdown.reduce((sum, product) => sum + product.revenue, 0);
  const colors = [
    '#10b981', // green
    '#3b82f6', // blue
    '#f59e0b', // yellow
    '#ef4444', // red
    '#8b5cf6', // purple
    '#06b6d4', // cyan
    '#f97316', // orange
    '#84cc16'  // lime
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Top Products</h3>
        <span className="text-sm text-gray-500">by revenue</span>
      </div>

      <div className="space-y-4">
        {/* Product list with bars */}
        <div className="space-y-3">
          {productBreakdown.slice(0, 6).map((product, index) => (
            <div key={product.product} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center">
                  <div 
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  />
                  <span className="font-medium text-gray-700">{product.product}</span>
                  {index === 0 && (
                    <TrophyIcon className="w-4 h-4 text-yellow-500 ml-1" />
                  )}
                  {index === 1 && (
                    <StarIcon className="w-4 h-4 text-gray-400 ml-1" />
                  )}
                </div>
                <div className="text-right">
                  <span className="font-semibold text-gray-900">
                    GHS {product.revenue.toLocaleString()}
                  </span>
                  <span className="text-gray-500 ml-2">
                    ({product.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 relative overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${product.percentage}%`,
                    backgroundColor: colors[index % colors.length]
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>{product.quantity.toLocaleString()} units sold</span>
                <span>Avg: GHS {(product.revenue / product.quantity).toFixed(2)}/unit</span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary stats */}
        <div className="border-t pt-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="font-medium text-gray-700">Total Revenue</p>
              <p className="text-lg font-bold text-gray-900">
                GHS {totalRevenue.toLocaleString()}
              </p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="font-medium text-gray-700">Products</p>
              <p className="text-lg font-bold text-gray-900">
                {productBreakdown.length}
              </p>
            </div>
          </div>
        </div>

        {/* Top performer highlight */}
        {productBreakdown.length > 0 && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200 p-4">
            <div className="flex items-center">
              <TrophyIcon className="w-5 h-5 text-yellow-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Top Performer</p>
                <p className="text-lg font-bold text-yellow-900">
                  {productBreakdown[0].product}
                </p>
                <p className="text-sm text-yellow-700">
                  Generated {productBreakdown[0].percentage.toFixed(1)}% of total revenue
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
