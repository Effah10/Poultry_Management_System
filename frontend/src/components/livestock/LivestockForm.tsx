'use client';

import { useState, useEffect } from 'react';
import { Livestock, CreateLivestockData } from '../../types/livestock';
import { createLivestock, updateLivestock } from '../../lib/api/livestock';
import { listSheds } from '../../lib/api/sheds';
import { Shed } from '../../types/shed';

interface LivestockFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  livestock?: Livestock | null;
}

export default function LivestockForm({
  isOpen,
  onClose,
  onSuccess,
  livestock,
}: LivestockFormProps) {
  const [formData, setFormData] = useState<CreateLivestockData>({
    tag: '',
    breed: '',
    ageWeeks: 0,
    count: 0,
    shedId: '',
    shedName: '',
    healthStatus: 'Healthy',
    arrivalDate: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [errors, setErrors] = useState<Partial<CreateLivestockData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [sheds, setSheds] = useState<Shed[]>([]);
  const [isLoadingSheds, setIsLoadingSheds] = useState(false);

  // Predefined options
  const breeds = [
    'Rhode Island Red',
    'Leghorn',
    'Sussex',
    'Orpington',
    'Wyandotte',
    'Plymouth Rock',
    'Australorp',
    'Brahma',
  ];

  // Fetch sheds from API
  useEffect(() => {
    const fetchSheds = async () => {
      setIsLoadingSheds(true);
      try {
        const response = await listSheds({ page: 1, pageSize: 100 });
        setSheds(response.data || []);
      } catch (error) {
        console.error('Error fetching sheds:', error);
        // Fallback to empty array if fetch fails
        setSheds([]);
      } finally {
        setIsLoadingSheds(false);
      }
    };

    if (isOpen) {
      fetchSheds();
    }
  }, [isOpen]);

  const healthStatuses: Array<'Healthy' | 'Sick' | 'Quarantined'> = [
    'Healthy',
    'Sick',
    'Quarantined',
  ];

  // Initialize form data when livestock prop changes
  useEffect(() => {
    if (livestock) {
      setFormData({
        tag: livestock.tag,
        breed: livestock.breed,
        ageWeeks: livestock.ageWeeks,
        count: livestock.count,
        shedId: livestock.shedId || '',
        shedName: livestock.shedName || '',
        healthStatus: livestock.healthStatus,
        arrivalDate: livestock.arrivalDate,
        notes: livestock.notes || '',
      });
    } else {
      setFormData({
        tag: '',
        breed: '',
        ageWeeks: 0,
        count: 0,
        shedId: '',
        shedName: '',
        healthStatus: 'Healthy',
        arrivalDate: new Date().toISOString().split('T')[0],
        notes: '',
      });
    }
    setErrors({});
  }, [livestock, isOpen]);

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateLivestockData> = {};

    if (!formData.tag.trim()) {
      newErrors.tag = 'Tag is required';
    }

    if (!formData.breed.trim()) {
      newErrors.breed = 'Breed is required';
    }

    if (formData.count <= 0) {
      newErrors.count = 'Count must be greater than 0';
    }

    if (formData.ageWeeks < 0) {
      newErrors.ageWeeks = 'Age cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Update shed name when shed ID changes
      const selectedShed = sheds.find(shed => shed.id === formData.shedId);
      const submitData: CreateLivestockData = {
        tag: formData.tag.trim(),
        breed: formData.breed.trim(),
        ageWeeks: formData.ageWeeks,
        count: formData.count,
        healthStatus: formData.healthStatus,
        arrivalDate: formData.arrivalDate,
        shedId: formData.shedId && formData.shedId.trim() ? formData.shedId.trim() : undefined,
        shedName: selectedShed?.name || undefined,
        notes: formData.notes && formData.notes.trim() ? formData.notes.trim() : undefined,
      };

      if (livestock) {
        await updateLivestock(livestock.id, submitData);
      } else {
        await createLivestock(submitData);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving livestock:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save livestock';
      setErrors({ 
        ...errors, 
        tag: errorMessage.includes('tag') ? errorMessage : undefined,
        breed: errorMessage.includes('breed') ? errorMessage : undefined,
      });
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateLivestockData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleShedChange = (shedId: string) => {
    const selectedShed = sheds.find(shed => shed.id === shedId);
    setFormData(prev => ({
      ...prev,
      shedId,
      shedName: selectedShed?.name || '',
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0" onClick={onClose} />
      
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-2xl transform overflow-hidden rounded-lg bg-white shadow-2xl border border-gray-200">
          {/* Teal Header */}
          <div className="bg-teal-600 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center mr-3">
                <span className="text-teal-600 font-bold text-lg">
                  {livestock ? '✏️' : '+'}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                {livestock ? 'Edit Livestock' : 'Add New Livestock'}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50 rounded-md p-1"
              aria-label="Close modal"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tag */}
              <div>
                <label htmlFor="tag" className="block text-sm font-medium text-gray-700 mb-1">
                  Tag *
                </label>
                <input
                  type="text"
                  id="tag"
                  value={formData.tag}
                  onChange={(e) => handleInputChange('tag', e.target.value)}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.tag ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="e.g., CHK-001"
                />
                {errors.tag && (
                  <p className="mt-1 text-sm text-red-600">{errors.tag}</p>
                )}
              </div>

              {/* Breed */}
              <div>
                <label htmlFor="breed" className="block text-sm font-medium text-gray-700 mb-1">
                  Breed *
                </label>
                <select
                  id="breed"
                  value={formData.breed}
                  onChange={(e) => handleInputChange('breed', e.target.value)}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.breed ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select Breed</option>
                  {breeds.map((breed) => (
                    <option key={breed} value={breed}>
                      {breed}
                    </option>
                  ))}
                </select>
                {errors.breed && (
                  <p className="mt-1 text-sm text-red-600">{errors.breed}</p>
                )}
              </div>

              {/* Age in Weeks */}
              <div>
                <label htmlFor="ageWeeks" className="block text-sm font-medium text-gray-700 mb-1">
                  Age (weeks)
                </label>
                <input
                  type="number"
                  id="ageWeeks"
                  min="0"
                  value={formData.ageWeeks}
                  onChange={(e) => handleInputChange('ageWeeks', parseInt(e.target.value) || 0)}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.ageWeeks ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.ageWeeks && (
                  <p className="mt-1 text-sm text-red-600">{errors.ageWeeks}</p>
                )}
              </div>

              {/* Count */}
              <div>
                <label htmlFor="count" className="block text-sm font-medium text-gray-700 mb-1">
                  Count *
                </label>
                <input
                  type="number"
                  id="count"
                  min="1"
                  value={formData.count}
                  onChange={(e) => handleInputChange('count', parseInt(e.target.value) || 0)}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.count ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.count && (
                  <p className="mt-1 text-sm text-red-600">{errors.count}</p>
                )}
              </div>

              {/* Shed */}
              <div>
                <label htmlFor="shed" className="block text-sm font-medium text-gray-700 mb-1">
                  Shed
                </label>
                <select
                  id="shed"
                  value={formData.shedId}
                  onChange={(e) => handleShedChange(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                >
                  <option value="">Select Shed</option>
                  {sheds.map((shed) => (
                    <option key={shed.id} value={shed.id}>
                      {shed.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Health Status */}
              <div>
                <label htmlFor="healthStatus" className="block text-sm font-medium text-gray-700 mb-1">
                  Health Status
                </label>
                <select
                  id="healthStatus"
                  value={formData.healthStatus}
                  onChange={(e) => handleInputChange('healthStatus', e.target.value as any)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                >
                  {healthStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Arrival Date */}
              <div className="md:col-span-2">
                <label htmlFor="arrivalDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Arrival Date
                </label>
                <input
                  type="date"
                  id="arrivalDate"
                  value={formData.arrivalDate}
                  onChange={(e) => handleInputChange('arrivalDate', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                />
              </div>

              {/* Notes */}
              <div className="md:col-span-2">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  placeholder="Additional notes about this livestock..."
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Saving...
                  </div>
                ) : (
                  livestock ? 'Update' : 'Create'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
