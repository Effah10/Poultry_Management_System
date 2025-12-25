'use client';

import { useState, useEffect } from 'react';
import { FeedUsage, CreateFeedUsageData, Food, Shed } from '../../types/food';
import { Shed as ShedType } from '../../types/shed';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { formatDateISO } from '../../lib/utils/date';

interface FeedUsageFormProps {
  usage?: FeedUsage | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateFeedUsageData) => void;
  isLoading: boolean;
  food: Food[];
  sheds: ShedType[];
}

export default function FeedUsageForm({ usage, isOpen, onClose, onSubmit, isLoading, food, sheds }: FeedUsageFormProps) {
  const [formData, setFormData] = useState<CreateFeedUsageData>({
    date: formatDateISO(new Date().toISOString()),
    shedId: '',
    feedId: '',
    quantityUsed: 0,
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<CreateFeedUsageData>>({});
  const [selectedFeed, setSelectedFeed] = useState<Food | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (usage) {
        setFormData({
          date: usage.date,
          shedId: usage.shedId,
          feedId: usage.feedId,
          quantityUsed: usage.quantityUsed,
          notes: usage.notes || '',
        });
        const feed = food.find(f => f.id === usage.feedId);
        setSelectedFeed(feed || null);
      } else {
        setFormData({
          date: formatDateISO(new Date().toISOString()),
          shedId: '',
          feedId: '',
          quantityUsed: 0,
          notes: '',
        });
        setSelectedFeed(null);
      }
      setErrors({});
    }
  }, [isOpen, usage, food]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantityUsed' ? parseInt(value) || 0 : value,
    }));
    setErrors(prev => ({ ...prev, [name]: undefined }));

    // Update selected feed when feed selection changes
    if (name === 'feedId') {
      const feed = food.find(f => f.id === value);
      setSelectedFeed(feed || null);
    }
  };

  const validate = () => {
    const newErrors: Partial<CreateFeedUsageData> = {};
    
    if (!formData.shedId) newErrors.shedId = 'Shed is required';
    if (!formData.feedId) newErrors.feedId = 'Feed type is required';
    if (formData.quantityUsed <= 0) newErrors.quantityUsed = 'Quantity must be greater than 0';
    if (!formData.date) newErrors.date = 'Date is required';
    
    // Check if there's enough stock
    if (selectedFeed && formData.quantityUsed > selectedFeed.quantity) {
      newErrors.quantityUsed = `Insufficient stock. Available: ${selectedFeed.quantity} ${selectedFeed.unit}`;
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
                  {usage ? '✏️' : '+'}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                {usage ? 'Edit Feed Usage' : 'Record Feed Usage'}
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

              {/* Feed Selection */}
              <div>
                <label htmlFor="feedId" className="block text-sm font-medium text-gray-700 mb-1">
                  Feed Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="feedId"
                  name="feedId"
                  value={formData.feedId}
                  onChange={handleChange}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.feedId ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                  disabled={isLoading}
                >
                  <option value="">Select a feed type</option>
                  {food.map(feed => (
                    <option key={feed.id} value={feed.id}>
                      {feed.name} ({feed.type}) - {feed.quantity} {feed.unit} available
                    </option>
                  ))}
                </select>
                {errors.feedId && <p className="mt-1 text-sm text-red-600">{errors.feedId}</p>}
              </div>

              {/* Quantity Used */}
              <div>
                <label htmlFor="quantityUsed" className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity Used <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="quantityUsed"
                  name="quantityUsed"
                  value={formData.quantityUsed}
                  onChange={handleChange}
                  min="1"
                  max={selectedFeed?.quantity || undefined}
                  className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                    errors.quantityUsed ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  required
                  disabled={isLoading}
                />
                {selectedFeed && (
                  <p className="mt-1 text-sm text-gray-500">
                    Available: {selectedFeed.quantity} {selectedFeed.unit}
                  </p>
                )}
                {errors.quantityUsed && <p className="mt-1 text-sm text-red-600">{errors.quantityUsed}</p>}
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
                  placeholder="Any additional information about the feed usage..."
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
                {isLoading ? 'Saving...' : (usage ? 'Save Changes' : 'Record Usage')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
