'use client';

import { useState, useEffect } from 'react';
import { Sale, SalesFilters, SalesListResponse } from '../../types/sales';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  DocumentArrowDownIcon,
  PrinterIcon,
  ChevronDownIcon,
  Bars3Icon,
  CalendarIcon,
  CurrencyDollarIcon,
  UserIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { 
  listSales, 
  deleteSale, 
  bulkDeleteSales 
} from '../../lib/api/sales';
import { formatDate } from '../../lib/utils/date';
import SalesForm from './SalesForm';
import ConfirmModal from '../common/ConfirmModal';

import { generatePDF } from '../../lib/utils/pdf-generation';
interface SalesListProps {
  initialData: SalesListResponse;
}

export default function SalesList({ initialData }: SalesListProps) {
  const [sales, setSales] = useState<Sale[]>(initialData.data);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(initialData.page);
  const [pageSize] = useState(initialData.pageSize);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [filters, setFilters] = useState<SalesFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    sale: Sale | null;
  }>({ isOpen: false, sale: null });
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState<{
    isOpen: boolean;
    count: number;
  }>({ isOpen: false, count: 0 });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const loadSales = async () => {
    setIsLoading(true);
    try {
      const response = await listSales(filters);
      setSales(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error loading sales records:', error);
      showMessage('error', 'Failed to load sales records');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, [filters]);

  // Listen for sales data changes
  useEffect(() => {
    const handleSalesDataChanged = () => {
      loadSales();
    };

    window.addEventListener('salesDataChanged', handleSalesDataChanged);
    
    return () => {
      window.removeEventListener('salesDataChanged', handleSalesDataChanged);
    };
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

  const handleFiltersChange = (newFilters: Partial<SalesFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleSave = async (data: any) => {
    try {
      if (editingSale) {
        // Update existing sale - call API
        const { updateSale } = await import('../../lib/api/sales');
        await updateSale(editingSale.id, data);
        showMessage('success', 'Sale record updated successfully');
      } else {
        // Create new sale - call API
        const { createSale } = await import('../../lib/api/sales');
        await createSale(data);
        showMessage('success', 'Sale recorded successfully');
      }
      
      // Dispatch event to notify other components
      window.dispatchEvent(new CustomEvent('salesDataChanged'));
      
      // Dispatch notification event for new sale
      if (!editingSale) {
        window.dispatchEvent(new CustomEvent('saleAdded'));
      }
      
      // Refresh the data
      loadSales();
      
      setIsFormOpen(false);
      setEditingSale(null);
    } catch (error) {
      console.error('Error saving sale record:', error);
      showMessage('error', 'Failed to save sale record');
    }
  };

  const handleEdit = (saleRecord: Sale) => {
    setEditingSale(saleRecord);
    setIsFormOpen(true);
  };

  const handleDelete = (saleRecord: Sale) => {
    setDeleteConfirm({ isOpen: true, sale: saleRecord });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.sale) return;
    
    try {
      await deleteSale(deleteConfirm.sale.id);
      
      // Dispatch event to notify other components
      window.dispatchEvent(new CustomEvent('salesDataChanged'));
      
      // Refresh the data
      loadSales();
      
      showMessage('success', 'Sale record deleted successfully');
    } catch (error) {
      console.error('Error deleting sale record:', error);
      showMessage('error', 'Failed to delete sale record');
    } finally {
      setDeleteConfirm({ isOpen: false, sale: null });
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
      setSelectedIds(sales.map(saleRecord => saleRecord.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDeleteSales(selectedIds);
      
      // Dispatch event to notify other components
      window.dispatchEvent(new CustomEvent('salesDataChanged'));
      
      // Refresh the data
      loadSales();
      
      setSelectedIds([]);
      showMessage('success', `${selectedIds.length} sale record(s) deleted successfully`);
    } catch (error) {
      console.error('Error bulk deleting sales records:', error);
      showMessage('error', 'Failed to delete sales records');
    } finally {
      setBulkDeleteConfirm({ isOpen: false, count: 0 });
    }
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Product Type', 'Quantity', 'Unit Price', 'Total Amount', 'Customer Name', 'Payment Status', 'Notes'];
    const csvData = sales.map(sale => [
      formatDate(sale.date),
      sale.productType,
      sale.quantity.toString(),
      sale.unitPrice.toString(),
      sale.totalAmount.toString(),
      sale.customerName,
      sale.paymentStatus,
      sale.notes || ''
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `sales-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

    const handlePrintPDF = async () => {
    try {
      // Get the main content container
      const contentElement = document.getElementById('saleslist-content');
      if (!contentElement) {
        throw new Error('Content element not found');
      }

      await generatePDF({
        element: contentElement,
        filename: `saleslist-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Saleslist Report'
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      showMessage('error', 'Failed to generate PDF');
    }
  };
  // Calculate summary statistics
  const today = new Date().toISOString().split('T')[0];
  const todaysSales = sales.filter(sale => sale.date === today).reduce((sum, sale) => sum + sale.totalAmount, 0);
  
  const thisMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const totalSalesThisMonth = sales.filter(sale => sale.date.startsWith(thisMonth)).reduce((sum, sale) => sum + sale.totalAmount, 0);
  
  // Calculate best-selling product
  const productSales = sales.reduce((acc, sale) => {
    acc[sale.productType] = (acc[sale.productType] || 0) + sale.quantity;
    return acc;
  }, {} as Record<string, number>);
  const bestSellingProduct = Object.entries(productSales).reduce((a, b) => productSales[a[0]] > productSales[b[0]] ? a : b, ['None', 0])[0];
  
  const pendingPayments = sales.filter(sale => sale.paymentStatus === 'Pending').reduce((sum, sale) => sum + sale.totalAmount, 0);

  return (
    <div id="saleslist-content" className="space-y-0">
      {/* Dark Header Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bars3Icon className="w-6 h-6 text-white mr-3" />
            <h1 className="text-xl font-semibold text-white">Sales Management</h1>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Sales This Month */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sales (This Month)</p>
                <p className="text-2xl font-bold text-gray-900">GHS {totalSalesThisMonth.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                <ChartBarIcon className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </div>

          {/* Today's Sales */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Today's Sales</p>
                <p className="text-2xl font-bold text-gray-900">GHS {todaysSales.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <CalendarIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Best-Selling Product */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Best-Selling Product</p>
                <p className="text-2xl font-bold text-gray-900">{bestSellingProduct}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CurrencyDollarIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* Pending Payments */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Payments</p>
                <p className="text-2xl font-bold text-gray-900">GHS {pendingPayments.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <ClockIcon className="w-6 h-6 text-orange-600" />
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
                setEditingSale(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Record New Sale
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

      {/* Filters Section */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Search */}
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search sales
            </label>
            <input
              type="text"
              id="search"
              value={filters.q || ''}
              onChange={(e) => handleFiltersChange({ q: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              placeholder="Search by customer or product..."
            />
          </div>

          {/* Product Type Filter */}
          <div>
            <label htmlFor="productType" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by product
            </label>
            <select
              id="productType"
              value={filters.productType || ''}
              onChange={(e) => handleFiltersChange({ productType: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Products</option>
              <option value="Eggs">Eggs</option>
              <option value="Livestock">Livestock</option>
              <option value="Feed">Feed</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Payment Status Filter */}
          <div>
            <label htmlFor="paymentStatus" className="block text-sm font-medium text-gray-700 mb-1">
              Payment status
            </label>
            <select
              id="paymentStatus"
              value={filters.paymentStatus || ''}
              onChange={(e) => handleFiltersChange({ paymentStatus: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Status</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          {/* Date From */}
          <div>
            <label htmlFor="dateFrom" className="block text-sm font-medium text-gray-700 mb-1">
              From Date
            </label>
            <input
              type="date"
              id="dateFrom"
              value={filters.dateFrom || ''}
              onChange={(e) => handleFiltersChange({ dateFrom: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            />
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
              <option value="productType">Product Type</option>
              <option value="totalAmount">Total Amount</option>
              <option value="customerName">Customer Name</option>
              <option value="paymentStatus">Payment Status</option>
              <option value="createdAt">Created Date</option>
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
                        checked={selectedIds.length === sales.length && sales.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Unit Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payment Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(sale.id)}
                          onChange={(e) => handleSelect(sale.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(sale.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          sale.productType === 'Eggs' ? 'bg-green-100 text-green-800' :
                          sale.productType === 'Livestock' ? 'bg-blue-100 text-blue-800' :
                          sale.productType === 'Feed' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {sale.productType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {sale.quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        GHS {sale.unitPrice.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        GHS {sale.totalAmount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <UserIcon className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{sale.customerName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          sale.paymentStatus === 'Paid' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-orange-100 text-orange-800'
                        }`}>
                          {sale.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(sale)}
                            className="text-teal-600 hover:text-teal-900"
                            title="Edit Sale"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(sale)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Sale"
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
              {sales.map((sale) => (
                <div key={sale.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(sale.id)}
                          onChange={(e) => handleSelect(sale.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                        <h3 className="text-lg font-medium text-gray-900">{sale.customerName}</h3>
                      </div>
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <CalendarIcon className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">Date:</span> {formatDate(sale.date)}
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Product:</span>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            sale.productType === 'Eggs' ? 'bg-green-100 text-green-800' :
                            sale.productType === 'Livestock' ? 'bg-blue-100 text-blue-800' :
                            sale.productType === 'Feed' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {sale.productType}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">Quantity:</span> {sale.quantity}
                        </div>
                        <div>
                          <span className="font-medium">Unit Price:</span> GHS {sale.unitPrice.toFixed(2)}
                        </div>
                        <div>
                          <span className="font-medium">Total:</span> GHS {sale.totalAmount.toFixed(2)}
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Status:</span>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            sale.paymentStatus === 'Paid' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-orange-100 text-orange-800'
                          }`}>
                            {sale.paymentStatus}
                          </span>
                        </div>
                        {sale.notes && (
                          <div>
                            <span className="font-medium">Notes:</span> {sale.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(sale)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                        title="Edit Sale"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(sale)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Sale"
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
        onClose={() => setDeleteConfirm({ isOpen: false, sale: null })}
        onConfirm={confirmDelete}
        title="Delete Sale Record"
        message={`Are you sure you want to delete this sale record? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={() => setBulkDeleteConfirm({ isOpen: false, count: 0 })}
        onConfirm={handleBulkDelete}
        title="Delete Sales Records"
        message={`Are you sure you want to delete ${bulkDeleteConfirm.count} sale record(s)? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />

      {/* Sales Form Modal */}
      <SalesForm
        sale={editingSale}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingSale(null);
        }}
        onSubmit={handleSave}
        isLoading={false}
      />
    </div>
  );
}
