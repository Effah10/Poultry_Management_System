'use client';

import { useState, useEffect } from 'react';
import { FeedUsage, FeedUsageFilters, FeedUsageListResponse, Food } from '../../types/food';
import { Shed } from '../../types/shed';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  Bars3Icon,
  CalendarIcon,
  BuildingOfficeIcon,
  CubeIcon,
  ChartBarIcon,
  ClockIcon,
  TruckIcon
} from '@heroicons/react/24/outline';
import { 
  listFeedUsage, 
  deleteFeedUsage, 
  bulkDeleteFeedUsage 
} from '../../lib/api/feed-usage';
import { formatDate } from '../../lib/utils/date';
import FeedUsageForm from './FeedUsageForm';
import ConfirmModal from '../common/ConfirmModal';

interface FeedUsageListProps {
  initialData: FeedUsageListResponse;
  food: Food[];
  sheds: Shed[];
}

export default function FeedUsageList({ initialData, food, sheds }: FeedUsageListProps) {
  const [usage, setUsage] = useState<FeedUsage[]>(initialData.data);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(initialData.page);
  const [pageSize] = useState(initialData.pageSize);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [filters, setFilters] = useState<FeedUsageFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUsage, setEditingUsage] = useState<FeedUsage | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    usage: FeedUsage | null;
  }>({ isOpen: false, usage: null });
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState<{
    isOpen: boolean;
    count: number;
  }>({ isOpen: false, count: 0 });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const loadUsage = async () => {
    setIsLoading(true);
    try {
      const response = await listFeedUsage(filters);
      setUsage(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error loading feed usage records:', error);
      showMessage('error', 'Failed to load feed usage records');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsage();
  }, [filters]);

  const handleFiltersChange = (newFilters: Partial<FeedUsageFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleSave = async (data: any) => {
    try {
      if (editingUsage) {
        // Update existing usage
        const updatedUsage = { ...editingUsage, ...data };
        setUsage(prev => prev.map(usageRecord =>
          usageRecord.id === editingUsage.id ? updatedUsage : usageRecord
        ));
        showMessage('success', 'Feed usage record updated successfully');
      } else {
        // Create new usage
        const newUsage = {
          id: `usage-${Date.now()}`,
          ...data,
          shedName: sheds.find(s => s.id === data.shedId)?.name || '',
          feedName: food.find(f => f.id === data.feedId)?.name || '',
          feedType: food.find(f => f.id === data.feedId)?.type || '',
          unit: food.find(f => f.id === data.feedId)?.unit || 'kg',
          createdAt: new Date().toISOString(),
        };
        setUsage(prev => [newUsage, ...prev]);
        setTotal(prev => prev + 1);
        showMessage('success', 'Feed usage recorded successfully');
      }
      setIsFormOpen(false);
      setEditingUsage(null);
    } catch (error) {
      console.error('Error saving feed usage record:', error);
      showMessage('error', 'Failed to save feed usage record');
    }
  };

  const handleEdit = (usageRecord: FeedUsage) => {
    setEditingUsage(usageRecord);
    setIsFormOpen(true);
  };

  const handleDelete = (usageRecord: FeedUsage) => {
    setDeleteConfirm({ isOpen: true, usage: usageRecord });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.usage) return;
    
    try {
      await deleteFeedUsage(deleteConfirm.usage.id);
      setUsage(prev => prev.filter(usageRecord => usageRecord.id !== deleteConfirm.usage!.id));
      setTotal(prev => prev - 1);
      showMessage('success', 'Feed usage record deleted successfully');
    } catch (error) {
      console.error('Error deleting feed usage record:', error);
      showMessage('error', 'Failed to delete feed usage record');
    } finally {
      setDeleteConfirm({ isOpen: false, usage: null });
    }
  };

  const handleSelect = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(usage.map(usageRecord => usageRecord.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDeleteFeedUsage(selectedIds);
      setUsage(prev => prev.filter(usageRecord => !selectedIds.includes(usageRecord.id)));
      setTotal(prev => prev - selectedIds.length);
      setSelectedIds([]);
      showMessage('success', `${selectedIds.length} feed usage record(s) deleted successfully`);
    } catch (error) {
      console.error('Error bulk deleting feed usage records:', error);
      showMessage('error', 'Failed to delete feed usage records');
    } finally {
      setBulkDeleteConfirm({ isOpen: false, count: 0 });
    }
  };

  // Calculate summary statistics
  const totalUsageRecords = usage.length;
  const thisWeekUsage = usage.filter(record => {
    const recordDate = new Date(record.date);
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return recordDate >= oneWeekAgo;
  }).length;
  const totalQuantityUsed = usage.reduce((sum, record) => sum + record.quantityUsed, 0);
  const uniqueShedsUsed = new Set(usage.map(record => record.shedId)).size;

  return (
    <div className="space-y-0">
      {/* Dark Header Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bars3Icon className="w-6 h-6 text-white mr-3" />
            <h1 className="text-xl font-semibold text-white">Feed Usage Log</h1>
          </div>
          <button
            onClick={() => {
              setEditingUsage(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Record Usage
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Usage Records */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Usage Records</p>
                <p className="text-2xl font-bold text-gray-900">{totalUsageRecords}</p>
              </div>
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                <ChartBarIcon className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </div>

          {/* This Week Usage */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Week Usage</p>
                <p className="text-2xl font-bold text-gray-900">{thisWeekUsage}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <ClockIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Total Quantity Used */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Quantity Used</p>
                <p className="text-2xl font-bold text-gray-900">{totalQuantityUsed.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CubeIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* Active Sheds */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Sheds</p>
                <p className="text-2xl font-bold text-gray-900">{uniqueShedsUsed}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <BuildingOfficeIcon className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Search */}
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search usage
            </label>
            <input
              type="text"
              id="search"
              value={filters.q || ''}
              onChange={(e) => handleFiltersChange({ q: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              placeholder="Search by shed, feed, or notes..."
            />
          </div>

          {/* Shed Filter */}
          <div>
            <label htmlFor="shedId" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by shed
            </label>
            <select
              id="shedId"
              value={filters.shedId || ''}
              onChange={(e) => handleFiltersChange({ shedId: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Sheds</option>
              {sheds.map(shed => (
                <option key={shed.id} value={shed.id}>
                  {shed.name}
                </option>
              ))}
            </select>
          </div>

          {/* Feed Filter */}
          <div>
            <label htmlFor="feedId" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by feed
            </label>
            <select
              id="feedId"
              value={filters.feedId || ''}
              onChange={(e) => handleFiltersChange({ feedId: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Feeds</option>
              {food.map(feed => (
                <option key={feed.id} value={feed.id}>
                  {feed.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label htmlFor="sortBy" className="block text-sm font-medium text-gray-700 mb-1">
              Sort by
            </label>
            <select
              id="sortBy"
              value={filters.sortBy || 'createdAt'}
              onChange={(e) => handleFiltersChange({ sortBy: e.target.value as any })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="date">Date</option>
              <option value="shedName">Shed</option>
              <option value="feedName">Feed</option>
              <option value="quantityUsed">Quantity</option>
              <option value="createdAt">Created Date</option>
            </select>
          </div>

          {/* Sort Order */}
          <div>
            <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700 mb-1">
              Order
            </label>
            <select
              id="sortOrder"
              value={filters.sortOrder || 'desc'}
              onChange={(e) => handleFiltersChange({ sortOrder: e.target.value as 'asc' | 'desc' })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {selectedIds.length > 0 && (
        <div className="bg-white px-6 py-3 border-b border-gray-200">
          <button
            onClick={() => setBulkDeleteConfirm({ isOpen: true, count: selectedIds.length })}
            className="inline-flex items-center px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            <TrashIcon className="w-4 h-4 mr-2" />
            Delete Selected ({selectedIds.length})
          </button>
        </div>
      )}

      {/* Content */}
      <div className="bg-white">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <input
                        type="checkbox"
                        checked={selectedIds.length === usage.length && usage.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Shed
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Feed Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity Used
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {usage.map((usageRecord) => (
                    <tr key={usageRecord.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(usageRecord.id)}
                          onChange={(e) => handleSelect(usageRecord.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(usageRecord.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <BuildingOfficeIcon className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{usageRecord.shedName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{usageRecord.feedName}</div>
                        <div className="text-sm text-gray-500">{usageRecord.feedType}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <CubeIcon className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">
                            {usageRecord.quantityUsed} {usageRecord.unit}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {usageRecord.notes || 'No notes'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(usageRecord)}
                            className="text-teal-600 hover:text-teal-900"
                            title="Edit Usage Record"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(usageRecord)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Usage Record"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4 px-6 py-4">
              {usage.map((usageRecord) => (
                <div key={usageRecord.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(usageRecord.id)}
                          onChange={(e) => handleSelect(usageRecord.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                        <h3 className="text-lg font-medium text-gray-900">{usageRecord.feedName}</h3>
                      </div>
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <CalendarIcon className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">Date:</span> {formatDate(usageRecord.date)}
                        </div>
                        <div className="flex items-center space-x-2">
                          <BuildingOfficeIcon className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">Shed:</span> {usageRecord.shedName}
                        </div>
                        <div>
                          <span className="font-medium">Type:</span> {usageRecord.feedType}
                        </div>
                        <div className="flex items-center space-x-2">
                          <CubeIcon className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">Quantity:</span> {usageRecord.quantityUsed} {usageRecord.unit}
                        </div>
                        {usageRecord.notes && (
                          <div>
                            <span className="font-medium">Notes:</span> {usageRecord.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(usageRecord)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                        title="Edit Usage Record"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(usageRecord)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Usage Record"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, total)} of {total} results
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`px-3 py-2 text-sm font-medium rounded-md ${
                    pageNum === page
                      ? 'bg-teal-600 text-white'
                      : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                disabled={page === totalPages}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      {message && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
          message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, usage: null })}
        onConfirm={confirmDelete}
        title="Delete Feed Usage Record"
        message={`Are you sure you want to delete this feed usage record? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={() => setBulkDeleteConfirm({ isOpen: false, count: 0 })}
        onConfirm={handleBulkDelete}
        title="Delete Feed Usage Records"
        message={`Are you sure you want to delete ${bulkDeleteConfirm.count} feed usage record(s)? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />

      {/* Feed Usage Form Modal */}
      <FeedUsageForm
        usage={editingUsage}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingUsage(null);
        }}
        onSubmit={handleSave}
        isLoading={false}
        food={food}
        sheds={sheds}
      />
    </div>
  );
}
