'use client';

import { useState, useEffect } from 'react';
import { LivestockListResponse } from '../../../types/livestock';
import LivestockList from '../../../components/livestock/LivestockList';
import DashboardLayout from '../../../components/DashboardLayout';
import { listLivestock } from '../../../lib/api/livestock';

// Client component that loads data on mount
export default function LivestockPage() {
  const [initialData, setInitialData] = useState<LivestockListResponse>({
    data: [],
    total: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await listLivestock({ page: 1, pageSize: 10 });
        setInitialData(data);
      } catch (err) {
        console.error('Error fetching livestock data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load livestock data');
        // Keep empty initial data on error
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading livestock data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-red-600 mb-4">Error: {error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
            >
              Retry
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <LivestockList initialData={initialData} />
    </DashboardLayout>
  );
}
