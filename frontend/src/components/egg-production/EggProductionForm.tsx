'use client';

import { useState, useEffect } from 'react';
import { EggProduction, CreateEggProductionData, Shed } from '../../types/egg-production';
import { Shed as ShedType } from '../../types/shed';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { formatDateISO } from '../../lib/utils/date';

interface EggProductionFormProps {
  production?: EggProduction | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateEggProductionData) => void;
  isLoading: boolean;
  sheds: ShedType[];
}

export default function EggProductionForm({ production, isOpen, onClose, onSubmit, isLoading, sheds }: EggProductionFormProps) {
  const [formData, setFormData] = useState<CreateEggProductionData>({
    date: formatDateISO(new Date().toISOString()),
    shedId: '',
    eggsCollected: 0,
    crackedRejected: 0,
    collectedBy: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<CreateEggProductionData>>({});

  useEffect(() => {
    if (isOpen) {
      if (production) {
        setFormData({
          date: production.date,
          shedId: production.shedId,
          eggsCollected: production.eggsCollected,
          crackedRejected: production.crackedRejected,
          collectedBy: production.collectedBy,
          notes: production.notes || '',
        });
      } else {
        setFormData({
          date: formatDateISO(new Date().toISOString()),
          shedId: '',
          eggsCollected: 0,
          crackedRejected: 0,
          collectedBy: '',
          notes: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, production]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'eggsCollected' || name === 'crackedRejected' ? parseInt(value) || 0 : value,
    }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const newErrors: Partial<CreateEggProductionData> = {};
    
    if (!formData.shedId) newErrors.shedId = 'Shed is required';
    if (!formData.collectedBy.trim()) newErrors.collectedBy = 'Collected By is required';
    if (formData.eggsCollected < 0) newErrors.eggsCollected = 'Eggs collected cannot be negative';
    if (formData.crackedRejected < 0) newErrors.crackedRejected = 'Cracked/Rejected cannot be negative';
    if (!formData.date) newErrors.date = 'Date is required';
    
    // Validate eggs collected >= cracked
    if (formData.eggsCollected < formData.crackedRejected) {
      newErrors.crackedRejected = 'Cracked/Rejected eggs cannot exceed total eggs collected';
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
                  {production ? '✏️' : '🥚'}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                {production ? 'Edit Egg Collection' : 'Record Egg Collection'}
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

              {/* Shed Selection */}
              <div>
                <label htmlFor="shedId" className="block text-sm font-medium text-gray-700 mb-1">
                  Shed <span className="text-red-500">*</span>
                </label>
                <select
                  id="shedId"
                  name="shedId"
                  value={formData.shedId}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.shedId ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                  disabled={isLoading}
                >
                  <option value="">Select a shed</option>
                  {sheds.map(shed => (
                    <option key={shed.id} value={shed.id}>
                      {shed.name} - {shed.location}
                    </option>
                  ))}
                </select>
                {errors.shedId && <p className="mt-1 text-sm text-red-600">{errors.shedId}</p>}
              </div>

              {/* Eggs Collected */}
              <div>
                <label htmlFor="eggsCollected" className="block text-sm font-medium text-gray-700 mb-1">
                  Eggs Collected <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="eggsCollected"
                  name="eggsCollected"
                  value={formData.eggsCollected}
                  onChange={handleChange}
                  min="0"
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.eggsCollected ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  required
                  disabled={isLoading}
                />
                {errors.eggsCollected && <p className="mt-1 text-sm text-red-600">{errors.eggsCollected}</p>}
              </div>

              {/* Cracked/Rejected */}
              <div>
                <label htmlFor="crackedRejected" className="block text-sm font-medium text-gray-700 mb-1">
                  Cracked/Rejected
                </label>
                <input
                  type="number"
                  id="crackedRejected"
                  name="crackedRejected"
                  value={formData.crackedRejected}
                  onChange={handleChange}
                  min="0"
                  max={formData.eggsCollected}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.crackedRejected ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  disabled={isLoading}
                />
                {errors.crackedRejected && <p className="mt-1 text-sm text-red-600">{errors.crackedRejected}</p>}
              </div>

              {/* Collected By */}
              <div>
                <label htmlFor="collectedBy" className="block text-sm font-medium text-gray-700 mb-1">
                  Collected By <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="collectedBy"
                  name="collectedBy"
                  value={formData.collectedBy}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.collectedBy ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Staff member name"
                  required
                  disabled={isLoading}
                />
                {errors.collectedBy && <p className="mt-1 text-sm text-red-600">{errors.collectedBy}</p>}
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
                  placeholder="Any additional information about the egg collection..."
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
                {isLoading ? 'Saving...' : (production ? 'Save Changes' : 'Record Collection')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
