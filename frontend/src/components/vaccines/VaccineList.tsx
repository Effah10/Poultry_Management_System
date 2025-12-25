'use client';

import { useState, useEffect } from 'react';
import { Vaccine, VaccineFilters, VaccineListResponse } from '../../types/vaccine';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  DocumentArrowDownIcon,
  PrinterIcon,
  ChevronDownIcon,
  Bars3Icon,
  ExclamationTriangleIcon,
  ClockIcon,
  CubeIcon,
  TruckIcon
} from '@heroicons/react/24/outline';
import { ArrowPathIcon } from '@heroicons/react/24/solid';
import { 
  listVaccines, 
  deleteVaccine, 
  bulkDeleteVaccines 
} from '../../lib/api/vaccines';
import { formatDate } from '../../lib/utils/date';
import VaccineForm from './VaccineForm';
import ConfirmModal from '../common/ConfirmModal';

import { generatePDF, generateVaccinesPDF, VaccinePDFData } from '../../lib/utils/pdf-generation';
interface VaccineListProps {
  initialData: VaccineListResponse;
}

export default function VaccineList({ initialData }: VaccineListProps) {
  const [vaccines, setVaccines] = useState<Vaccine[]>(initialData.data);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(initialData.page);
  const [pageSize] = useState(initialData.pageSize);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [filters, setFilters] = useState<VaccineFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVaccine, setEditingVaccine] = useState<Vaccine | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    vaccine: Vaccine | null;
  }>({ isOpen: false, vaccine: null });
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState<{
    isOpen: boolean;
    count: number;
  }>({ isOpen: false, count: 0 });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const loadVaccines = async () => {
    setIsLoading(true);
    try {
      const response = await listVaccines(filters);
      setVaccines(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error loading vaccines:', error);
      showMessage('error', 'Failed to load vaccines');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVaccines();
  }, [filters]);

  // Click outside to close export dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.export-dropdown')) {
        setIsExportDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFiltersChange = (newFilters: Partial<VaccineFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleSave = async (data: any) => {
    try {
      if (editingVaccine) {
        // Update existing vaccine
        const updatedVaccine = { ...editingVaccine, ...data };
        setVaccines(prev => prev.map(vaccine =>
          vaccine.id === editingVaccine.id ? updatedVaccine : vaccine
        ));
        showMessage('success', 'Vaccine updated successfully');
      } else {
        // Create new vaccine
        const newVaccine = {
          id: `vaccine-${Date.now()}`,
          ...data,
          createdAt: new Date().toISOString(),
        };
        setVaccines(prev => [newVaccine, ...prev]);
        setTotal(prev => prev + 1);
        showMessage('success', 'Vaccine added successfully');
      }
      setIsFormOpen(false);
      setEditingVaccine(null);
    } catch (error) {
      console.error('Error saving vaccine:', error);
      showMessage('error', 'Failed to save vaccine');
    }
  };

  const handleEdit = (vaccine: Vaccine) => {
    setEditingVaccine(vaccine);
    setIsFormOpen(true);
  };

  const handleDelete = (vaccine: Vaccine) => {
    setDeleteConfirm({ isOpen: true, vaccine });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.vaccine) return;
    
    try {
      await deleteVaccine(deleteConfirm.vaccine.id);
      setVaccines(prev => prev.filter(vaccine => vaccine.id !== deleteConfirm.vaccine!.id));
      setTotal(prev => prev - 1);
      showMessage('success', 'Vaccine deleted successfully');
    } catch (error) {
      console.error('Error deleting vaccine:', error);
      showMessage('error', 'Failed to delete vaccine');
    } finally {
      setDeleteConfirm({ isOpen: false, vaccine: null });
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
      setSelectedIds(vaccines.map(vaccine => vaccine.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDeleteVaccines(selectedIds);
      setVaccines(prev => prev.filter(vaccine => !selectedIds.includes(vaccine.id)));
      setTotal(prev => prev - selectedIds.length);
      setSelectedIds([]);
      showMessage('success', `${selectedIds.length} vaccine(s) deleted successfully`);
    } catch (error) {
      console.error('Error bulk deleting vaccines:', error);
      showMessage('error', 'Failed to delete vaccines');
    } finally {
      setBulkDeleteConfirm({ isOpen: false, count: 0 });
    }
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Type', 'Quantity', 'Expiry Date', 'Supplier', 'Batch Number', 'Notes'];
    const csvData = vaccines.map(vaccine => [
      vaccine.name,
      vaccine.type,
      vaccine.quantity.toString(),
      formatDate(vaccine.expiryDate),
      vaccine.supplier,
      vaccine.batchNumber || '',
      vaccine.notes || ''
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `vaccines-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handlePrintPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      
      // Calculate statistics
      const totalVaccines = vaccines.length;
      const lowStockCount = vaccines.filter(vaccine => vaccine.quantity < 10).length;
      const expiredCount = vaccines.filter(vaccine => new Date(vaccine.expiryDate) < new Date()).length;
      const nearExpiryCount = vaccines.filter(vaccine => {
        const expiryDate = new Date(vaccine.expiryDate);
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
        return expiryDate <= thirtyDaysFromNow && expiryDate > new Date();
      }).length;
      const recentlyAddedCount = vaccines.filter(vaccine => {
        const createdDate = new Date(vaccine.createdAt);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return createdDate >= sevenDaysAgo;
      }).length;

      // Prepare data for enhanced PDF
      const pdfData: VaccinePDFData = {
        vaccines,
        totalVaccines,
        lowStockCount,
        expiredCount,
        nearExpiryCount,
        recentlyAddedCount
      };

      // Generate enhanced PDF
      await generateVaccinesPDF(pdfData);
      
      showMessage('success', 'PDF report generated successfully');
    } catch (error) {
      console.error('Error generating PDF:', error);
      showMessage('error', 'Failed to generate PDF');
    } finally {
      setIsGeneratingPDF(false);
    }
  };
  // Calculate summary statistics
  const totalVaccines = vaccines.length;
  const lowStockCount = vaccines.filter(vaccine => vaccine.quantity < 10).length;
  const expiredCount = vaccines.filter(vaccine => new Date(vaccine.expiryDate) < new Date()).length;
  const nearExpiryCount = vaccines.filter(vaccine => {
    const expiryDate = new Date(vaccine.expiryDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiryDate <= thirtyDaysFromNow && expiryDate > new Date();
  }).length;
  const recentlyAddedCount = vaccines.filter(vaccine => {
    const createdDate = new Date(vaccine.createdAt);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return createdDate >= sevenDaysAgo;
  }).length;

  return (
    <div id="vaccinelist-content" className="space-y-0">
      {/* Dark Header Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bars3Icon className="w-6 h-6 text-white mr-3" />
            <h1 className="text-xl font-semibold text-white">Vaccines Inventory</h1>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Vaccines */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Vaccines</p>
                <p className="text-2xl font-bold text-gray-900">{totalVaccines}</p>
              </div>
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                <CubeIcon className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Low Stock Alerts</p>
                <p className="text-2xl font-bold text-gray-900">{lowStockCount}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          {/* Expired / Near Expiry */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Expired / Near Expiry</p>
                <p className="text-2xl font-bold text-gray-900">{expiredCount + nearExpiryCount}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <ClockIcon className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Recently Added */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Recently Added</p>
                <p className="text-2xl font-bold text-gray-900">{recentlyAddedCount}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <TruckIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons Section */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex space-x-3">
            <button
              onClick={() => {
                setEditingVaccine(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add New Vaccine
            </button>
            
            {selectedIds.length > 0 && (
              <button
                onClick={() => setBulkDeleteConfirm({ isOpen: true, count: selectedIds.length })}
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
                      disabled={isGeneratingPDF}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isGeneratingPDF ? (
                        <ArrowPathIcon className="w-4 h-4 mr-3 animate-spin" />
                      ) : (
                        <PrinterIcon className="w-4 h-4 mr-3" />
                      )}
                      {isGeneratingPDF ? 'Generating PDF...' : 'Print PDF'}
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

      {/* Filters Section */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search vaccines
            </label>
            <input
              type="text"
              id="search"
              value={filters.q || ''}
              onChange={(e) => handleFiltersChange({ q: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              placeholder="Search by name, supplier, or batch number..."
            />
          </div>

          {/* Type Filter */}
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by type
            </label>
            <select
              id="type"
              value={filters.type || ''}
              onChange={(e) => handleFiltersChange({ type: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Types</option>
              <option value="Live">Live</option>
              <option value="Inactivated">Inactivated</option>
              <option value="Recombinant">Recombinant</option>
              <option value="Toxoid">Toxoid</option>
              <option value="Other">Other</option>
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
              <option value="name">Name</option>
              <option value="type">Type</option>
              <option value="quantity">Quantity</option>
              <option value="expiryDate">Expiry Date</option>
              <option value="supplier">Supplier</option>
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
                        checked={selectedIds.length === vaccines.length && vaccines.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vaccine Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Expiry Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supplier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {vaccines.map((vaccine) => (
                    <tr key={vaccine.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(vaccine.id)}
                          onChange={(e) => handleSelect(vaccine.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{vaccine.name}</div>
                        {vaccine.batchNumber && (
                          <div className="text-sm text-gray-500">Batch: {vaccine.batchNumber}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          vaccine.type === 'Live' ? 'bg-green-100 text-green-800' :
                          vaccine.type === 'Inactivated' ? 'bg-blue-100 text-blue-800' :
                          vaccine.type === 'Recombinant' ? 'bg-purple-100 text-purple-800' :
                          vaccine.type === 'Toxoid' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {vaccine.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {vaccine.quantity}
                          {vaccine.quantity < 10 && (
                            <span className="ml-1 text-red-600 text-xs">(Low Stock)</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDate(vaccine.expiryDate)}
                          {new Date(vaccine.expiryDate) < new Date() && (
                            <span className="ml-1 text-red-600 text-xs">(Expired)</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {vaccine.supplier}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(vaccine)}
                            className="text-teal-600 hover:text-teal-900"
                            title="Edit Vaccine"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(vaccine)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Vaccine"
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
              {vaccines.map((vaccine) => (
                <div key={vaccine.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(vaccine.id)}
                          onChange={(e) => handleSelect(vaccine.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                        <h3 className="text-lg font-medium text-gray-900">{vaccine.name}</h3>
                      </div>
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Type:</span>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            vaccine.type === 'Live' ? 'bg-green-100 text-green-800' :
                            vaccine.type === 'Inactivated' ? 'bg-blue-100 text-blue-800' :
                            vaccine.type === 'Recombinant' ? 'bg-purple-100 text-purple-800' :
                            vaccine.type === 'Toxoid' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {vaccine.type}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">Quantity:</span> {vaccine.quantity}
                          {vaccine.quantity < 10 && (
                            <span className="ml-1 text-red-600 text-xs">(Low Stock)</span>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">Expiry:</span> {formatDate(vaccine.expiryDate)}
                          {new Date(vaccine.expiryDate) < new Date() && (
                            <span className="ml-1 text-red-600 text-xs">(Expired)</span>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">Supplier:</span> {vaccine.supplier}
                        </div>
                        {vaccine.batchNumber && (
                          <div>
                            <span className="font-medium">Batch:</span> {vaccine.batchNumber}
                          </div>
                        )}
                        {vaccine.notes && (
                          <div>
                            <span className="font-medium">Notes:</span> {vaccine.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(vaccine)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                        title="Edit Vaccine"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(vaccine)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Vaccine"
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
        onClose={() => setDeleteConfirm({ isOpen: false, vaccine: null })}
        onConfirm={confirmDelete}
        title="Delete Vaccine"
        message={`Are you sure you want to delete "${deleteConfirm.vaccine?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={() => setBulkDeleteConfirm({ isOpen: false, count: 0 })}
        onConfirm={handleBulkDelete}
        title="Delete Vaccines"
        message={`Are you sure you want to delete ${bulkDeleteConfirm.count} vaccine(s)? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />

      {/* Vaccine Form Modal */}
      <VaccineForm
        vaccine={editingVaccine}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingVaccine(null);
        }}
        onSubmit={handleSave}
        isLoading={false}
      />
    </div>
  );
}
