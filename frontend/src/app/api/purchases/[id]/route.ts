import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Purchase, CreatePurchaseData } from '../../../../types/purchase';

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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: CreatePurchaseData = await request.json();
    
    // Validate required fields
    if (!body.itemName || !body.category || !body.supplier || !body.quantity || !body.unitPrice || !body.date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate numeric fields
    if (body.quantity <= 0 || body.unitPrice <= 0) {
      return NextResponse.json({ error: 'Quantity and unit price must be greater than 0' }, { status: 400 });
    }

    const purchases = await readPurchases();
    const purchaseIndex = purchases.findIndex(p => p.id === id);
    
    if (purchaseIndex === -1) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });
    }

    const updatedPurchase: Purchase = {
      ...purchases[purchaseIndex],
      itemName: body.itemName,
      category: body.category,
      supplier: body.supplier,
      quantity: body.quantity,
      unitPrice: body.unitPrice,
      totalCost: body.quantity * body.unitPrice,
      date: body.date,
      notes: body.notes,
      updatedAt: new Date().toISOString(),
    };

    purchases[purchaseIndex] = updatedPurchase;
    await writePurchases(purchases);

    return NextResponse.json(updatedPurchase);
  } catch (error) {
    console.error('Error updating purchase:', error);
    return NextResponse.json({ error: 'Failed to update purchase' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const purchases = await readPurchases();
    const purchaseIndex = purchases.findIndex(p => p.id === id);
    
    if (purchaseIndex === -1) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });
    }

    purchases.splice(purchaseIndex, 1);
    await writePurchases(purchases);

    return NextResponse.json({ message: 'Purchase deleted successfully' });
  } catch (error) {
    console.error('Error deleting purchase:', error);
    return NextResponse.json({ error: 'Failed to delete purchase' }, { status: 500 });
  }
}
