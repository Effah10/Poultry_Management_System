'use client';

import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { LivestockFilters } from '../../types/livestock';

interface FiltersProps {
  filters: LivestockFilters;
  onFiltersChange: (filters: Partial<LivestockFilters>) => void;
  onSearch: () => void;
  onClear: () => void;
  breeds: string[];
  sheds: string[];
}

export default function Filters({
  filters,
  onFiltersChange,
  onSearch,
  onClear,
  breeds,
  sheds,
}: FiltersProps) {
  const healthStatuses = ['Healthy', 'Sick', 'Quarantined'];
  const sortOptions = [
    { value: 'arrivalDate', label: 'Arrival Date' },
    { value: 'count', label: 'Count' },
    { value: 'tag', label: 'Tag' },
  ];

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-end space-y-4 lg:space-y-0 lg:space-x-4">
        {/* Search */}
        <div className="flex-1">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
            Search
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="search"
              value={filters.q || ''}
              onChange={(e) => onFiltersChange({ q: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && onSearch()}
              placeholder="Search by tag or notes..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>

        {/* Breed Filter */}
        <div className="lg:w-48">
          <label htmlFor="breed" className="block text-sm font-medium text-gray-700 mb-1">
            Breed
          </label>
          <select
            id="breed"
            value={filters.breed || ''}
            onChange={(e) => onFiltersChange({ breed: e.target.value || undefined })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="">All Breeds</option>
            {breeds.map((breed) => (
              <option key={breed} value={breed}>
                {breed}
              </option>
            ))}
          </select>
        </div>

        {/* Shed Filter */}
        <div className="lg:w-48">
          <label htmlFor="shed" className="block text-sm font-medium text-gray-700 mb-1">
            Shed
          </label>
          <select
            id="shed"
            value={filters.shed || ''}
            onChange={(e) => onFiltersChange({ shed: e.target.value || undefined })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="">All Sheds</option>
            {sheds.map((shed) => (
              <option key={shed} value={shed}>
                {shed}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="lg:w-48">
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
            Health Status
          </label>
          <select
            id="status"
            value={filters.status || ''}
            onChange={(e) => onFiltersChange({ status: e.target.value || undefined })}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="">All Statuses</option>
            {healthStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div className="lg:w-48">
          <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-1">
            Sort By
          </label>
          <div className="flex space-x-2">
            <select
              id="sort"
              value={filters.sortBy || 'arrivalDate'}
              onChange={(e) => onFiltersChange({ sortBy: e.target.value as any })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => onFiltersChange({ 
                sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' 
              })}
              className="px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-teal-500"
              title={`Sort ${filters.sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
            >
              {filters.sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={onSearch}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
          >
            <FunnelIcon className="w-4 h-4 mr-2" />
            Apply
          </button>
          <button
            onClick={onClear}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}

