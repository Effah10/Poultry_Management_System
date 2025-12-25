import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Payment, UpdatePaymentData } from '../../../../types/payments';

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

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const payments = readPaymentsData();
    const payment = payments.find(p => p.id === id);

    if (!payment) {
      return NextResponse.json({ message: 'Payment record not found' }, { status: 404 });
    }

    return NextResponse.json(payment);
  } catch (error) {
    console.error('Error fetching payment record:', error);
    return NextResponse.json({ message: 'Failed to fetch payment record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updatedPaymentData: UpdatePaymentData = await request.json();
    let payments = readPaymentsData();

    const paymentIndex = payments.findIndex(p => p.id === id);

    if (paymentIndex === -1) {
      return NextResponse.json({ message: 'Payment record not found' }, { status: 404 });
    }

    // Validate amount is positive if provided
    if (updatedPaymentData.amount !== undefined && updatedPaymentData.amount <= 0) {
      return NextResponse.json({ message: 'Amount must be positive' }, { status: 400 });
    }

    const updatedPayment: Payment = {
      ...payments[paymentIndex],
      ...updatedPaymentData,
      updatedAt: new Date().toISOString(),
    };

    payments[paymentIndex] = updatedPayment;
    writePaymentsData(payments);

    return NextResponse.json(updatedPayment);
  } catch (error) {
    console.error('Error updating payment record:', error);
    return NextResponse.json({ message: 'Failed to update payment record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    let payments = readPaymentsData();

    const initialLength = payments.length;
    payments = payments.filter(p => p.id !== id);

    if (payments.length === initialLength) {
      return NextResponse.json({ message: 'Payment record not found' }, { status: 404 });
    }

    writePaymentsData(payments);

    return NextResponse.json({ message: 'Payment record deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting payment record:', error);
    return NextResponse.json({ message: 'Failed to delete payment record' }, { status: 500 });
  }
}
