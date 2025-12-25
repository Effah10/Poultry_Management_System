'use client';

import { Livestock } from '../../types/livestock';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { formatDate } from '../../lib/utils/date';

interface LivestockCardProps {
  livestock: Livestock;
  onEdit: (livestock: Livestock) => void;
  onDelete: (livestock: Livestock) => void;
  isSelected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
}

export default function LivestockCard({
  livestock,
  onEdit,
  onDelete,
  isSelected = false,
  onSelect,
}: LivestockCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Healthy':
        return 'bg-green-100 text-green-800';
      case 'Sick':
        return 'bg-red-100 text-red-800';
      case 'Quarantined':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };


  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200 ${
      isSelected ? 'ring-2 ring-teal-500' : ''
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            {onSelect && (
              <input
                type="checkbox"
                checked={isSelected}
                onChange={(e) => onSelect(livestock.id, e.target.checked)}
                className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
              />
            )}
            <h3 className="text-lg font-semibold text-gray-900">
              {livestock.tag}
            </h3>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(livestock.healthStatus)}`}>
              {livestock.healthStatus}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
            <div>
              <span className="font-medium">Breed:</span> {livestock.breed}
            </div>
            <div>
              <span className="font-medium">Age:</span> {livestock.ageWeeks} weeks
            </div>
            <div>
              <span className="font-medium">Count:</span> {livestock.count}
            </div>
            <div>
              <span className="font-medium">Shed:</span> {livestock.shedName || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Arrival:</span> {formatDate(livestock.arrivalDate)}
            </div>
          </div>
          
          {livestock.notes && (
            <p className="text-sm text-gray-500 mb-3">
              {livestock.notes}
            </p>
          )}
        </div>
        
        <div className="flex space-x-2 ml-4">
          <button
            onClick={() => onEdit(livestock)}
            className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
            aria-label={`Edit ${livestock.tag}`}
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(livestock)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            aria-label={`Delete ${livestock.tag}`}
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

