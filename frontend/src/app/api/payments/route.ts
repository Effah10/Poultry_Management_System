import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Payment, CreatePaymentData, PaymentsFilters } from '../../../types/payments';

const DATA_FILE = path.join(process.cwd(), 'data', 'payments.json');

function readPaymentsData(): Payment[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writePaymentsData(payments: Payment[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(payments, null, 2), 'utf-8');
}

// Seed data if file is empty
if (!fs.existsSync(DATA_FILE) || readPaymentsData().length === 0) {
  const seedPayments: Payment[] = [
    {
      id: 'payment-1',
      paymentId: 'PAY-001',
      date: '2024-01-15',
      source: 'Sales',
      customerPayerName: 'John Smith',
      amount: 50,
      paymentMethod: 'Cash',
      status: 'Paid',
      notes: 'Egg sales payment',
      saleId: 'sale-1',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'payment-2',
      paymentId: 'PAY-002',
      date: '2024-01-15',
      source: 'Sales',
      customerPayerName: 'Mary Johnson',
      amount: 250,
      paymentMethod: 'Bank Transfer',
      status: 'Paid',
      notes: 'Livestock sales payment',
      saleId: 'sale-2',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'payment-3',
      paymentId: 'PAY-003',
      date: '2024-01-14',
      source: 'Services',
      customerPayerName: 'David Wilson',
      amount: 100,
      paymentMethod: 'Mobile Money',
      status: 'Pending',
      notes: 'Consultation services',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'payment-4',
      paymentId: 'PAY-004',
      date: '2024-01-14',
      source: 'Sales',
      customerPayerName: 'Sarah Brown',
      amount: 90,
      paymentMethod: 'Cash',
      status: 'Paid',
      notes: 'Bulk egg order payment',
      saleId: 'sale-4',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'payment-5',
      paymentId: 'PAY-005',
      date: '2024-01-13',
      source: 'Other',
      customerPayerName: 'Mike Davis',
      amount: 75,
      paymentMethod: 'Cheque',
      status: 'Failed',
      notes: 'Equipment rental payment - cheque bounced',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'payment-6',
      paymentId: 'PAY-006',
      date: '2024-01-12',
      source: 'Services',
      customerPayerName: 'Farm Consulting Ltd',
      amount: 200,
      paymentMethod: 'Bank Transfer',
      status: 'Paid',
      notes: 'Monthly consulting fee',
      createdAt: new Date().toISOString(),
    },
  ];
  writePaymentsData(seedPayments);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || '';
    const source = searchParams.get('source') || '';
    const paymentMethod = searchParams.get('paymentMethod') || '';
    const status = searchParams.get('status') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    let payments = readPaymentsData();

    // Filter
    if (q) {
      payments = payments.filter(payment => 
        payment.paymentId.toLowerCase().includes(q.toLowerCase()) ||
        payment.customerPayerName.toLowerCase().includes(q.toLowerCase()) ||
        payment.notes?.toLowerCase().includes(q.toLowerCase())
      );
    }

    if (source) {
      payments = payments.filter(payment => payment.source === source);
    }

    if (paymentMethod) {
      payments = payments.filter(payment => payment.paymentMethod === paymentMethod);
    }

    if (status) {
      payments = payments.filter(payment => payment.status === status);
    }

    if (dateFrom) {
      payments = payments.filter(payment => payment.date >= dateFrom);
    }

    if (dateTo) {
      payments = payments.filter(payment => payment.date <= dateTo);
    }

    // Sort
    payments.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Payment];
      let bValue: any = b[sortBy as keyof Payment];

      if (sortBy === 'date' || sortBy === 'createdAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Paginate
    const total = payments.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedPayments = payments.slice(startIndex, endIndex);

    return NextResponse.json({
      data: paginatedPayments,
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching payments records:', error);
    return NextResponse.json({ message: 'Failed to fetch payments records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newPaymentData: CreatePaymentData = await request.json();
    const payments = readPaymentsData();

    // Validate amount is positive
    if (newPaymentData.amount <= 0) {
      return NextResponse.json({ message: 'Amount must be positive' }, { status: 400 });
    }

    // Create new payment record
    const newPayment: Payment = {
      id: `payment-${Date.now()}`,
      ...newPaymentData,
      createdAt: new Date().toISOString(),
    };

    payments.push(newPayment);
    writePaymentsData(payments);

    return NextResponse.json(newPayment, { status: 201 });
  } catch (error) {
    console.error('Error creating payment record:', error);
    return NextResponse.json({ message: 'Failed to create payment record' }, { status: 500 });
  }
}
