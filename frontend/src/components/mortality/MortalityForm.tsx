'use client';

import { useState, useEffect } from 'react';
import { MortalityRecord, CreateMortalityData } from '../../types/mortality';
import { Shed } from '../../types/shed';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { formatDateISO } from '../../lib/utils/date';

interface MortalityFormProps {
  mortality?: MortalityRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateMortalityData) => void;
  isLoading: boolean;
  sheds: Shed[];
}

export default function MortalityForm({ mortality, isOpen, onClose, onSubmit, isLoading, sheds }: MortalityFormProps) {
  const [formData, setFormData] = useState<CreateMortalityData>({
    animalId: '',
    shedId: '',
    dateOfDeath: formatDateISO(new Date().toISOString()),
    causeOfDeath: 'Disease',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<CreateMortalityData>>({});

  useEffect(() => {
    if (isOpen) {
      if (mortality) {
        setFormData({
          animalId: mortality.animalId,
          shedId: mortality.shedId,
          dateOfDeath: mortality.dateOfDeath,
          causeOfDeath: mortality.causeOfDeath,
          notes: mortality.notes || '',
        });
      } else {
        setFormData({
          animalId: '',
          shedId: '',
          dateOfDeath: formatDateISO(new Date().toISOString()),
          causeOfDeath: 'Disease',
          notes: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, mortality]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const newErrors: Partial<CreateMortalityData> = {};
    
    if (!formData.animalId.trim()) newErrors.animalId = 'Animal ID is required';
    if (!formData.shedId) newErrors.shedId = 'Shed is required';
    if (!formData.dateOfDeath) newErrors.dateOfDeath = 'Date of death is required';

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
                  {mortality ? '✏️' : '💀'}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                {mortality ? 'Edit Mortality Record' : 'Record Animal Death'}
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
                  Animal ID / Tag <span className="text-red-500">*</span>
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
                  placeholder="e.g., CH-001, BIRD-123"
                  required
                  disabled={isLoading}
                />
                {errors.animalId && <p className="mt-1 text-sm text-red-600">{errors.animalId}</p>}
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

              {/* Date of Death */}
              <div>
                <label htmlFor="dateOfDeath" className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Death <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="dateOfDeath"
                  name="dateOfDeath"
                  value={formData.dateOfDeath}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.dateOfDeath ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                  disabled={isLoading}
                />
                {errors.dateOfDeath && <p className="mt-1 text-sm text-red-600">{errors.dateOfDeath}</p>}
              </div>

              {/* Cause of Death */}
              <div>
                <label htmlFor="causeOfDeath" className="block text-sm font-medium text-gray-700 mb-1">
                  Cause of Death <span className="text-red-500">*</span>
                </label>
                <select
                  id="causeOfDeath"
                  name="causeOfDeath"
                  value={formData.causeOfDeath}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  required
                  disabled={isLoading}
                >
                  <option value="Disease">Disease</option>
                  <option value="Accident">Accident</option>
                  <option value="Natural">Natural</option>
                  <option value="Predator">Predator</option>
                  <option value="Heat Stress">Heat Stress</option>
                  <option value="Cold Stress">Cold Stress</option>
                  <option value="Other">Other</option>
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
                  placeholder="Additional details about the death (symptoms, circumstances, etc.)..."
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
                {isLoading ? 'Saving...' : (mortality ? 'Save Changes' : 'Record Death')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
