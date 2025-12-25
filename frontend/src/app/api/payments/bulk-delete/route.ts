import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Payment } from '../../../../types/payments';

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

export async function POST(request: Request) {
  try {
    const { ids }: { ids: string[] } = await request.json();
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: 'No payment record IDs provided' }, { status: 400 });
    }

    let payments = readPaymentsData();
    const initialLength = payments.length;
    
    payments = payments.filter(record => !ids.includes(record.id));
    
    const deletedCount = initialLength - payments.length;
    
    if (deletedCount === 0) {
      return NextResponse.json({ message: 'No payment records found to delete' }, { status: 404 });
    }

    writePaymentsData(payments);

    return NextResponse.json({ 
      message: `${deletedCount} payment record(s) deleted successfully`,
      deletedCount 
    }, { status: 200 });
  } catch (error) {
    console.error('Error bulk deleting payment records:', error);
    return NextResponse.json({ message: 'Failed to delete payment records' }, { status: 500 });
  }
}
