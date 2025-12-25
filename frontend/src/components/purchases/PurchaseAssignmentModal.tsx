'use client';

import { useState, useEffect } from 'react';
import { Purchase } from '@/types/purchase';
import { Shed } from '@/types/shed';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface PurchaseAssignmentModalProps {
  purchase: Purchase | null;
  onClose: () => void;
  onAssign: (shedId: string, assignedQuantity: number, notes?: string) => Promise<void>;
}

export default function PurchaseAssignmentModal({ purchase, onClose, onAssign }: PurchaseAssignmentModalProps) {
  const [sheds, setSheds] = useState<Shed[]>([]);
  const [selectedShedId, setSelectedShedId] = useState('');
  const [assignedQuantity, setAssignedQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (purchase) {
      setAssignedQuantity(purchase.quantity);
      loadSheds();
    }
  }, [purchase]);

  const loadSheds = async () => {
    try {
      const response = await fetch('/api/sheds?page=1&pageSize=100');
      if (response.ok) {
        const data = await response.json();
        setSheds(data.data);
      }
    } catch (error) {
      console.error('Error loading sheds:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedShedId || assignedQuantity <= 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onAssign(selectedShedId, assignedQuantity, notes);
      onClose();
    } catch (error) {
      console.error('Error assigning purchase:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!purchase) return null;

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
        <div className="relative w-full max-w-2xl transform overflow-hidden rounded-lg bg-white shadow-2xl border border-gray-200">
          {/* Teal Header */}
          <div className="bg-teal-600 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center mr-3">
                <span className="text-teal-600 font-bold text-lg">📦</span>
              </div>
              <h3 className="text-lg font-semibold text-white">
                Assign Purchase to Shed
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

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-6">
            {/* Purchase Info */}
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Purchase Details</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Item:</span> {purchase.itemName}
                </div>
                <div>
                  <span className="font-medium">Category:</span> {purchase.category}
                </div>
                <div>
                  <span className="font-medium">Supplier:</span> {purchase.supplier}
                </div>
                <div>
                  <span className="font-medium">Total Quantity:</span> {purchase.quantity}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {/* Select Shed */}
              <div>
                <label htmlFor="shedId" className="block text-sm font-medium text-gray-700 mb-1">
                  Select Shed *
                </label>
                {isLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-600"></div>
                  </div>
                ) : (
                  <select
                    id="shedId"
                    value={selectedShedId}
                    onChange={(e) => setSelectedShedId(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                    required
                  >
                    <option value="">Choose a shed...</option>
                    {sheds.map((shed) => (
                      <option key={shed.id} value={shed.id}>
                        {shed.name} - {shed.location} (Capacity: {shed.capacity}, Available: {shed.capacity - shed.assignedLivestockCount})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Assigned Quantity */}
              <div>
                <label htmlFor="assignedQuantity" className="block text-sm font-medium text-gray-700 mb-1">
                  Assigned Quantity *
                </label>
                <input
                  type="number"
                  id="assignedQuantity"
                  value={assignedQuantity}
                  onChange={(e) => setAssignedQuantity(parseInt(e.target.value) || 0)}
                  min="1"
                  max={purchase.quantity}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  required
                />
                <p className="mt-1 text-sm text-gray-500">
                  Maximum available: {purchase.quantity}
                </p>
              </div>

              {/* Notes */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                  placeholder="Add any notes about this assignment..."
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !selectedShedId || assignedQuantity <= 0}
                className="px-4 py-2 text-sm font-medium text-white bg-teal-600 border border-transparent rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
              >
                {isSubmitting ? 'Assigning...' : 'Assign to Shed'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
