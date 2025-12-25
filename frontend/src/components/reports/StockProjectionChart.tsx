'use client';

import { useState, useEffect } from 'react';
import { StockItem, StockProjection } from '../../lib/api/reports';
import { generateStockProjection } from '../../lib/api/reports';
import { 
  ChartBarIcon,
  ChevronDownIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';

interface StockProjectionChartProps {
  stockItems: StockItem[];
  selectedItem: StockItem | null;
  onItemSelect: (item: StockItem | null) => void;
  multiplier: number;
}

export default function StockProjectionChart({ 
  stockItems, 
  selectedItem, 
  onItemSelect, 
  multiplier 
}: StockProjectionChartProps) {
  const [projections, setProjections] = useState<StockProjection[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    if (selectedItem) {
      const newProjections = generateStockProjection(selectedItem, 30);
      setProjections(newProjections);
    } else {
      setProjections([]);
    }
  }, [selectedItem, multiplier]);

  const handleItemSelect = (item: StockItem) => {
    onItemSelect(item);
    setIsDropdownOpen(false);
  };

  const handleAggregateSelect = () => {
    onItemSelect(null);
    setIsDropdownOpen(false);
  };

  // Calculate aggregate projection for all items
  const aggregateProjections = stockItems.length > 0 ? (() => {
    const days = 30;
    const projections: StockProjection[] = [];
    
    for (let i = 0; i <= days; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      
      const totalQuantity = stockItems.reduce((sum, item) => {
        const projectedQuantity = Math.max(0, item.currentQuantity - (item.avgDailyUsage * multiplier * i));
        return sum + projectedQuantity;
      }, 0);
      
      projections.push({
        date: dateStr,
        quantity: totalQuantity
      });
    }
    
    return projections;
  })() : [];

  const currentProjections = selectedItem ? projections : aggregateProjections;
  const maxQuantity = Math.max(...currentProjections.map(p => p.quantity));
  const minQuantity = Math.min(...currentProjections.map(p => p.quantity));

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Stock Projection</h3>
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
          >
            <ChartBarIcon className="w-4 h-4 mr-2" />
            {selectedItem ? selectedItem.name : 'All Items'}
            <ChevronDownIcon className="w-4 h-4 ml-2" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
              <div className="py-1">
                <button
                  onClick={handleAggregateSelect}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <CalendarIcon className="w-4 h-4 mr-3" />
                  All Items (Aggregate)
                </button>
                {stockItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleItemSelect(item)}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                    {item.name} ({item.type})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {currentProjections.length > 0 ? (
        <div className="space-y-4">
          {/* Simple bar chart using divs */}
          <div className="h-64 flex items-end space-x-1 bg-gray-50 p-4 rounded-lg">
            {currentProjections.slice(0, 15).map((projection, index) => {
              const height = maxQuantity > 0 ? (projection.quantity / maxQuantity) * 200 : 0;
              const isLowStock = projection.quantity < (maxQuantity * 0.2);
              
              return (
                <div key={projection.date} className="flex-1 flex flex-col items-center">
                  <div
                    className={`w-full rounded-t transition-all duration-300 ${
                      isLowStock ? 'bg-red-400' : 'bg-teal-400'
                    }`}
                    style={{ height: `${height}px` }}
                    title={`${projection.date}: ${projection.quantity.toFixed(1)} ${selectedItem?.unit || 'units'}`}
                  />
                  {index % 3 === 0 && (
                    <span className="text-xs text-gray-500 mt-1 transform -rotate-45">
                      {(() => {
                        const date = new Date(projection.date);
                        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                        const month = months[date.getMonth()];
                        const day = date.getDate();
                        return `${month} ${day}`;
                      })()}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Projection details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="font-medium text-gray-700">Current Stock</p>
              <p className="text-lg font-bold text-gray-900">
                {selectedItem 
                  ? `${selectedItem.currentQuantity.toFixed(1)} ${selectedItem.unit}`
                  : `${stockItems.reduce((sum, item) => sum + item.currentQuantity, 0).toFixed(1)} total`
                }
              </p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="font-medium text-gray-700">Projected in 30 days</p>
              <p className="text-lg font-bold text-gray-900">
                {selectedItem 
                  ? `${currentProjections[currentProjections.length - 1]?.quantity.toFixed(1)} ${selectedItem.unit}`
                  : `${currentProjections[currentProjections.length - 1]?.quantity.toFixed(1)} total`
                }
              </p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="font-medium text-gray-700">Days to Stockout</p>
              <p className="text-lg font-bold text-gray-900">
                {selectedItem?.projectedDaysToStockout || 'N/A'} days
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <ChartBarIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No projection data available</p>
        </div>
      )}
    </div>
  );
}
