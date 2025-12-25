'use client';

import { useState, useEffect } from 'react';
import { Food, CreateFoodData } from '../../types/food';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { formatDateISO } from '../../lib/utils/date';

interface FoodFormProps {
  food?: Food | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateFoodData) => void;
  isLoading: boolean;
}

export default function FoodForm({ food, isOpen, onClose, onSubmit, isLoading }: FoodFormProps) {
  const [formData, setFormData] = useState<CreateFoodData>({
    name: '',
    type: 'Starter',
    quantity: 0,
    unit: 'kg',
    supplier: '',
    expiryDate: '',
    batchNumber: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<CreateFoodData>>({});

  useEffect(() => {
    if (isOpen) {
      if (food) {
        setFormData({
          name: food.name,
          type: food.type,
          quantity: food.quantity,
          unit: food.unit,
          supplier: food.supplier,
          expiryDate: food.expiryDate || '',
          batchNumber: food.batchNumber || '',
          notes: food.notes || '',
        });
      } else {
        setFormData({
          name: '',
          type: 'Starter',
          quantity: 0,
          unit: 'kg',
          supplier: '',
          expiryDate: '',
          batchNumber: '',
          notes: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, food]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 0 : value,
    }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const newErrors: Partial<CreateFoodData> = {};
    
    if (!formData.name.trim()) newErrors.name = 'Food name is required';
    if (!formData.supplier.trim()) newErrors.supplier = 'Supplier is required';
    if (formData.quantity <= 0) newErrors.quantity = 'Quantity must be greater than 0';
    
    // Check if expiry date is in the future (if provided)
    if (formData.expiryDate) {
      const expiryDate = new Date(formData.expiryDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (expiryDate <= today) {
        newErrors.expiryDate = 'Expiry date must be in the future';
      }
    }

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
                  {food ? '✏️' : '+'}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                {food ? 'Edit Food Record' : 'Add New Food Record'}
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
              {/* Food Name */}
              <div className="md:col-span-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Food Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Broiler Starter Feed"
                  required
                  disabled={isLoading}
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              </div>

              {/* Type */}
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                  Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.type ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                  disabled={isLoading}
                >
                  <option value="Starter">Starter</option>
                  <option value="Grower">Grower</option>
                  <option value="Layer">Layer</option>
                  <option value="Finisher">Finisher</option>
                  <option value="Broiler">Broiler</option>
                  <option value="Breeder">Breeder</option>
                  <option value="Other">Other</option>
                </select>
                {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
              </div>

              {/* Quantity */}
              <div>
                <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="quantity"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  min="1"
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.quantity ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  required
                  disabled={isLoading}
                />
                {errors.quantity && <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>}
              </div>

              {/* Unit */}
              <div>
                <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-1">
                  Unit <span className="text-red-500">*</span>
                </label>
                <select
                  id="unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  required
                  disabled={isLoading}
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="bags">Bags</option>
                  <option value="tons">Tons</option>
                </select>
              </div>

              {/* Supplier */}
              <div>
                <label htmlFor="supplier" className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="supplier"
                  name="supplier"
                  value={formData.supplier}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.supplier ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., AgriFeed Solutions"
                  required
                  disabled={isLoading}
                />
                {errors.supplier && <p className="mt-1 text-sm text-red-600">{errors.supplier}</p>}
              </div>

              {/* Expiry Date */}
              <div>
                <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </label>
                <input
                  type="date"
                  id="expiryDate"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.expiryDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                  disabled={isLoading}
                />
                {errors.expiryDate && <p className="mt-1 text-sm text-red-600">{errors.expiryDate}</p>}
              </div>

              {/* Batch Number */}
              <div>
                <label htmlFor="batchNumber" className="block text-sm font-medium text-gray-700 mb-1">
                  Batch Number
                </label>
                <input
                  type="text"
                  id="batchNumber"
                  name="batchNumber"
                  value={formData.batchNumber}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  placeholder="e.g., BS-2024-001"
                  disabled={isLoading}
                />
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
                  placeholder="Any additional information about the food..."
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
                {isLoading ? 'Saving...' : (food ? 'Save Changes' : 'Add Food Record')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
