'use client';

import { useState, useEffect } from 'react';
import { Payment, CreatePaymentData } from '../../types/payments';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { formatDateISO } from '../../lib/utils/date';

interface PaymentsFormProps {
  payment?: Payment | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreatePaymentData) => void;
  isLoading: boolean;
}

export default function PaymentsForm({ payment, isOpen, onClose, onSubmit, isLoading }: PaymentsFormProps) {
  const [formData, setFormData] = useState<CreatePaymentData>({
    paymentId: '',
    date: formatDateISO(new Date().toISOString()),
    source: 'Sales',
    customerPayerName: '',
    amount: 0,
    paymentMethod: 'Cash',
    status: 'Paid',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<CreatePaymentData>>({});

  useEffect(() => {
    if (isOpen) {
      if (payment) {
        setFormData({
          paymentId: payment.paymentId,
          date: payment.date,
          source: payment.source,
          customerPayerName: payment.customerPayerName,
          amount: payment.amount,
          paymentMethod: payment.paymentMethod,
          status: payment.status,
          notes: payment.notes || '',
        });
      } else {
        setFormData({
          paymentId: '',
          date: formatDateISO(new Date().toISOString()),
          source: 'Sales',
          customerPayerName: '',
          amount: 0,
          paymentMethod: 'Cash',
          status: 'Paid',
          notes: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, payment]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || 0 : value,
    }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const newErrors: Partial<CreatePaymentData> = {};
    
    if (!formData.paymentId.trim()) newErrors.paymentId = 'Payment ID is required';
    if (!formData.customerPayerName.trim()) newErrors.customerPayerName = 'Customer/Payer name is required';
    if (!formData.date) newErrors.date = 'Date is required';
    if (formData.amount <= 0) newErrors.amount = 'Amount must be greater than 0';

    return newErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-2xl transform overflow-hidden rounded-lg bg-white shadow-2xl border border-gray-200 transition-all">
          {/* Teal Header */}
          <div className="bg-teal-600 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center mr-3">
                <span className="text-teal-600 font-bold text-lg">
                  {payment ? '✏️' : '💰'}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                {payment ? 'Edit Payment Record' : 'Record Payment'}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 rounded-md p-1"
              aria-label="Close modal"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Payment ID */}
              <div>
                <label htmlFor="paymentId" className="block text-sm font-medium text-gray-700 mb-1">
                  Payment ID / Reference <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="paymentId"
                  name="paymentId"
                  value={formData.paymentId}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.paymentId ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., PAY-001, INV-123"
                  required
                  disabled={isLoading}
                />
                {errors.paymentId && <p className="mt-1 text-sm text-red-600">{errors.paymentId}</p>}
              </div>

              {/* Date */}
              <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.date ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                  disabled={isLoading}
                />
                {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
              </div>

              {/* Source */}
              <div>
                <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-1">
                  Source <span className="text-red-500">*</span>
                </label>
                <select
                  id="source"
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  required
                  disabled={isLoading}
                >
                  <option value="Sales">Sales</option>
                  <option value="Services">Services</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Customer/Payer Name */}
              <div>
                <label htmlFor="customerPayerName" className="block text-sm font-medium text-gray-700 mb-1">
                  Customer / Payer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="customerPayerName"
                  name="customerPayerName"
                  value={formData.customerPayerName}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.customerPayerName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter customer or payer name"
                  required
                  disabled={isLoading}
                />
                {errors.customerPayerName && <p className="mt-1 text-sm text-red-600">{errors.customerPayerName}</p>}
              </div>

              {/* Amount */}
              <div>
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                  Amount (GHS) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.amount ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                  required
                  disabled={isLoading}
                />
                {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
              </div>

              {/* Payment Method */}
              <div>
                <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Method <span className="text-red-500">*</span>
                </label>
                <select
                  id="paymentMethod"
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  required
                  disabled={isLoading}
                >
                  <option value="Cash">Cash</option>
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  required
                  disabled={isLoading}
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>

              {/* Notes */}
              <div className="md:col-span-2">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  placeholder="Additional notes about the payment..."
                  disabled={isLoading}
                ></textarea>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? 'Saving...' : (payment ? 'Save Changes' : 'Record Payment')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
