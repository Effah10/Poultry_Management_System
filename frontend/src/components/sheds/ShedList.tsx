'use client';

import { useState, useEffect } from 'react';
import { Shed, CreateShedData, ShedFilters, ShedListResponse } from '@/types/shed';
import { 
  listSheds, 
  createShed, 
  updateShed, 
  deleteShed, 
  bulkDeleteSheds 
} from '../../lib/api/sheds';
import { 
  listLivestockAssignments,
  listDeathRecords,
  listTransferRecords,
  createLivestockAssignment
} from '../../lib/api/livestock-assignments';
import { LivestockAssignment, DeathRecord, TransferRecord, CreateLivestockAssignmentData } from '../../types/livestock-assignment';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  UsersIcon,
  DocumentArrowDownIcon,
  PrinterIcon,
  Bars3Icon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import { getShedSummaryCounts } from '../../lib/utils/shed-calculations';
import { generatePDF } from '../../lib/utils/pdf-generation';
import ShedForm from './ShedForm';
import ConfirmModal from '../common/ConfirmModal';
import LivestockAssignmentModal from './LivestockAssignmentModal';

interface ShedListProps {
  initialData: ShedListResponse;
}

export default function ShedList({ initialData }: ShedListProps) {
  const [sheds, setSheds] = useState<Shed[]>(initialData.data);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(initialData.page);
  const [pageSize] = useState(initialData.pageSize);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [filters, setFilters] = useState<ShedFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingShed, setEditingShed] = useState<Shed | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    shed: Shed | null;
  }>({ isOpen: false, shed: null });
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState<{
    isOpen: boolean;
    count: number;
  }>({ isOpen: false, count: 0 });
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  
  // New state for livestock data
  const [assignments, setAssignments] = useState<LivestockAssignment[]>([]);
  const [deathRecords, setDeathRecords] = useState<DeathRecord[]>([]);
  const [transferRecords, setTransferRecords] = useState<TransferRecord[]>([]);
  const [assignmentModal, setAssignmentModal] = useState<{
    isOpen: boolean;
    shed: Shed | null;
  }>({ isOpen: false, shed: null });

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

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const loadSheds = async () => {
    setIsLoading(true);
    try {
      const response = await listSheds(filters);
      setSheds(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error loading sheds:', error);
      showMessage('error', 'Failed to load sheds');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSheds();
  }, [filters]);

  // Load livestock data
  const loadLivestockData = async () => {
    try {
      const [assignmentsData, deathData, transferData] = await Promise.all([
        listLivestockAssignments(),
        listDeathRecords(),
        listTransferRecords()
      ]);
      setAssignments(assignmentsData);
      setDeathRecords(deathData);
      setTransferRecords(transferData);
    } catch (error) {
      console.error('Error loading livestock data:', error);
    }
  };

  useEffect(() => {
    loadLivestockData();
    
    // Listen for data changes from other components
    const handleShedDataChanged = () => {
      loadLivestockData();
    };
    
    window.addEventListener('shedDataChanged', handleShedDataChanged);
    
    return () => {
      window.removeEventListener('shedDataChanged', handleShedDataChanged);
    };
  }, []);

  // Calculate updated shed counts with all data
  const getUpdatedShedCounts = () => {
    return getShedSummaryCounts(sheds, assignments, deathRecords, transferRecords);
  };

  // Helper functions to get current counts for display
  const getShedLivestockCount = (shedId: string) => {
    const updatedSheds = getUpdatedShedCounts();
    const shed = updatedSheds.find(s => s.id === shedId);
    return shed?.currentLivestock || 0;
  };

  const getShedDeathCount = (shedId: string) => {
    const updatedSheds = getUpdatedShedCounts();
    const shed = updatedSheds.find(s => s.id === shedId);
    return shed?.deadCount || 0;
  };

  const getShedTransferOutCount = (shedId: string) => {
    const updatedSheds = getUpdatedShedCounts();
    const shed = updatedSheds.find(s => s.id === shedId);
    return shed?.transferredOut || 0;
  };

  const handleAssignLivestock = (shed: Shed) => {
    setAssignmentModal({ isOpen: true, shed });
  };

  const handleAssignmentSubmit = async (data: CreateLivestockAssignmentData) => {
    try {
      await createLivestockAssignment(data);
      showMessage('success', 'Livestock assigned successfully');
      loadLivestockData(); // Reload data to update counts
      
      // Notify other components that data has changed
      window.dispatchEvent(new CustomEvent('shedDataChanged'));
    } catch (error) {
      console.error('Error assigning livestock:', error);
      showMessage('error', 'Failed to assign livestock');
    }
  };

  const handleEdit = (shed: Shed) => {
    setEditingShed(shed);
    setIsFormOpen(true);
  };

  const handleDelete = (shed: Shed) => {
    setDeleteConfirm({ isOpen: true, shed });
  };

  const handleSave = async (data: CreateShedData) => {
    try {
      if (editingShed) {
        await updateShed(editingShed.id, data);
        showMessage('success', 'Shed updated successfully');
      } else {
        await createShed(data);
        showMessage('success', 'Shed created successfully');
      }
      loadSheds();
    } catch (error) {
      console.error('Error saving shed:', error);
      showMessage('error', 'Failed to save shed');
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.shed) return;
    
    try {
      await deleteShed(deleteConfirm.shed.id);
      showMessage('success', 'Shed deleted successfully');
      loadSheds();
    } catch (error) {
      console.error('Error deleting shed:', error);
      showMessage('error', 'Failed to delete shed');
    } finally {
      setDeleteConfirm({ isOpen: false, shed: null });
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
      setSelectedIds(sheds.map(shed => shed.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = () => {
    setBulkDeleteConfirm({ isOpen: true, count: selectedIds.length });
  };

  const confirmBulkDelete = async () => {
    try {
      await bulkDeleteSheds(selectedIds);
      showMessage('success', `${selectedIds.length} shed records deleted successfully`);
      setSelectedIds([]);
      loadSheds();
    } catch (error) {
      console.error('Error bulk deleting sheds:', error);
      showMessage('error', 'Failed to delete sheds');
    } finally {
      setBulkDeleteConfirm({ isOpen: false, count: 0 });
    }
  };

  const handleFilterChange = (newFilters: Partial<ShedFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Capacity', 'Location', 'Assigned Livestock', 'Description', 'Created At'];
    const csvData = sheds.map(shed => [
      `"${shed.name}"`,
      `"${shed.capacity}"`,
      `"${shed.location}"`,
      `"${shed.assignedLivestockCount}"`,
      `"${shed.description || ''}"`,
      `"${new Date(shed.createdAt).toLocaleDateString()}"`
    ]);

    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sheds-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handlePrintPDF = async () => {
    try {
      // Get the main content container
      const contentElement = document.getElementById('sheds-content');
      if (!contentElement) {
        throw new Error('Content element not found');
      }

      await generatePDF({
        element: contentElement,
        filename: `sheds-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Sheds Management Report'
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      showMessage('error', 'Failed to generate PDF');
    }
  };

  return (
    <div id="sheds-content" className="space-y-0">
      {/* Dark Header Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bars3Icon className="w-6 h-6 text-white mr-3" />
            <h1 className="text-xl font-semibold text-white">Sheds Management</h1>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Sheds */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sheds</p>
                <p className="text-2xl font-bold text-gray-900">{total}</p>
              </div>
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                <BuildingOfficeIcon className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </div>

          {/* Total Capacity */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Capacity</p>
                <p className="text-2xl font-bold text-gray-900">
                  {sheds.reduce((sum, shed) => sum + shed.capacity, 0).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <UsersIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* Current Livestock */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Livestock</p>
                <p className="text-2xl font-bold text-gray-900">
                  {getUpdatedShedCounts().reduce((sum, shed) => sum + (shed.currentLivestock || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <UsersIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Available Capacity */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Available Capacity</p>
                <p className="text-2xl font-bold text-gray-900">
                  {getUpdatedShedCounts().reduce((sum, shed) => sum + (shed.availableCapacity || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <MapPinIcon className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex space-x-3">
            <button
              onClick={() => {
                setEditingShed(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add New Shed
            </button>
            
            {selectedIds.length > 0 && (
              <button
                onClick={handleBulkDelete}
                className="inline-flex items-center px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <TrashIcon className="w-4 h-4 mr-2" />
                Delete Selected ({selectedIds.length})
              </button>
            )}
          </div>
          
          <div className="flex space-x-3">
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

      {/* Filters */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              id="search"
              value={filters.q || ''}
              onChange={(e) => handleFilterChange({ q: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              placeholder="Search sheds..."
            />
          </div>
          
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              id="location"
              value={filters.location || ''}
              onChange={(e) => handleFilterChange({ location: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              placeholder="Filter by location"
            />
          </div>
          
          <div>
            <label htmlFor="sortBy" className="block text-sm font-medium text-gray-700 mb-1">
              Sort By
            </label>
            <select
              id="sortBy"
              value={filters.sortBy || 'createdAt'}
              onChange={(e) => handleFilterChange({ sortBy: e.target.value as any })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="name">Name</option>
              <option value="capacity">Capacity</option>
              <option value="location">Location</option>
              <option value="assignedLivestockCount">Assigned Livestock</option>
              <option value="createdAt">Created Date</option>
            </select>
          </div>
          
          <div>
            <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700 mb-1">
              Order
            </label>
            <select
              id="sortOrder"
              value={filters.sortOrder || 'desc'}
              onChange={(e) => handleFilterChange({ sortOrder: e.target.value as 'asc' | 'desc' })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div id="sheds-content" className="bg-white">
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
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedIds.length === sheds.length && sheds.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Shed Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Capacity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Current Livestock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dead Count
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Transferred Out
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Available
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sheds.map((shed) => (
                    <tr key={shed.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(shed.id)}
                          onChange={(e) => handleSelect(shed.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{shed.name}</div>
                          {shed.description && (
                            <div className="text-sm text-gray-500">{shed.description}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {shed.capacity.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {shed.location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getShedLivestockCount(shed.id).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getShedDeathCount(shed.id).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getShedTransferOutCount(shed.id).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(shed.capacity - getShedLivestockCount(shed.id)).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleAssignLivestock(shed)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Assign Livestock"
                          >
                            <UsersIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(shed)}
                            className="text-teal-600 hover:text-teal-900"
                            title="Edit Shed"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(shed)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Shed"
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
              {sheds.map((shed) => (
                <div key={shed.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(shed.id)}
                          onChange={(e) => handleSelect(shed.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                        <h3 className="text-lg font-medium text-gray-900">{shed.name}</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Capacity:</span> {shed.capacity.toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Location:</span> {shed.location}
                        </div>
                        <div>
                          <span className="font-medium">Current Livestock:</span> {getShedLivestockCount(shed.id).toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Dead Count:</span> {getShedDeathCount(shed.id).toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Transferred Out:</span> {getShedTransferOutCount(shed.id).toLocaleString()}
                        </div>
                        <div>
                          <span className="font-medium">Available:</span> {(shed.capacity - getShedLivestockCount(shed.id)).toLocaleString()}
                        </div>
                      </div>
                      
                      {shed.description && (
                        <p className="text-sm text-gray-500 mt-2">
                          {shed.description}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleAssignLivestock(shed)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Assign Livestock"
                      >
                        <UsersIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(shed)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                        title="Edit Shed"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(shed)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Shed"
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
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`px-3 py-2 text-sm font-medium rounded-md ${
                    pageNum === page
                      ? 'bg-teal-600 text-white'
                      : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                onClick={() => handlePageChange(page + 1)}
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

      {/* Form Modal */}
      {isFormOpen && (
        <ShedForm
          shed={editingShed}
          onClose={() => {
            setIsFormOpen(false);
            setEditingShed(null);
          }}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, shed: null })}
        onConfirm={confirmDelete}
        title="Delete Shed"
        message={`Are you sure you want to delete shed "${deleteConfirm.shed?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={() => setBulkDeleteConfirm({ isOpen: false, count: 0 })}
        onConfirm={confirmBulkDelete}
        title="Delete Selected Sheds"
        message={`Are you sure you want to delete ${bulkDeleteConfirm.count} selected shed records? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />

      {/* Livestock Assignment Modal */}
      <LivestockAssignmentModal
        shed={assignmentModal.shed}
        onClose={() => setAssignmentModal({ isOpen: false, shed: null })}
        onAssign={handleAssignmentSubmit}
      />
    </div>
  );
}
