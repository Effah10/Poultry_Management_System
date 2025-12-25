import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Sale } from '../../../../types/sales';

const DATA_FILE = path.join(process.cwd(), 'data', 'sales.json');

function readSalesData(): Sale[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeSalesData(sales: Sale[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(sales, null, 2), 'utf-8');
}

export async function POST(request: Request) {
  try {
    const { ids }: { ids: string[] } = await request.json();
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: 'No sale record IDs provided' }, { status: 400 });
    }

    let sales = readSalesData();
    const initialLength = sales.length;
    
    sales = sales.filter(sale => !ids.includes(sale.id));
    
    const deletedCount = initialLength - sales.length;
    
    if (deletedCount === 0) {
      return NextResponse.json({ message: 'No sale records found to delete' }, { status: 404 });
    }

    writeSalesData(sales);

    // Dispatch event to notify other components of sales data changes
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('salesDataChanged'));
    }

    return NextResponse.json({ 
      message: `${deletedCount} sale record(s) deleted successfully`,
      deletedCount 
    }, { status: 200 });
  } catch (error) {
    console.error('Error bulk deleting sales records:', error);
    return NextResponse.json({ message: 'Failed to delete sales records' }, { status: 500 });
  }
}
