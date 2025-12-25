'use client';

import { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  DocumentArrowDownIcon,
  TrashIcon,
  PencilIcon,
  Bars3Icon,
  QuestionMarkCircleIcon,
  PrinterIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import { Livestock, LivestockFilters, LivestockListResponse } from '../../types/livestock';
import { 
  listLivestock, 
  deleteLivestock, 
  bulkDeleteLivestock 
} from '../../lib/api/livestock';
import { formatDate } from '../../lib/utils/date';
import { generatePDF } from '../../lib/utils/pdf-generation';
import LivestockCard from './LivestockCard';
import LivestockForm from './LivestockForm';
import Filters from './Filters';
import ConfirmModal from '../common/ConfirmModal';

interface LivestockListProps {
  initialData: LivestockListResponse;
}

export default function LivestockList({ initialData }: LivestockListProps) {
  const [livestock, setLivestock] = useState<Livestock[]>(initialData.data);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(initialData.page);
  const [pageSize] = useState(initialData.pageSize);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [filters, setFilters] = useState<LivestockFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'arrivalDate',
    sortOrder: 'desc',
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLivestock, setEditingLivestock] = useState<Livestock | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    livestock: Livestock | null;
  }>({ isOpen: false, livestock: null });
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState<{
    isOpen: boolean;
    count: number;
  }>({ isOpen: false, count: 0 });
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isExportDropdownOpen) {
        const target = event.target as HTMLElement;
        if (!target.closest('.export-dropdown')) {
          setIsExportDropdownOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExportDropdownOpen]);

  // Extract unique values for filters
  const breeds = Array.from(new Set(livestock.map(item => item.breed)));
  const sheds = Array.from(new Set(livestock.map(item => item.shedId).filter(Boolean)));

  // Fetch data when filters change
  const fetchData = async (newFilters: LivestockFilters) => {
    setIsLoading(true);
    try {
      const response = await listLivestock(newFilters);
      setLivestock(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error fetching livestock:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch livestock data';
      showMessage('error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Note: We don't need a useEffect for filters since filter changes
  // are handled by the handler functions (handleFiltersChange, handleSearch, etc.)
  // which explicitly call fetchData

  // Show message helper
  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  // Handle filter changes
  const handleFiltersChange = (newFilters: Partial<LivestockFilters>) => {
    const updatedFilters = { ...filters, ...newFilters, page: 1 };
    setFilters(updatedFilters);
  };

  // Handle search
  const handleSearch = () => {
    fetchData(filters);
  };

  // Handle clear filters
  const handleClearFilters = () => {
    const clearedFilters: LivestockFilters = {
      page: 1,
      pageSize: 10,
      sortBy: 'arrivalDate',
      sortOrder: 'desc',
    };
    setFilters(clearedFilters);
    fetchData(clearedFilters);
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    const newFilters = { ...filters, page: newPage };
    setFilters(newFilters);
    fetchData(newFilters);
  };

  // Handle form success
  const handleFormSuccess = () => {
    fetchData(filters);
    showMessage('success', editingLivestock ? 'Livestock updated successfully' : 'Livestock added successfully');
    
    // Dispatch notification event for new livestock
    if (!editingLivestock) {
      window.dispatchEvent(new CustomEvent('livestockAdded'));
    }
  };

  // Handle edit
  const handleEdit = (livestock: Livestock) => {
    setEditingLivestock(livestock);
    setIsFormOpen(true);
  };

  // Handle delete
  const handleDelete = (livestock: Livestock) => {
    setDeleteConfirm({ isOpen: true, livestock });
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!deleteConfirm.livestock) return;
    
    try {
      await deleteLivestock(deleteConfirm.livestock.id);
      await fetchData(filters);
      showMessage('success', 'Livestock deleted successfully');
    } catch (error) {
      console.error('Error deleting livestock:', error);
      showMessage('error', 'Failed to delete livestock');
    } finally {
      setDeleteConfirm({ isOpen: false, livestock: null });
    }
  };

  // Handle bulk select
  const handleSelect = (id: string, selected: boolean) => {
    if (selected) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    }
  };

  // Handle select all
  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedIds(livestock.map(item => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  // Handle bulk delete
  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setBulkDeleteConfirm({ isOpen: true, count: selectedIds.length });
  };

  // Confirm bulk delete
  const confirmBulkDelete = async () => {
    try {
      await bulkDeleteLivestock(selectedIds);
      setSelectedIds([]);
      await fetchData(filters);
      showMessage('success', `${selectedIds.length} livestock records deleted successfully`);
    } catch (error) {
      console.error('Error bulk deleting livestock:', error);
      showMessage('error', 'Failed to delete selected livestock');
    } finally {
      setBulkDeleteConfirm({ isOpen: false, count: 0 });
    }
  };

  // Handle export CSV
  const handleExportCSV = () => {
    const headers = ['Tag', 'Breed', 'Age (weeks)', 'Count', 'Shed', 'Health Status', 'Arrival Date', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...livestock.map(item => [
        `"${item.tag}"`,
        `"${item.breed}"`,
        item.ageWeeks,
        item.count,
        `"${item.shedName || 'N/A'}"`,
        `"${item.healthStatus}"`,
        `"${formatDate(item.arrivalDate)}"`,
        `"${item.notes || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `livestock-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Handle PDF generation
  const handlePrintPDF = async () => {
    try {
      // Get the main content container
      const contentElement = document.getElementById('livestock-content');
      if (!contentElement) {
        throw new Error('Content element not found');
      }

      await generatePDF({
        element: contentElement,
        filename: `livestock-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Livestock Report'
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      showMessage('error', 'Failed to generate PDF');
    }
  };

  return (
    <div id="livestock-content" className="space-y-0">
      {/* Message */}
      {message && (
        <div className={`p-4 rounded-md ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Dark Header Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bars3Icon className="w-6 h-6 text-white mr-3" />
            <h1 className="text-xl font-semibold text-white">Livestocks List</h1>
          </div>
        </div>
      </div>

      {/* Action Buttons Section */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex space-x-3">
            <button
              onClick={() => {
                setEditingLivestock(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add New Livestock
            </button>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={() => {
                // Placeholder for information action
                console.log('Information clicked');
              }}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              <QuestionMarkCircleIcon className="w-4 h-4 mr-2" />
              Information
            </button>
            
            {/* Export Dropdown */}
            <div className="relative export-dropdown">
              <button
                onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsExportDropdownOpen(!isExportDropdownOpen);
                  }
                }}
                className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                aria-expanded={isExportDropdownOpen}
                aria-haspopup="true"
              >
                <DocumentArrowDownIcon className="w-4 h-4 mr-2" />
                Export
                <ChevronDownIcon className="w-4 h-4 ml-2" />
              </button>
              
              {isExportDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        handlePrintPDF();
                        setIsExportDropdownOpen(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <PrinterIcon className="w-4 h-4 mr-3" />
                      Print PDF
                    </button>
                    <button
                      onClick={() => {
                        handleExportCSV();
                        setIsExportDropdownOpen(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <DocumentArrowDownIcon className="w-4 h-4 mr-3" />
                      Export CSV
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Actions (when items are selected) */}
      {selectedIds.length > 0 && (
        <div className="bg-yellow-50 px-6 py-3 border-b border-yellow-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-yellow-800">
              {selectedIds.length} item(s) selected
            </span>
            <button
              onClick={handleBulkDelete}
              className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <TrashIcon className="w-4 h-4 mr-1" />
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="px-6 py-4 bg-gray-50">
        <Filters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onSearch={handleSearch}
          onClear={handleClearFilters}
          breeds={breeds}
          sheds={sheds}
        />
      </div>

      {/* Results Summary */}
      <div className="px-6 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <p>
            Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, total)} of {total} results
          </p>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
        </div>
      )}

      {/* Livestock List */}
      {!isLoading && (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === livestock.length && livestock.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tag
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Breed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Age
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Shed
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Arrival Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {livestock.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={(e) => handleSelect(item.id, e.target.checked)}
                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.tag}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.breed}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.ageWeeks} weeks
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.shedName || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.healthStatus === 'Healthy' ? 'bg-green-100 text-green-800' :
                        item.healthStatus === 'Sick' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.healthStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(item.arrivalDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="text-teal-600 hover:text-teal-900"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="text-red-600 hover:text-red-900"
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
            {livestock.map((item) => (
              <LivestockCard
                key={item.id}
                livestock={item}
                onEdit={handleEdit}
                onDelete={handleDelete}
                isSelected={selectedIds.includes(item.id)}
                onSelect={handleSelect}
              />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-6 py-4">
          <div className="flex flex-1 justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Page <span className="font-medium">{page}</span> of{' '}
                <span className="font-medium">{totalPages}</span>
              </p>
            </div>
            <div>
              <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold ${
                      pageNum === page
                        ? 'z-10 bg-teal-600 text-white focus:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600'
                        : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && livestock.length === 0 && (
        <div className="text-center py-12 px-6 bg-white">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No livestock found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by adding a new livestock record.
          </p>
          <div className="mt-6">
            <button
              onClick={() => {
                setEditingLivestock(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add Livestock
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <LivestockForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingLivestock(null);
        }}
        onSuccess={handleFormSuccess}
        livestock={editingLivestock}
      />

      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, livestock: null })}
        onConfirm={confirmDelete}
        title="Delete Livestock"
        message={`Are you sure you want to delete livestock "${deleteConfirm.livestock?.tag}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <ConfirmModal
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={() => setBulkDeleteConfirm({ isOpen: false, count: 0 })}
        onConfirm={confirmBulkDelete}
        title="Delete Selected Livestock"
        message={`Are you sure you want to delete ${bulkDeleteConfirm.count} selected livestock records? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />
    </div>
  );
}
