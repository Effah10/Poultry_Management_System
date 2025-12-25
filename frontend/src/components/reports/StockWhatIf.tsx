'use client';

import { useState } from 'react';
import { 
  AdjustmentsHorizontalIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

interface StockWhatIfProps {
  multiplier: number;
  onMultiplierChange: (multiplier: number) => void;
  lowStockThreshold: number;
  onThresholdChange: (threshold: number) => void;
}

export default function StockWhatIf({ 
  multiplier, 
  onMultiplierChange, 
  lowStockThreshold, 
  onThresholdChange 
}: StockWhatIfProps) {
  const [showSettings, setShowSettings] = useState(false);

  const handleMultiplierChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    onMultiplierChange(value);
  };

  const handleThresholdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    onThresholdChange(value);
  };

  const getMultiplierLabel = (value: number) => {
    if (value === 1) return 'Normal Usage';
    if (value < 1) return `${Math.round((1 - value) * 100)}% Less Usage`;
    return `${Math.round((value - 1) * 100)}% More Usage`;
  };

  const getMultiplierColor = (value: number) => {
    if (value === 1) return 'text-gray-600';
    if (value < 1) return 'text-green-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">What-If Analysis</h3>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
        >
          <AdjustmentsHorizontalIcon className="w-4 h-4 mr-2" />
          Settings
        </button>
      </div>

      <div className="space-y-6">
        {/* Usage Multiplier Control */}
        <div>
          <label htmlFor="multiplier" className="block text-sm font-medium text-gray-700 mb-2">
            Daily Usage Multiplier
          </label>
          <div className="space-y-2">
            <input
              type="range"
              id="multiplier"
              min="0.5"
              max="2.0"
              step="0.1"
              value={multiplier}
              onChange={handleMultiplierChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>50% Less</span>
              <span>Normal</span>
              <span>200% More</span>
            </div>
            <div className="text-center">
              <span className={`text-lg font-semibold ${getMultiplierColor(multiplier)}`}>
                {getMultiplierLabel(multiplier)}
              </span>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Advanced Settings</h4>
            
            {/* Low Stock Threshold */}
            <div>
              <label htmlFor="threshold" className="block text-sm font-medium text-gray-700 mb-2">
                Low Stock Threshold (days)
              </label>
              <input
                type="number"
                id="threshold"
                min="1"
                max="30"
                value={lowStockThreshold}
                onChange={handleThresholdChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Items with projected stockout days below this threshold will be flagged as low stock.
              </p>
            </div>
          </div>
        )}

        {/* Information Panel */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <InformationCircleIcon className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">How it works:</p>
              <ul className="space-y-1 text-xs">
                <li>• Adjust the multiplier to simulate different usage scenarios</li>
                <li>• Projected days to stockout = Current Quantity ÷ (Daily Usage × Multiplier)</li>
                <li>• Use this to plan reorders and identify critical items</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #0d9488;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #0d9488;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}
