import { PaymentsListResponse } from '@/types/payments';
import PaymentsList from '@/components/payments/PaymentsList';
import DashboardLayout from '@/components/DashboardLayout';

async function getPayments(): Promise<PaymentsListResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/payments?page=1&pageSize=10&sortBy=createdAt&sortOrder=desc`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error('Failed to fetch payments records');
  }

  return response.json();
}

export default async function PaymentsPage() {
  const initialData = await getPayments();

  return (
    <DashboardLayout>
      <PaymentsList initialData={initialData} />
    </DashboardLayout>
  );
}
