import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Purchase, CreatePurchaseData, PurchaseFilters, PurchaseListResponse } from '../../../types/purchase';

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

function filterPurchases(purchases: Purchase[], filters: PurchaseFilters): Purchase[] {
  let filtered = [...purchases];

  // Search filter
  if (filters.q) {
    const query = filters.q.toLowerCase();
    filtered = filtered.filter(purchase =>
      purchase.itemName.toLowerCase().includes(query) ||
      purchase.supplier.toLowerCase().includes(query) ||
      purchase.notes?.toLowerCase().includes(query)
    );
  }

  // Category filter
  if (filters.category) {
    filtered = filtered.filter(purchase => purchase.category === filters.category);
  }

  // Supplier filter
  if (filters.supplier) {
    filtered = filtered.filter(purchase => purchase.supplier === filters.supplier);
  }

  // Sort
  const sortBy = filters.sortBy || 'date';
  const sortOrder = filters.sortOrder || 'desc';

  filtered.sort((a, b) => {
    let aValue: any, bValue: any;

    switch (sortBy) {
      case 'date':
        aValue = new Date(a.date).getTime();
        bValue = new Date(b.date).getTime();
        break;
      case 'totalCost':
        aValue = a.totalCost;
        bValue = b.totalCost;
        break;
      case 'itemName':
        aValue = a.itemName.toLowerCase();
        bValue = b.itemName.toLowerCase();
        break;
      default:
        aValue = new Date(a.date).getTime();
        bValue = new Date(b.date).getTime();
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  return filtered;
}

export async function GET(request: NextRequest) {
  try {
    const purchases = await readPurchases();
    
    const { searchParams } = new URL(request.url);
    const filters: PurchaseFilters = {
      page: parseInt(searchParams.get('page') || '1'),
      pageSize: parseInt(searchParams.get('pageSize') || '10'),
      q: searchParams.get('q') || undefined,
      category: searchParams.get('category') || undefined,
      supplier: searchParams.get('supplier') || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'date',
      sortOrder: (searchParams.get('sortOrder') as any) || 'desc',
    };

    const filteredPurchases = filterPurchases(purchases, filters);
    const total = filteredPurchases.length;
    const totalPages = Math.ceil(total / filters.pageSize);
    
    const startIndex = (filters.page - 1) * filters.pageSize;
    const endIndex = startIndex + filters.pageSize;
    const paginatedPurchases = filteredPurchases.slice(startIndex, endIndex);

    const response: PurchaseListResponse = {
      data: paginatedPurchases,
      total,
      page: filters.page,
      pageSize: filters.pageSize,
      totalPages,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching purchases:', error);
    return NextResponse.json({ error: 'Failed to fetch purchases' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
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
    
    const newPurchase: Purchase = {
      id: `purchase-${Date.now()}`,
      itemName: body.itemName,
      category: body.category,
      supplier: body.supplier,
      quantity: body.quantity,
      unitPrice: body.unitPrice,
      totalCost: body.quantity * body.unitPrice,
      date: body.date,
      notes: body.notes,
      createdAt: new Date().toISOString(),
    };

    purchases.push(newPurchase);
    await writePurchases(purchases);

    return NextResponse.json(newPurchase, { status: 201 });
  } catch (error) {
    console.error('Error creating purchase:', error);
    return NextResponse.json({ error: 'Failed to create purchase' }, { status: 500 });
  }
}
