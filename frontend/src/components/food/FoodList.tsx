'use client';

import { useState, useEffect } from 'react';
import { Food, FoodFilters, FoodListResponse } from '../../types/food';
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
import { 
  listFood, 
  deleteFood, 
  bulkDeleteFood 
} from '../../lib/api/food';
import { formatDate } from '../../lib/utils/date';
import FoodForm from './FoodForm';
import ConfirmModal from '../common/ConfirmModal';

import { generatePDF } from '../../lib/utils/pdf-generation';
interface FoodListProps {
  initialData: FoodListResponse;
}

export default function FoodList({ initialData }: FoodListProps) {
  const [food, setFood] = useState<Food[]>(initialData.data);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(initialData.page);
  const [pageSize] = useState(initialData.pageSize);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [filters, setFilters] = useState<FoodFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<Food | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    food: Food | null;
  }>({ isOpen: false, food: null });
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

  const loadFood = async () => {
    setIsLoading(true);
    try {
      const response = await listFood(filters);
      setFood(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error loading food inventory:', error);
      showMessage('error', 'Failed to load food inventory');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFood();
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

  const handleFiltersChange = (newFilters: Partial<FoodFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleSave = async (data: any) => {
    try {
      if (editingFood) {
        // Update existing food
        const updatedFood = { ...editingFood, ...data };
        setFood(prev => prev.map(foodItem =>
          foodItem.id === editingFood.id ? updatedFood : foodItem
        ));
        showMessage('success', 'Food record updated successfully');
      } else {
        // Create new food
        const newFood = {
          id: `food-${Date.now()}`,
          ...data,
          createdAt: new Date().toISOString(),
        };
        setFood(prev => [newFood, ...prev]);
        setTotal(prev => prev + 1);
        showMessage('success', 'Food record added successfully');
      }
      setIsFormOpen(false);
      setEditingFood(null);
    } catch (error) {
      console.error('Error saving food record:', error);
      showMessage('error', 'Failed to save food record');
    }
  };

  const handleEdit = (foodItem: Food) => {
    setEditingFood(foodItem);
    setIsFormOpen(true);
  };

  const handleDelete = (foodItem: Food) => {
    setDeleteConfirm({ isOpen: true, food: foodItem });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.food) return;
    
    try {
      await deleteFood(deleteConfirm.food.id);
      setFood(prev => prev.filter(foodItem => foodItem.id !== deleteConfirm.food!.id));
      setTotal(prev => prev - 1);
      showMessage('success', 'Food record deleted successfully');
    } catch (error) {
      console.error('Error deleting food record:', error);
      showMessage('error', 'Failed to delete food record');
    } finally {
      setDeleteConfirm({ isOpen: false, food: null });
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
      setSelectedIds(food.map(foodItem => foodItem.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDeleteFood(selectedIds);
      setFood(prev => prev.filter(foodItem => !selectedIds.includes(foodItem.id)));
      setTotal(prev => prev - selectedIds.length);
      setSelectedIds([]);
      showMessage('success', `${selectedIds.length} food record(s) deleted successfully`);
    } catch (error) {
      console.error('Error bulk deleting food records:', error);
      showMessage('error', 'Failed to delete food records');
    } finally {
      setBulkDeleteConfirm({ isOpen: false, count: 0 });
    }
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Type', 'Quantity', 'Unit', 'Supplier', 'Expiry Date', 'Batch Number', 'Notes'];
    const csvData = food.map(foodItem => [
      foodItem.name,
      foodItem.type,
      foodItem.quantity.toString(),
      foodItem.unit,
      foodItem.supplier,
      foodItem.expiryDate ? formatDate(foodItem.expiryDate) : '',
      foodItem.batchNumber || '',
      foodItem.notes || ''
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `food-inventory-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

    const handlePrintPDF = async () => {
    try {
      // Get the main content container
      const contentElement = document.getElementById('foodlist-content');
      if (!contentElement) {
        throw new Error('Content element not found');
      }

      await generatePDF({
        element: contentElement,
        filename: `foodlist-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Foodlist Report'
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      showMessage('error', 'Failed to generate PDF');
    }
  };
  // Calculate summary statistics
  const totalFoodStock = food.length;
  const lowStockCount = food.filter(foodItem => foodItem.quantity < 50).length;
  const expiredCount = food.filter(foodItem => 
    foodItem.expiryDate && new Date(foodItem.expiryDate) < new Date()
  ).length;
  const nearExpiryCount = food.filter(foodItem => {
    if (!foodItem.expiryDate) return false;
    const expiryDate = new Date(foodItem.expiryDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiryDate <= thirtyDaysFromNow && expiryDate > new Date();
  }).length;
  const recentlyAddedCount = food.filter(foodItem => {
    const createdDate = new Date(foodItem.createdAt);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return createdDate >= sevenDaysAgo;
  }).length;
  
  // Calculate feed consumed this week (placeholder - would need usage data)
  const feedConsumedThisWeek = 0; // This would be calculated from usage records

  return (
    <div id="foodlist-content" className="space-y-0">
      {/* Dark Header Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bars3Icon className="w-6 h-6 text-white mr-3" />
            <h1 className="text-xl font-semibold text-white">Food Inventory</h1>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Food Stock */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Food Stock</p>
                <p className="text-2xl font-bold text-gray-900">{totalFoodStock}</p>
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

          {/* Feed Consumed This Week */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Feed Consumed This Week</p>
                <p className="text-2xl font-bold text-gray-900">{feedConsumedThisWeek}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <TruckIcon className="w-6 h-6 text-blue-600" />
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
                setEditingFood(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Add New Food Record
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search food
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
              <option value="Starter">Starter</option>
              <option value="Grower">Grower</option>
              <option value="Layer">Layer</option>
              <option value="Finisher">Finisher</option>
              <option value="Broiler">Broiler</option>
              <option value="Breeder">Breeder</option>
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
                        checked={selectedIds.length === food.length && food.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Food Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supplier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Expiry Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {food.map((foodItem) => (
                    <tr key={foodItem.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(foodItem.id)}
                          onChange={(e) => handleSelect(foodItem.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{foodItem.name}</div>
                        {foodItem.batchNumber && (
                          <div className="text-sm text-gray-500">Batch: {foodItem.batchNumber}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          foodItem.type === 'Starter' ? 'bg-green-100 text-green-800' :
                          foodItem.type === 'Grower' ? 'bg-blue-100 text-blue-800' :
                          foodItem.type === 'Layer' ? 'bg-purple-100 text-purple-800' :
                          foodItem.type === 'Finisher' ? 'bg-yellow-100 text-yellow-800' :
                          foodItem.type === 'Broiler' ? 'bg-red-100 text-red-800' :
                          foodItem.type === 'Breeder' ? 'bg-pink-100 text-pink-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {foodItem.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {foodItem.quantity} {foodItem.unit}
                          {foodItem.quantity < 50 && (
                            <span className="ml-1 text-red-600 text-xs">(Low Stock)</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {foodItem.supplier}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {foodItem.expiryDate ? formatDate(foodItem.expiryDate) : 'N/A'}
                          {foodItem.expiryDate && new Date(foodItem.expiryDate) < new Date() && (
                            <span className="ml-1 text-red-600 text-xs">(Expired)</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(foodItem)}
                            className="text-teal-600 hover:text-teal-900"
                            title="Edit Food Record"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(foodItem)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Food Record"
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
              {food.map((foodItem) => (
                <div key={foodItem.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(foodItem.id)}
                          onChange={(e) => handleSelect(foodItem.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                        <h3 className="text-lg font-medium text-gray-900">{foodItem.name}</h3>
                      </div>
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Type:</span>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            foodItem.type === 'Starter' ? 'bg-green-100 text-green-800' :
                            foodItem.type === 'Grower' ? 'bg-blue-100 text-blue-800' :
                            foodItem.type === 'Layer' ? 'bg-purple-100 text-purple-800' :
                            foodItem.type === 'Finisher' ? 'bg-yellow-100 text-yellow-800' :
                            foodItem.type === 'Broiler' ? 'bg-red-100 text-red-800' :
                            foodItem.type === 'Breeder' ? 'bg-pink-100 text-pink-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {foodItem.type}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">Quantity:</span> {foodItem.quantity} {foodItem.unit}
                          {foodItem.quantity < 50 && (
                            <span className="ml-1 text-red-600 text-xs">(Low Stock)</span>
                          )}
                        </div>
                        <div>
                          <span className="font-medium">Supplier:</span> {foodItem.supplier}
                        </div>
                        <div>
                          <span className="font-medium">Expiry:</span> {foodItem.expiryDate ? formatDate(foodItem.expiryDate) : 'N/A'}
                          {foodItem.expiryDate && new Date(foodItem.expiryDate) < new Date() && (
                            <span className="ml-1 text-red-600 text-xs">(Expired)</span>
                          )}
                        </div>
                        {foodItem.batchNumber && (
                          <div>
                            <span className="font-medium">Batch:</span> {foodItem.batchNumber}
                          </div>
                        )}
                        {foodItem.notes && (
                          <div>
                            <span className="font-medium">Notes:</span> {foodItem.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(foodItem)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                        title="Edit Food Record"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(foodItem)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Food Record"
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
        onClose={() => setDeleteConfirm({ isOpen: false, food: null })}
        onConfirm={confirmDelete}
        title="Delete Food Record"
        message={`Are you sure you want to delete "${deleteConfirm.food?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={() => setBulkDeleteConfirm({ isOpen: false, count: 0 })}
        onConfirm={handleBulkDelete}
        title="Delete Food Records"
        message={`Are you sure you want to delete ${bulkDeleteConfirm.count} food record(s)? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />

      {/* Food Form Modal */}
      <FoodForm
        food={editingFood}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingFood(null);
        }}
        onSubmit={handleSave}
        isLoading={false}
      />
    </div>
  );
}
