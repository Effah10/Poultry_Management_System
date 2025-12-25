'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../components/AuthProvider';
import { useTranslation } from '../../../hooks/useTranslation';
import DashboardLayout from '../../../components/DashboardLayout';
import { 
  ArrowLeftIcon,
  DocumentArrowDownIcon,
  DocumentArrowUpIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  CheckIcon,
  XMarkIcon,
  TableCellsIcon,
  DocumentTextIcon,
  CloudArrowDownIcon,
  CloudArrowUpIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface ImportedData {
  type: 'csv' | 'json';
  data: any;
  filename: string;
  size: number;
}

export default function DataManagementPage() {
  const { authState, isLoading: authLoading } = useAuth();
  const t = useTranslation();
  const router = useRouter();
  
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<'csv' | 'pdf' | null>(null);
  const [importedData, setImportedData] = useState<ImportedData | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!authLoading && !authState.isAuthenticated) {
      router.push('/login');
    }
  }, [authState.isAuthenticated, authLoading, router]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleExportCSV = async () => {
    setIsExporting(true);
    setExportType('csv');
    
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create dummy CSV data
      const csvData = `Name,Age,Breed,Status,Last Updated
Chicken 1,2,Leghorn,Active,2024-01-15
Chicken 2,1,Rhode Island Red,Active,2024-01-14
Chicken 3,3,Orpington,Inactive,2024-01-13
Chicken 4,1,Sussex,Active,2024-01-12
Chicken 5,2,Australorp,Active,2024-01-11`;

      // Create and download file
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `poultry-data-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showToast('success', 'Data exported to CSV successfully!');
    } catch (error) {
      showToast('error', 'Failed to export CSV data. Please try again.');
    } finally {
      setIsExporting(false);
      setExportType(null);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    setExportType('pdf');
    
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Create dummy PDF data (simplified)
      const pdfData = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
100 700 Td
(Poultry Management Data) Tj
ET
endstream
endobj

xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000204 00000 n 
trailer
<<
/Size 5
/Root 1 0 R
>>
startxref
297
%%EOF`;

      // Create and download file
      const blob = new Blob([pdfData], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `poultry-data-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      showToast('success', 'Data exported to PDF successfully!');
    } catch (error) {
      showToast('error', 'Failed to export PDF data. Please try again.');
    } finally {
      setIsExporting(false);
      setExportType(null);
    }
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const filename = file.name;
        const size = file.size;
        
        let data: any;
        let type: 'csv' | 'json';
        
        if (filename.endsWith('.json')) {
          data = JSON.parse(content);
          type = 'json';
        } else if (filename.endsWith('.csv')) {
          // Parse CSV data
          const lines = content.split('\n');
          const headers = lines[0].split(',');
          const rows = lines.slice(1).filter(line => line.trim()).map(line => {
            const values = line.split(',');
            const row: any = {};
            headers.forEach((header, index) => {
              row[header.trim()] = values[index]?.trim() || '';
            });
            return row;
          });
          data = { headers, rows };
          type = 'csv';
        } else {
          showToast('error', 'Unsupported file format. Please upload CSV or JSON files.');
          return;
        }

        setImportedData({
          type,
          data,
          filename,
          size
        });
        
        showToast('success', 'File imported successfully!');
      } catch (error) {
        showToast('error', 'Failed to parse file. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetAllData = () => {
    try {
      // Clear all localStorage data except authentication
      const importantKeys = ['authToken', 'userEmail', 'userRole', 'userName'];
      const keysToRemove: string[] = [];
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && !importantKeys.includes(key)) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      
      setShowResetModal(false);
      setImportedData(null);
      showToast('success', 'All system data has been reset successfully!');
    } catch (error) {
      showToast('error', 'Failed to reset data. Please try again.');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t.loading}</p>
        </div>
      </div>
    );
  }

  if (!authState.isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/settings')}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-4"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            {t.back} {t.settings}
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Data Management</h1>
          <p className="text-gray-600 mt-2">Export, import, and manage your system data</p>
        </div>

        {/* Data Export Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center space-x-3 mb-6">
            <CloudArrowDownIcon className="w-6 h-6 text-teal-600" />
            <h2 className="text-xl font-semibold text-gray-900">Data Export</h2>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Export your system data in various formats for backup or analysis purposes.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Export CSV */}
            <button
              onClick={handleExportCSV}
              disabled={isExporting}
              className="flex items-center justify-center px-6 py-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center space-x-3">
                <TableCellsIcon className="w-6 h-6 text-green-600" />
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {isExporting && exportType === 'csv' ? 'Exporting...' : 'Export Data (CSV)'}
                  </p>
                  <p className="text-xs text-gray-500">Download data as CSV file</p>
                </div>
              </div>
            </button>

            {/* Export PDF */}
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center justify-center px-6 py-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center space-x-3">
                <DocumentTextIcon className="w-6 h-6 text-red-600" />
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">
                    {isExporting && exportType === 'pdf' ? 'Exporting...' : 'Export Data (PDF)'}
                  </p>
                  <p className="text-xs text-gray-500">Download data as PDF report</p>
                </div>
              </div>
            </button>
          </div>

          {/* Export Progress */}
          {isExporting && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-sm text-blue-800">
                  {exportType === 'csv' ? 'Generating CSV file...' : 'Generating PDF report...'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Data Import Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center space-x-3 mb-6">
            <CloudArrowUpIcon className="w-6 h-6 text-teal-600" />
            <h2 className="text-xl font-semibold text-gray-900">Data Import</h2>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Import data from CSV or JSON files to restore or update your system data.
          </p>

          <div className="space-y-4">
            {/* Import Button */}
            <label className="flex items-center justify-center px-6 py-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-teal-400 hover:bg-teal-50 transition-colors cursor-pointer">
              <div className="flex items-center space-x-3">
                <DocumentArrowUpIcon className="w-6 h-6 text-gray-600" />
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-900">Import Data</p>
                  <p className="text-xs text-gray-500">CSV or JSON files</p>
                </div>
              </div>
              <input
                type="file"
                accept=".csv,.json"
                onChange={handleImportData}
                className="hidden"
              />
            </label>

            {/* Imported Data Preview */}
            {importedData && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <CheckIcon className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium text-green-900">File Imported Successfully</p>
                      <p className="text-xs text-green-700">
                        {importedData.filename} ({formatFileSize(importedData.size)})
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setImportedData(null)}
                    className="text-green-600 hover:text-green-800"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>

                {/* Data Preview */}
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Data Preview:</h4>
                  {importedData.type === 'json' ? (
                    <pre className="bg-white p-3 rounded border text-xs overflow-auto max-h-40">
                      {JSON.stringify(importedData.data, null, 2)}
                    </pre>
                  ) : (
                    <div className="bg-white rounded border overflow-auto max-h-40">
                      <table className="min-w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            {importedData.data.headers.map((header: string, index: number) => (
                              <th key={index} className="px-3 py-2 text-left font-medium text-gray-900">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {importedData.data.rows.slice(0, 5).map((row: any, index: number) => (
                            <tr key={index}>
                              {importedData.data.headers.map((header: string, colIndex: number) => (
                                <td key={colIndex} className="px-3 py-2 text-gray-700">
                                  {row[header]}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {importedData.data.rows.length > 5 && (
                        <p className="text-xs text-gray-500 p-2 text-center">
                          ... and {importedData.data.rows.length - 5} more rows
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Data Reset Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <TrashIcon className="w-6 h-6 text-red-600" />
            <h2 className="text-xl font-semibold text-gray-900">Data Reset</h2>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Reset all system data to factory defaults. This action cannot be undone.
          </p>

          <button
            onClick={() => setShowResetModal(true)}
            className="flex items-center space-x-3 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <ArrowPathIcon className="w-5 h-5" />
            <span className="font-medium">Reset All Data</span>
          </button>
        </div>

        {/* Reset Confirmation Modal */}
        {showResetModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Reset All Data</h3>
                </div>
                <p className="text-sm text-gray-600 mb-6">
                  Are you sure you want to reset all system data? This action cannot be undone and will remove all your livestock, settings, and other data except your login credentials.
                </p>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setShowResetModal(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleResetAllData}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                  >
                    Reset All Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            toast.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            <div className="flex items-center">
              {toast.type === 'success' ? (
                <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
              ) : (
                <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mr-2" />
              )}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}