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
import { Purchase, PurchaseFilters, PurchaseListResponse } from '../../types/purchase';
import { 
  listPurchases, 
  deletePurchase, 
  bulkDeletePurchases 
} from '../../lib/api/purchases';
import { formatDate } from '../../lib/utils/date';
import { generatePDF } from '../../lib/utils/pdf-generation';
import PurchasesForm from './PurchasesForm';
import ConfirmModal from '../common/ConfirmModal';
import InvoiceModal from './InvoiceModal';
import PurchaseAssignmentModal from './PurchaseAssignmentModal';

interface PurchasesListProps {
  initialData: PurchaseListResponse;
}

export default function PurchasesList({ initialData }: PurchasesListProps) {
  const [purchases, setPurchases] = useState<Purchase[]>(initialData.data);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(initialData.page);
  const [pageSize] = useState(initialData.pageSize);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [filters, setFilters] = useState<PurchaseFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'date',
    sortOrder: 'desc',
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    purchase: Purchase | null;
  }>({ isOpen: false, purchase: null });
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState<{
    isOpen: boolean;
    count: number;
  }>({ isOpen: false, count: 0 });
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [invoicePurchase, setInvoicePurchase] = useState<Purchase | null>(null);
  const [assignmentPurchase, setAssignmentPurchase] = useState<Purchase | null>(null);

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
  const categories = Array.from(new Set(purchases.map(item => item.category)));
  const suppliers = Array.from(new Set(purchases.map(item => item.supplier)));

  // Fetch data when filters change
  const fetchData = async (newFilters: PurchaseFilters) => {
    setIsLoading(true);
    try {
      const response = await listPurchases(newFilters);
      setPurchases(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error fetching purchases:', error);
      showMessage('error', 'Failed to fetch purchases data');
    } finally {
      setIsLoading(false);
    }
  };

  // Show message helper
  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  // Handle filter changes
  const handleFiltersChange = (newFilters: Partial<PurchaseFilters>) => {
    const updatedFilters = { ...filters, ...newFilters, page: 1 };
    setFilters(updatedFilters);
  };

  // Handle search
  const handleSearch = () => {
    fetchData(filters);
  };

  // Handle clear filters
  const handleClearFilters = () => {
    const clearedFilters: PurchaseFilters = {
      page: 1,
      pageSize: 10,
      sortBy: 'date',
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
    showMessage('success', editingPurchase ? 'Purchase updated successfully' : 'Purchase added successfully');
    
    // Dispatch notification event for new purchase
    if (!editingPurchase) {
      window.dispatchEvent(new CustomEvent('purchaseAdded'));
    }
  };

  // Handle edit
  const handleEdit = (purchase: Purchase) => {
    setEditingPurchase(purchase);
    setIsFormOpen(true);
  };

  // Handle delete
  const handleDelete = (purchase: Purchase) => {
    setDeleteConfirm({ isOpen: true, purchase });
  };

  const handleInvoice = (purchase: Purchase) => {
    setInvoicePurchase(purchase);
  };

  const handleAssignToShed = (purchase: Purchase) => {
    setAssignmentPurchase(purchase);
  };

  const handleAssignment = async (shedId: string, assignedQuantity: number, notes?: string) => {
    try {
      // Here you would implement the assignment logic
      // For now, we'll just show a success message
      showMessage('success', `Purchase assigned to shed successfully`);
      console.log('Assignment:', { purchaseId: assignmentPurchase?.id, shedId, assignedQuantity, notes });
    } catch (error) {
      console.error('Error assigning purchase:', error);
      showMessage('error', 'Failed to assign purchase to shed');
    }
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!deleteConfirm.purchase) return;
    
    try {
      await deletePurchase(deleteConfirm.purchase.id);
      await fetchData(filters);
      showMessage('success', 'Purchase deleted successfully');
    } catch (error) {
      console.error('Error deleting purchase:', error);
      showMessage('error', 'Failed to delete purchase');
    } finally {
      setDeleteConfirm({ isOpen: false, purchase: null });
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
      setSelectedIds(purchases.map(item => item.id));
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
      await bulkDeletePurchases(selectedIds);
      setSelectedIds([]);
      await fetchData(filters);
      showMessage('success', `${selectedIds.length} purchase records deleted successfully`);
    } catch (error) {
      console.error('Error bulk deleting purchases:', error);
      showMessage('error', 'Failed to delete selected purchases');
    } finally {
      setBulkDeleteConfirm({ isOpen: false, count: 0 });
    }
  };

  // Handle export CSV
  const handleExportCSV = () => {
    const headers = ['Item Name', 'Category', 'Supplier', 'Quantity', 'Unit Price', 'Total Cost', 'Date', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...purchases.map(item => [
        `"${item.itemName}"`,
        `"${item.category}"`,
        `"${item.supplier}"`,
        item.quantity,
        item.unitPrice,
        item.totalCost,
        `"${formatDate(item.date)}"`,
        `"${item.notes || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `purchases-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Handle PDF generation
  const handlePrintPDF = async () => {
    try {
      // Get the main content container
      const contentElement = document.getElementById('purchases-content');
      if (!contentElement) {
        throw new Error('Content element not found');
      }

      await generatePDF({
        element: contentElement,
        filename: `purchases-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Purchases Report'
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      showMessage('error', 'Failed to generate PDF');
    }
  };

  return (
    <div id="purchases-content" className="space-y-0">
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
            <h1 className="text-xl font-semibold text-white">Purchases List</h1>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Purchased Items */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Purchased (pc)</p>
                <p className="text-2xl font-bold text-gray-900">
                  {purchases.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
                </svg>
              </div>
            </div>
          </div>

          {/* Feed Items */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Feed Items (pc)</p>
                <p className="text-2xl font-bold text-gray-900">
                  {purchases
                    .filter(item => item.category === 'Feed')
                    .reduce((sum, item) => sum + item.quantity, 0)
                    .toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>
          </div>

          {/* Equipment Items */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Equipment Items (pc)</p>
                <p className="text-2xl font-bold text-gray-900">
                  {purchases
                    .filter(item => item.category === 'Equipment')
                    .reduce((sum, item) => sum + item.quantity, 0)
                    .toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
          </div>

          {/* Total Purchased Amount */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Purchased Amount</p>
                <p className="text-2xl font-bold text-gray-900">
                  GHS {purchases.reduce((sum, item) => sum + item.totalCost, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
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
                setEditingPurchase(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add New Purchase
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
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Information
            </button>
            
            {/* Export Dropdown */}
            <div className="relative export-dropdown">
              <button
                onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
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
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-end space-y-4 lg:space-y-0 lg:space-x-4">
          {/* Search */}
          <div className="flex-1">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              id="search"
              value={filters.q || ''}
              onChange={(e) => handleFiltersChange({ q: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search by item name, supplier, or notes..."
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          {/* Category Filter */}
          <div className="lg:w-48">
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              id="category"
              value={filters.category || ''}
              onChange={(e) => handleFiltersChange({ category: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Supplier Filter */}
          <div className="lg:w-48">
            <label htmlFor="supplier" className="block text-sm font-medium text-gray-700 mb-1">
              Supplier
            </label>
            <select
              id="supplier"
              value={filters.supplier || ''}
              onChange={(e) => handleFiltersChange({ supplier: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Suppliers</option>
              {suppliers.map((supplier) => (
                <option key={supplier} value={supplier}>
                  {supplier}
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
                value={filters.sortBy || 'date'}
                onChange={(e) => handleFiltersChange({ sortBy: e.target.value as any })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="date">Date</option>
                <option value="totalCost">Total Cost</option>
                <option value="itemName">Item Name</option>
              </select>
              <button
                onClick={() => handleFiltersChange({ 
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
              onClick={handleSearch}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              Apply
            </button>
            <button
              onClick={handleClearFilters}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              Clear
            </button>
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

      {/* Purchases List */}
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
                      checked={selectedIds.length === purchases.length && purchases.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Item
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Supplier
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Unit Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {purchases.map((item) => (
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
                      {item.itemName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.category === 'Feed' ? 'bg-green-100 text-green-800' :
                        item.category === 'Vaccine' ? 'bg-blue-100 text-blue-800' :
                        item.category === 'Equipment' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {item.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.supplier}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      GHS {item.unitPrice.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      GHS {item.totalCost.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(item.date)}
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
                          onClick={() => handleInvoice(item)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Generate invoice"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleAssignToShed(item)}
                          className="text-green-600 hover:text-green-900"
                          title="Assign to shed"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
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
            {purchases.map((item) => (
              <div key={item.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={(e) => handleSelect(item.id, e.target.checked)}
                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                      />
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.itemName}
                      </h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        item.category === 'Feed' ? 'bg-green-100 text-green-800' :
                        item.category === 'Vaccine' ? 'bg-blue-100 text-blue-800' :
                        item.category === 'Equipment' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {item.category}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Supplier:</span> {item.supplier}
                      </div>
                      <div>
                        <span className="font-medium">Quantity:</span> {item.quantity}
                      </div>
                      <div>
                        <span className="font-medium">Unit Price:</span> GHS {item.unitPrice.toFixed(2)}
                      </div>
                      <div>
                        <span className="font-medium">Total:</span> GHS {item.totalCost.toFixed(2)}
                      </div>
                      <div className="col-span-2">
                        <span className="font-medium">Date:</span> {formatDate(item.date)}
                      </div>
                    </div>
                    
                    {item.notes && (
                      <p className="text-sm text-gray-500 mb-3">
                        {item.notes}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                      aria-label={`Edit ${item.itemName}`}
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleInvoice(item)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                      aria-label={`Generate invoice for ${item.itemName}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleAssignToShed(item)}
                      className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-md transition-colors"
                      aria-label={`Assign ${item.itemName} to shed`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      aria-label={`Delete ${item.itemName}`}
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
      {!isLoading && purchases.length === 0 && (
        <div className="text-center py-12 px-6 bg-white">
          <div className="mx-auto h-12 w-12 text-gray-400">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No purchases found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by adding a new purchase record.
          </p>
          <div className="mt-6">
            <button
              onClick={() => {
                setEditingPurchase(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add Purchase
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <PurchasesForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingPurchase(null);
        }}
        onSuccess={handleFormSuccess}
        purchase={editingPurchase}
      />

      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, purchase: null })}
        onConfirm={confirmDelete}
        title="Delete Purchase"
        message={`Are you sure you want to delete purchase "${deleteConfirm.purchase?.itemName}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <ConfirmModal
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={() => setBulkDeleteConfirm({ isOpen: false, count: 0 })}
        onConfirm={confirmBulkDelete}
        title="Delete Selected Purchases"
        message={`Are you sure you want to delete ${bulkDeleteConfirm.count} selected purchase records? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />

      {/* Invoice Modal */}
      <InvoiceModal
        purchase={invoicePurchase}
        onClose={() => setInvoicePurchase(null)}
      />

      {/* Purchase Assignment Modal */}
      <PurchaseAssignmentModal
        purchase={assignmentPurchase}
        onClose={() => setAssignmentPurchase(null)}
        onAssign={handleAssignment}
      />
    </div>
  );
}
