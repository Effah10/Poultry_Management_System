import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Purchase } from '../../../../types/purchase';

const dataFilePath = path.join(process.cwd(), 'data', 'purchases.json');

async function readPurchases(): Promise<Purchase[]> {
  try {
    const data = await fs.readFile(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading purchases data:', error);
    return [];
  }
}

async function writePurchases(purchases: Purchase[]): Promise<void> {
  try {
    await fs.writeFile(dataFilePath, JSON.stringify(purchases, null, 2));
  } catch (error) {
    console.error('Error writing purchases data:', error);
    throw new Error('Failed to save purchases data');
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: { ids: string[] } = await request.json();
    
    if (!body.ids || !Array.isArray(body.ids) || body.ids.length === 0) {
      return NextResponse.json({ error: 'Invalid IDs provided' }, { status: 400 });
    }

    const purchases = await readPurchases();
    const filteredPurchases = purchases.filter(purchase => !body.ids.includes(purchase.id));
    
    if (filteredPurchases.length === purchases.length) {
      return NextResponse.json({ error: 'No purchases found to delete' }, { status: 404 });
    }

    await writePurchases(filteredPurchases);

    return NextResponse.json({ 
      message: `${purchases.length - filteredPurchases.length} purchases deleted successfully` 
    });
  } catch (error) {
    console.error('Error bulk deleting purchases:', error);
    return NextResponse.json({ error: 'Failed to delete purchases' }, { status: 500 });
  }
}
