'use client';

import { useState, useEffect } from 'react';
import { Sale, CreateSaleData, EggProductionOption } from '../../types/sales';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { formatDateISO } from '../../lib/utils/date';
import { getEggProductionOptions } from '../../lib/api/sales';

interface SalesFormProps {
  sale?: Sale | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateSaleData) => void;
  isLoading: boolean;
}

export default function SalesForm({ sale, isOpen, onClose, onSubmit, isLoading }: SalesFormProps) {
  const [formData, setFormData] = useState<CreateSaleData>({
    date: formatDateISO(new Date().toISOString()),
    productType: 'Eggs',
    quantity: 0,
    unitPrice: 0,
    customerName: '',
    paymentStatus: 'Paid',
    notes: '',
    eggProductionId: '',
  });
  const [errors, setErrors] = useState<Partial<CreateSaleData>>({});
  const [eggProductionOptions, setEggProductionOptions] = useState<EggProductionOption[]>([]);
  const [selectedEggProduction, setSelectedEggProduction] = useState<EggProductionOption | null>(null);
  const [isFormReady, setIsFormReady] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (sale) {
        setFormData({
          date: sale.date,
          productType: sale.productType,
          quantity: sale.quantity ?? 0,
          unitPrice: sale.unitPrice ?? 0,
          customerName: sale.customerName,
          paymentStatus: sale.paymentStatus,
          notes: sale.notes || '',
          eggProductionId: sale.eggProductionId || '',
        });
      } else {
        setFormData({
          date: formatDateISO(new Date().toISOString()),
          productType: 'Eggs',
          quantity: 0,
          unitPrice: 0,
          customerName: '',
          paymentStatus: 'Paid',
          notes: '',
          eggProductionId: '',
        });
      }
      setErrors({});
      setSelectedEggProduction(null);
      setIsFormReady(true);
    } else {
      setIsFormReady(false);
    }
  }, [isOpen, sale]);

  // Load egg production options when form opens
  useEffect(() => {
    if (isOpen && formData.productType === 'Eggs') {
      loadEggProductionOptions();
    }
  }, [isOpen, formData.productType]);

  const loadEggProductionOptions = async () => {
    try {
      const options = await getEggProductionOptions();
      setEggProductionOptions(options);
    } catch (error) {
      console.error('Error loading egg production options:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' || name === 'unitPrice' ? 
        (value === '' ? 0 : parseFloat(value) ?? 0) : 
        value,
    }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handleEggProductionSelect = (eggProductionId: string) => {
    const selected = eggProductionOptions.find(option => option.id === eggProductionId);
    if (selected) {
      setSelectedEggProduction(selected);
      setFormData(prev => ({
        ...prev,
        eggProductionId,
        quantity: selected.netProduction, // Auto-fill with net production
      }));
    } else {
      setSelectedEggProduction(null);
      setFormData(prev => ({
        ...prev,
        eggProductionId: '',
      }));
    }
  };

  const validate = () => {
    const newErrors: Partial<CreateSaleData> = {};
    
    if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
    if (formData.quantity <= 0) newErrors.quantity = 'Quantity must be greater than 0';
    if (formData.unitPrice <= 0) newErrors.unitPrice = 'Unit price must be greater than 0';
    if (!formData.date) newErrors.date = 'Date is required';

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
                  {sale ? '✏️' : '💰'}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                {sale ? 'Edit Sale' : 'Record New Sale'}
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

              {/* Product Type */}
              <div>
                <label htmlFor="productType" className="block text-sm font-medium text-gray-700 mb-1">
                  Product Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="productType"
                  name="productType"
                  value={formData.productType}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  required
                  disabled={isLoading}
                >
                  <option value="Eggs">Eggs</option>
                  <option value="Livestock">Livestock</option>
                  <option value="Feed">Feed</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Egg Production Link (only for Eggs) */}
              {formData.productType === 'Eggs' && (
                <div className="md:col-span-2">
                  <label htmlFor="eggProductionId" className="block text-sm font-medium text-gray-700 mb-1">
                    Link to Egg Production Record
                  </label>
                  <select
                    id="eggProductionId"
                    value={formData.eggProductionId}
                    onChange={(e) => handleEggProductionSelect(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                    disabled={isLoading}
                  >
                    <option value="">Select egg production record (optional)</option>
                    {eggProductionOptions.map(option => (
                      <option key={option.id} value={option.id}>
                        {option.shedName} - {formatDateISO(option.date)} - {option.netProduction} eggs
                      </option>
                    ))}
                  </select>
                  {selectedEggProduction && (
                    <p className="mt-1 text-sm text-gray-500">
                      Auto-filled quantity: {selectedEggProduction.netProduction} eggs from {selectedEggProduction.shedName}
                    </p>
                  )}
                </div>
              )}

              {/* Quantity */}
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  value={formData.quantity ?? 0}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.quantity ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  required
                  disabled={isLoading}
                />
                {errors.quantity && <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>}
              </div>

              {/* Unit Price */}
              <div>
                <label htmlFor="unitPrice" className="block text-sm font-medium text-gray-700 mb-1">
                  Unit Price (GHS) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="unitPrice"
                  name="unitPrice"
                  value={formData.unitPrice ?? 0}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.unitPrice ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                  required
                  disabled={isLoading}
                />
                {errors.unitPrice && <p className="mt-1 text-sm text-red-600">{errors.unitPrice}</p>}
              </div>

              {/* Total Amount (calculated) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total Amount (GHS)
                </label>
                <div className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-900">
                  {(formData.quantity * formData.unitPrice).toFixed(2)}
                </div>
              </div>

              {/* Customer Name */}
              <div>
                <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.customerName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Customer name"
                  required
                  disabled={isLoading}
                />
                {errors.customerName && <p className="mt-1 text-sm text-red-600">{errors.customerName}</p>}
              </div>

              {/* Payment Status */}
              <div>
                <label htmlFor="paymentStatus" className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Status <span className="text-red-500">*</span>
                </label>
                <select
                  id="paymentStatus"
                  name="paymentStatus"
                  value={formData.paymentStatus}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  required
                  disabled={isLoading}
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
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
                  placeholder="Any additional information about the sale..."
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
                {isLoading ? 'Saving...' : (sale ? 'Save Changes' : 'Record Sale')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
