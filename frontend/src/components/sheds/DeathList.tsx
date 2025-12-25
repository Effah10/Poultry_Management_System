'use client';

import { useState, useEffect } from 'react';
import { DeathRecord, CreateDeathRecordData } from '../../types/livestock-assignment';
import { Shed } from '../../types/shed';
import { 
  listDeathRecords,
  createDeathRecord,
  updateDeathRecord,
  deleteDeathRecord
} from '../../lib/api/livestock-assignments';
import { listSheds } from '../../lib/api/sheds';
import { 
  ExclamationTriangleIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  Bars3Icon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';
import { formatDate } from '../../lib/utils/date';
import ConfirmModal from '../common/ConfirmModal';
import DeathRecordForm from './DeathRecordForm';

export default function DeathList() {
  const [deathRecords, setDeathRecords] = useState<DeathRecord[]>([]);
  const [sheds, setSheds] = useState<Shed[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    record: DeathRecord | null;
  }>({ isOpen: false, record: null });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<DeathRecord | null>(null);
  const [isFormLoading, setIsFormLoading] = useState(false);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [deathData, shedsData] = await Promise.all([
        listDeathRecords(),
        listSheds({ page: 1, pageSize: 100 })
      ]);
      setDeathRecords(deathData);
      setSheds(shedsData.data);
    } catch (error) {
      console.error('Error loading data:', error);
      showMessage('error', 'Failed to load death records');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleEdit = (record: DeathRecord) => {
    setEditingRecord(record);
    setIsFormOpen(true);
  };

  const handleDelete = (record: DeathRecord) => {
    setDeleteConfirm({ isOpen: true, record });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.record) return;

    try {
      await deleteDeathRecord(deleteConfirm.record.id);
      setDeathRecords(prev => prev.filter(record => record.id !== deleteConfirm.record!.id));
      showMessage('success', 'Death record deleted successfully');
      
      // Notify parent components that shed counts need to be updated
      window.dispatchEvent(new CustomEvent('shedDataChanged'));
      window.dispatchEvent(new CustomEvent('mortalityDataChanged'));
    } catch (error) {
      console.error('Error deleting death record:', error);
      showMessage('error', 'Failed to delete death record');
    } finally {
      setDeleteConfirm({ isOpen: false, record: null });
    }
  };

  const handleSave = async (data: CreateDeathRecordData) => {
    setIsFormLoading(true);
    try {
      if (editingRecord) {
        // Update existing record
        const updatedRecord = await updateDeathRecord(editingRecord.id, data);
        setDeathRecords(prev => prev.map(record =>
          record.id === editingRecord.id ? updatedRecord : record
        ));
        showMessage('success', 'Death record updated successfully');
      } else {
        // Create new record
        const newRecord = await createDeathRecord(data);
        setDeathRecords(prev => [...prev, newRecord]);
        showMessage('success', 'Death record created successfully');
      }
      setIsFormOpen(false);
      setEditingRecord(null);
      
      // Notify parent components that shed counts need to be updated
      // This will trigger a refresh in the shed list
      window.dispatchEvent(new CustomEvent('shedDataChanged'));
      window.dispatchEvent(new CustomEvent('mortalityDataChanged'));
    } catch (error) {
      console.error('Error saving death record:', error);
      showMessage('error', 'Failed to save death record');
    } finally {
      setIsFormLoading(false);
    }
  };

  const getShedName = (shedId: string) => {
    const shed = sheds.find(s => s.id === shedId);
    return shed ? shed.name : 'Unknown Shed';
  };

  return (
    <div className="space-y-0">
      {/* Dark Header Bar */}
      <div className="bg-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Bars3Icon className="w-6 h-6 text-white mr-3" />
            <h1 className="text-xl font-semibold text-white">Death List</h1>
          </div>
          <button
            onClick={() => {
              setEditingRecord(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Add Death Record
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="bg-white px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Deaths */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Deaths</p>
                <p className="text-2xl font-bold text-gray-900">{deathRecords.length}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          {/* This Week Deaths */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-2xl font-bold text-gray-900">
                  {deathRecords.filter(record => {
                    const recordDate = new Date(record.deathDate);
                    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                    return recordDate >= weekAgo;
                  }).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          {/* Disease Deaths */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Disease</p>
                <p className="text-2xl font-bold text-gray-900">
                  {deathRecords.filter(record => record.cause.toLowerCase().includes('disease')).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Accident Deaths */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Accident</p>
                <p className="text-2xl font-bold text-gray-900">
                  {deathRecords.filter(record => record.cause.toLowerCase().includes('accident')).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Animal/Batch ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Shed Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date of Death
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cause
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {deathRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{record.animalId}</div>
                          {record.batchId && (
                            <div className="text-sm text-gray-500">Batch: {record.batchId}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getShedName(record.shedId)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(record.deathDate)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          record.cause.toLowerCase().includes('disease') 
                            ? 'bg-red-100 text-red-800'
                            : record.cause.toLowerCase().includes('accident')
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {record.cause}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                        {record.notes || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(record)}
                            className="text-teal-600 hover:text-teal-900"
                            title="Edit Record"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(record)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Record"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4 px-6 py-4">
              {deathRecords.map((record) => (
                <div key={record.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all ease-in-out duration-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">{record.animalId}</h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          record.cause.toLowerCase().includes('disease') 
                            ? 'bg-red-100 text-red-800'
                            : record.cause.toLowerCase().includes('accident')
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {record.cause}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-2 text-sm">
                        <div>
                          <span className="font-medium">Shed:</span> {getShedName(record.shedId)}
                        </div>
                        <div>
                          <span className="font-medium">Date:</span> {formatDate(record.deathDate)}
                        </div>
                        {record.batchId && (
                          <div>
                            <span className="font-medium">Batch:</span> {record.batchId}
                          </div>
                        )}
                        {record.notes && (
                          <div>
                            <span className="font-medium">Notes:</span> {record.notes}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(record)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-md transition-colors"
                        title="Edit Record"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(record)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Record"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Messages */}
      {message && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
          message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {message.text}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, record: null })}
        onConfirm={confirmDelete}
        title="Delete Death Record"
        message={`Are you sure you want to delete the death record for animal "${deleteConfirm.record?.animalId}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      {/* Death Record Form Modal */}
      <DeathRecordForm
        record={editingRecord}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingRecord(null);
        }}
        onSubmit={handleSave}
        isLoading={isFormLoading}
      />
    </div>
  );
}
