'use client';

import { useState, useEffect } from 'react';
import { Expense, ExpensesFilters, ExpensesListResponse } from '../../types/expenses';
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
  ClockIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';
import { 
  listExpenses, 
  deleteExpense, 
  bulkDeleteExpenses 
} from '../../lib/api/expenses';
import { formatDate } from '../../lib/utils/date';
import ExpensesForm from './ExpensesForm';
import CategoryInsights from './CategoryInsights';
import ConfirmModal from '../common/ConfirmModal';

import { generatePDF } from '../../lib/utils/pdf-generation';
interface ExpensesListProps {
  initialData: ExpensesListResponse;
}

export default function ExpensesList({ initialData }: ExpensesListProps) {
  const [expenses, setExpenses] = useState<Expense[]>(initialData.data);
  const [total, setTotal] = useState(initialData.total);
  const [page, setPage] = useState(initialData.page);
  const [pageSize] = useState(initialData.pageSize);
  const [totalPages, setTotalPages] = useState(initialData.totalPages);
  
  const [filters, setFilters] = useState<ExpensesFilters>({
    page: 1,
    pageSize: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    expense: Expense | null;
  }>({ isOpen: false, expense: null });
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

  const loadExpenses = async () => {
    setIsLoading(true);
    try {
      const response = await listExpenses(filters);
      setExpenses(response.data);
      setTotal(response.total);
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (error) {
      console.error('Error loading expenses records:', error);
      showMessage('error', 'Failed to load expenses records');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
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

  const handleFiltersChange = (newFilters: Partial<ExpensesFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleSave = async (data: any) => {
    try {
      if (editingExpense) {
        // Update existing expense
        const updatedExpense = { ...editingExpense, ...data };
        setExpenses(prev => prev.map(expenseRecord =>
          expenseRecord.id === editingExpense.id ? updatedExpense : expenseRecord
        ));
        showMessage('success', 'Expense record updated successfully');
      } else {
        // Create new expense
        const newExpense = {
          id: `expense-${Date.now()}`,
          ...data,
          createdAt: new Date().toISOString(),
        };
        setExpenses(prev => [newExpense, ...prev]);
        setTotal(prev => prev + 1);
        showMessage('success', 'Expense recorded successfully');
        
        // Dispatch notification event for new expense
        window.dispatchEvent(new CustomEvent('expenseAdded'));
      }
      setIsFormOpen(false);
      setEditingExpense(null);
    } catch (error) {
      console.error('Error saving expense record:', error);
      showMessage('error', 'Failed to save expense record');
    }
  };

  const handleEdit = (expenseRecord: Expense) => {
    setEditingExpense(expenseRecord);
    setIsFormOpen(true);
  };

  const handleDelete = (expenseRecord: Expense) => {
    setDeleteConfirm({ isOpen: true, expense: expenseRecord });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.expense) return;
    
    try {
      await deleteExpense(deleteConfirm.expense.id);
      setExpenses(prev => prev.filter(expenseRecord => expenseRecord.id !== deleteConfirm.expense!.id));
      setTotal(prev => prev - 1);
      showMessage('success', 'Expense record deleted successfully');
    } catch (error) {
      console.error('Error deleting expense record:', error);
      showMessage('error', 'Failed to delete expense record');
    } finally {
      setDeleteConfirm({ isOpen: false, expense: null });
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
      setSelectedIds(expenses.map(expenseRecord => expenseRecord.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDeleteExpenses(selectedIds);
      setExpenses(prev => prev.filter(expenseRecord => !selectedIds.includes(expenseRecord.id)));
      setTotal(prev => prev - selectedIds.length);
      setSelectedIds([]);
      showMessage('success', `${selectedIds.length} expense record(s) deleted successfully`);
    } catch (error) {
      console.error('Error bulk deleting expenses records:', error);
      showMessage('error', 'Failed to delete expenses records');
    } finally {
      setBulkDeleteConfirm({ isOpen: false, count: 0 });
    }
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Category', 'Amount', 'Payment Method', 'Supplier/Payee', 'Notes'];
    const csvData = expenses.map(expense => [
      formatDate(expense.date),
      expense.category,
      expense.amount.toString(),
      expense.paymentMethod,
      expense.supplierPayee,
      expense.notes || ''
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

    const handlePrintPDF = async () => {
    try {
      // Get the main content container
      const contentElement = document.getElementById('expenseslist-content');
      if (!contentElement) {
        throw new Error('Content element not found');
      }

      await generatePDF({
        element: contentElement,
        filename: `expenseslist-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Expenseslist Report'
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      showMessage('error', 'Failed to generate PDF');
    }
  };
  // Calculate summary statistics
  const today = new Date().toISOString().split('T')[0];
  const todaysExpenses = expenses.filter(expense => expense.date === today).reduce((sum, expense) => sum + expense.amount, 0);
  
  const thisMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const totalExpensesThisMonth = expenses.filter(expense => expense.date.startsWith(thisMonth)).reduce((sum, expense) => sum + expense.amount, 0);
  
  // Calculate largest expense category
  const categoryTotals = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);
  const largestExpenseCategory = Object.entries(categoryTotals).reduce((a, b) => categoryTotals[a[0]] > categoryTotals[b[0]] ? a : b, ['None', 0])[0];
  
  // Calculate net balance (this would need sales data - placeholder for now)
  const netBalance = 0; // This would be calculated from sales data if available

  return (
    <div id="expenseslist-content" className="space-y-0">
      {/* Dark Header Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bars3Icon className="w-6 h-6 text-white mr-3" />
            <h1 className="text-xl font-semibold text-white">Expenses Management</h1>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Expenses This Month */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Expenses (This Month)</p>
                <p className="text-2xl font-bold text-gray-900">GHS {totalExpensesThisMonth.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <ChartBarIcon className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          {/* Today's Expenses */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Today's Expenses</p>
                <p className="text-2xl font-bold text-gray-900">GHS {todaysExpenses.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <CalendarIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Largest Expense Category */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Largest Category</p>
                <p className="text-2xl font-bold text-gray-900">{largestExpenseCategory}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <BuildingOfficeIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* Net Balance */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Net Balance</p>
                <p className="text-2xl font-bold text-gray-900">GHS {netBalance.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <CurrencyDollarIcon className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Insights Chart */}
      <div className="bg-white px-6 py-4">
        <CategoryInsights expenses={expenses} />
      </div>

      {/* Action Buttons Section */}
      <div className="bg-white px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex space-x-3">
            <button
              onClick={() => {
                setEditingExpense(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Record New Expense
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
              Search expenses
            </label>
            <input
              type="text"
              id="search"
              value={filters.q || ''}
              onChange={(e) => handleFiltersChange({ q: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
              placeholder="Search by category or supplier..."
            />
          </div>

          {/* Category Filter */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by category
            </label>
            <select
              id="category"
              value={filters.category || ''}
              onChange={(e) => handleFiltersChange({ category: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Categories</option>
              <option value="Feed">Feed</option>
              <option value="Vaccines">Vaccines</option>
              <option value="Salaries">Salaries</option>
              <option value="Utilities">Utilities</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Payment Method Filter */}
          <div>
            <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 mb-1">
              Payment method
            </label>
            <select
              id="paymentMethod"
              value={filters.paymentMethod || ''}
              onChange={(e) => handleFiltersChange({ paymentMethod: e.target.value || undefined })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            >
              <option value="">All Methods</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cheque">Cheque</option>
              <option value="Mobile Money">Mobile Money</option>
              <option value="Other">Other</option>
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
              <option value="category">Category</option>
              <option value="amount">Amount</option>
              <option value="supplierPayee">Supplier/Payee</option>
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
                        checked={selectedIds.length === expenses.length && expenses.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payment Method
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supplier/Payee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {expenses.map((expense) => (
                    <tr key={expense.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(expense.id)}
                          onChange={(e) => handleSelect(expense.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(expense.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          expense.category === 'Feed' ? 'bg-green-100 text-green-800' :
                          expense.category === 'Vaccines' ? 'bg-blue-100 text-blue-800' :
                          expense.category === 'Salaries' ? 'bg-yellow-100 text-yellow-800' :
                          expense.category === 'Utilities' ? 'bg-red-100 text-red-800' :
                          expense.category === 'Maintenance' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        GHS {expense.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          expense.paymentMethod === 'Cash' ? 'bg-green-100 text-green-800' :
                          expense.paymentMethod === 'Bank Transfer' ? 'bg-blue-100 text-blue-800' :
                          expense.paymentMethod === 'Cheque' ? 'bg-yellow-100 text-yellow-800' :
                          expense.paymentMethod === 'Mobile Money' ? 'bg-purple-100 text-purple-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {expense.paymentMethod}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <UserIcon className="w-4 h-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">{expense.supplierPayee}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(expense)}
                            className="text-teal-600 hover:text-teal-900"
                            title="Edit Expense"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(expense)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Expense"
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
              {expenses.map((expense) => (
                <div key={expense.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(expense.id)}
                          onChange={(e) => handleSelect(expense.id, e.target.checked)}
                          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
                        />
                        <h3 className="text-lg font-medium text-gray-900">{expense.supplierPayee}</h3>
                      </div>
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div className="flex items-center space-x-2">
                          <CalendarIcon className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">Date:</span> {formatDate(expense.date)}
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Category:</span>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            expense.category === 'Feed' ? 'bg-green-100 text-green-800' :
                            expense.category === 'Vaccines' ? 'bg-blue-100 text-blue-800' :
                            expense.category === 'Salaries' ? 'bg-yellow-100 text-yellow-800' :
                            expense.category === 'Utilities' ? 'bg-red-100 text-red-800' :
                            expense.category === 'Maintenance' ? 'bg-purple-100 text-purple-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {expense.category}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium">Amount:</span> GHS {expense.amount.toFixed(2)}
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">Payment:</span>
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            expense.paymentMethod === 'Cash' ? 'bg-green-100 text-green-800' :
                            expense.paymentMethod === 'Bank Transfer' ? 'bg-blue-100 text-blue-800' :
                            expense.paymentMethod === 'Cheque' ? 'bg-yellow-100 text-yellow-800' :
                            expense.paymentMethod === 'Mobile Money' ? 'bg-purple-100 text-purple-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {expense.paymentMethod}
                          </span>
                        </div>
                        {expense.notes && (
                          <div>
                            <span className="font-medium">Notes:</span> {expense.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(expense)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                        title="Edit Expense"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(expense)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Expense"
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
        onClose={() => setDeleteConfirm({ isOpen: false, expense: null })}
        onConfirm={confirmDelete}
        title="Delete Expense Record"
        message={`Are you sure you want to delete this expense record? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      {/* Bulk Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={bulkDeleteConfirm.isOpen}
        onClose={() => setBulkDeleteConfirm({ isOpen: false, count: 0 })}
        onConfirm={handleBulkDelete}
        title="Delete Expense Records"
        message={`Are you sure you want to delete ${bulkDeleteConfirm.count} expense record(s)? This action cannot be undone.`}
        confirmText="Delete All"
        variant="danger"
      />

      {/* Expenses Form Modal */}
      <ExpensesForm
        expense={editingExpense}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleSave}
        isLoading={false}
      />
    </div>
  );
}
