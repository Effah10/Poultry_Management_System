'use client';

import { useState, useEffect } from 'react';
import { Shed } from '../../types/shed';
import { Purchase } from '../../types/purchase';
import { CreateLivestockAssignmentData } from '../../types/livestock-assignment';
import { XMarkIcon, BuildingOfficeIcon } from '@heroicons/react/24/outline';
import { listPurchases } from '../../lib/api/purchases';

interface LivestockAssignmentModalProps {
  shed: Shed | null;
  onClose: () => void;
  onAssign: (data: CreateLivestockAssignmentData) => void;
}

export default function LivestockAssignmentModal({ shed, onClose, onAssign }: LivestockAssignmentModalProps) {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [selectedPurchaseId, setSelectedPurchaseId] = useState<string>('');
  const [animalId, setAnimalId] = useState<string>('');
  const [batchId, setBatchId] = useState<string>('');
  const [assignedDate, setAssignedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>('');
  const [errors, setErrors] = useState<{ purchaseId?: string; animalId?: string }>({});
  const [isLoadingPurchases, setIsLoadingPurchases] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    if (shed) {
      setAnimalId('');
      setBatchId('');
      setNotes('');
      setSelectedPurchaseId('');
      setAssignedDate(new Date().toISOString().split('T')[0]);
      setErrors({});
      fetchPurchases();
    }
  }, [shed]);

  const fetchPurchases = async () => {
    setIsLoadingPurchases(true);
    try {
      const response = await listPurchases({ page: 1, pageSize: 100, sortBy: 'date', sortOrder: 'desc' });
      setPurchases(response.data);
    } catch (error) {
      console.error('Failed to fetch purchases:', error);
    } finally {
      setIsLoadingPurchases(false);
    }
  };

  const validate = () => {
    const newErrors: { purchaseId?: string; animalId?: string } = {};
    if (!selectedPurchaseId) {
      newErrors.purchaseId = 'Please select a purchase.';
    }
    if (!animalId.trim()) {
      newErrors.animalId = 'Animal ID is required.';
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (shed && selectedPurchaseId) {
      setIsAssigning(true);
      try {
        await onAssign({
          purchaseId: selectedPurchaseId,
          shedId: shed.id,
          animalId: animalId.trim(),
          batchId: batchId.trim() || undefined,
          assignedDate,
          notes: notes.trim() || undefined,
        });
        onClose();
      } finally {
        setIsAssigning(false);
      }
    }
  };

  if (!shed) return null;

  const selectedPurchase = purchases.find(p => p.id === selectedPurchaseId);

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
                <BuildingOfficeIcon className="w-5 h-5 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Assign Livestock to {shed.name}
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
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">
                Assigning livestock to: <span className="font-semibold text-teal-600">{shed.name}</span> (Capacity: {shed.capacity}, Current: {shed.assignedLivestockCount})
              </p>
            </div>

            {/* Purchase Selection */}
            <div>
              <label htmlFor="purchase" className="block text-sm font-medium text-gray-700 mb-1">
                Select Purchase <span className="text-red-500">*</span>
              </label>
              <select
                id="purchase"
                name="purchase"
                value={selectedPurchaseId}
                onChange={(e) => setSelectedPurchaseId(e.target.value)}
                className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                  errors.purchaseId ? 'border-red-500' : 'border-gray-300'
                }`}
                disabled={isLoadingPurchases || isAssigning}
              >
                <option value="">{isLoadingPurchases ? 'Loading purchases...' : 'Select a purchase'}</option>
                {purchases.map(purchase => (
                  <option key={purchase.id} value={purchase.id}>
                    {purchase.itemName} - {purchase.category} (Qty: {purchase.quantity})
                  </option>
                ))}
              </select>
              {errors.purchaseId && <p className="mt-1 text-sm text-red-600">{errors.purchaseId}</p>}
            </div>

            {/* Animal ID */}
            <div>
              <label htmlFor="animalId" className="block text-sm font-medium text-gray-700 mb-1">
                Animal ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="animalId"
                name="animalId"
                value={animalId}
                onChange={(e) => setAnimalId(e.target.value)}
                className={`block w-full px-3 py-2 border rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500 ${
                  errors.animalId ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., CHK-001"
                disabled={isAssigning}
              />
              {errors.animalId && <p className="mt-1 text-sm text-red-600">{errors.animalId}</p>}
            </div>

            {/* Batch ID (Optional) */}
            <div>
              <label htmlFor="batchId" className="block text-sm font-medium text-gray-700 mb-1">
                Batch ID (Optional)
              </label>
              <input
                type="text"
                id="batchId"
                name="batchId"
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                placeholder="e.g., BATCH-001"
                disabled={isAssigning}
              />
            </div>

            {/* Assignment Date */}
            <div>
              <label htmlFor="assignedDate" className="block text-sm font-medium text-gray-700 mb-1">
                Assignment Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="assignedDate"
                name="assignedDate"
                value={assignedDate}
                onChange={(e) => setAssignedDate(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                disabled={isAssigning}
              />
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                id="notes"
                name="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-teal-500 focus:border-teal-500"
                placeholder="Add any specific notes for this assignment..."
                disabled={isAssigning}
              ></textarea>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                disabled={isAssigning}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50"
                disabled={isAssigning}
              >
                {isAssigning ? 'Assigning...' : 'Assign Livestock'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
