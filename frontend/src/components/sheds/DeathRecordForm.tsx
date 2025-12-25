'use client';

import { useState, useEffect } from 'react';
import { DeathRecord, CreateDeathRecordData } from '../../types/livestock-assignment';
import { Shed } from '../../types/shed';
import { XMarkIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { listSheds } from '../../lib/api/sheds';

interface DeathRecordFormProps {
  record?: DeathRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateDeathRecordData) => void;
  isLoading: boolean;
}

export default function DeathRecordForm({ record, isOpen, onClose, onSubmit, isLoading }: DeathRecordFormProps) {
  const [formData, setFormData] = useState<CreateDeathRecordData>({
    animalId: '',
    batchId: '',
    shedId: '',
    deathDate: new Date().toISOString().split('T')[0],
    cause: '',
    notes: '',
  });
  const [sheds, setSheds] = useState<Shed[]>([]);
  const [errors, setErrors] = useState<Partial<CreateDeathRecordData>>({});

  useEffect(() => {
    if (isOpen) {
      if (record) {
        setFormData({
          animalId: record.animalId,
          batchId: record.batchId || '',
          shedId: record.shedId,
          deathDate: record.deathDate.split('T')[0],
          cause: record.cause,
          notes: record.notes || '',
        });
      } else {
        setFormData({
          animalId: '',
          batchId: '',
          shedId: '',
          deathDate: new Date().toISOString().split('T')[0],
          cause: '',
          notes: '',
        });
      }
      setErrors({});
      fetchSheds();
    }
  }, [isOpen, record]);

  const fetchSheds = async () => {
    try {
      const response = await listSheds({ page: 1, pageSize: 100 });
      setSheds(response.data);
    } catch (error) {
      console.error('Failed to fetch sheds:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const newErrors: Partial<CreateDeathRecordData> = {};
    if (!formData.animalId.trim()) newErrors.animalId = 'Animal ID is required';
    if (!formData.shedId) newErrors.shedId = 'Shed is required';
    if (!formData.deathDate) newErrors.deathDate = 'Death date is required';
    if (!formData.cause.trim()) newErrors.cause = 'Cause is required';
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
                <ExclamationTriangleIcon className="w-5 h-5 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                {record ? 'Edit Death Record' : 'Add Death Record'}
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
              {/* Animal ID */}
              <div>
                <label htmlFor="animalId" className="block text-sm font-medium text-gray-700 mb-1">
                  Animal ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="animalId"
                  name="animalId"
                  value={formData.animalId}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.animalId ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., CHK-001"
                  required
                />
                {errors.animalId && <p className="mt-1 text-sm text-red-600">{errors.animalId}</p>}
              </div>

              {/* Batch ID */}
              <div>
                <label htmlFor="batchId" className="block text-sm font-medium text-gray-700 mb-1">
                  Batch ID (Optional)
                </label>
                <input
                  type="text"
                  id="batchId"
                  name="batchId"
                  value={formData.batchId}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  placeholder="e.g., BATCH-001"
                />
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
                >
                  <option value="">Select a shed</option>
                  {sheds.map(shed => (
                    <option key={shed.id} value={shed.id}>
                      {shed.name} ({shed.location})
                    </option>
                  ))}
                </select>
                {errors.shedId && <p className="mt-1 text-sm text-red-600">{errors.shedId}</p>}
              </div>

              {/* Death Date */}
              <div>
                <label htmlFor="deathDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Death Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="deathDate"
                  name="deathDate"
                  value={formData.deathDate}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.deathDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.deathDate && <p className="mt-1 text-sm text-red-600">{errors.deathDate}</p>}
              </div>

              {/* Cause */}
              <div className="md:col-span-2">
                <label htmlFor="cause" className="block text-sm font-medium text-gray-700 mb-1">
                  Cause of Death <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="cause"
                  name="cause"
                  value={formData.cause}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.cause ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Disease, Accident, Natural causes"
                  required
                />
                {errors.cause && <p className="mt-1 text-sm text-red-600">{errors.cause}</p>}
              </div>

              {/* Notes */}
              <div className="md:col-span-2">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  placeholder="Additional details about the death..."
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
                {isLoading ? 'Saving...' : (record ? 'Update Record' : 'Add Record')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
