import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Food, CreateFoodData, FoodFilters } from '../../../types/food';

const DATA_FILE = path.join(process.cwd(), 'data', 'food.json');

function readFoodData(): Food[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeFoodData(food: Food[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(food, null, 2), 'utf-8');
}

// Seed data if file is empty
if (!fs.existsSync(DATA_FILE) || readFoodData().length === 0) {
  const seedFood: Food[] = [
    {
      id: 'food-1',
      name: 'Broiler Starter Feed',
      type: 'Starter',
      quantity: 500,
      unit: 'kg',
      supplier: 'AgriFeed Solutions',
      expiryDate: '2024-12-31',
      batchNumber: 'BS-2024-001',
      notes: 'High protein starter feed for broiler chicks',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'food-2',
      name: 'Layer Feed Premium',
      type: 'Layer',
      quantity: 8,
      unit: 'bags',
      supplier: 'Poultry Nutrition Co',
      expiryDate: '2024-08-15',
      batchNumber: 'LF-2024-002',
      notes: 'Low stock - reorder needed',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'food-3',
      name: 'Grower Feed Complete',
      type: 'Grower',
      quantity: 2,
      unit: 'tons',
      supplier: 'FeedMaster Ltd',
      expiryDate: '2025-06-20',
      batchNumber: 'GF-2024-003',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'food-4',
      name: 'Finisher Feed High Energy',
      type: 'Finisher',
      quantity: 300,
      unit: 'kg',
      supplier: 'AgriFeed Solutions',
      expiryDate: '2024-10-30',
      batchNumber: 'FF-2024-004',
      notes: 'For final growth stage',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'food-5',
      name: 'Breeder Feed Special',
      type: 'Breeder',
      quantity: 150,
      unit: 'kg',
      supplier: 'Poultry Nutrition Co',
      expiryDate: '2024-09-15',
      batchNumber: 'BF-2024-005',
      createdAt: new Date().toISOString(),
    },
  ];
  writeFoodData(seedFood);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || '';
    const type = searchParams.get('type') || '';
    const supplier = searchParams.get('supplier') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    let food = readFoodData();

    // Filter
    if (q) {
      food = food.filter(item => 
        item.name.toLowerCase().includes(q.toLowerCase()) ||
        item.supplier.toLowerCase().includes(q.toLowerCase()) ||
        item.batchNumber?.toLowerCase().includes(q.toLowerCase())
      );
    }

    if (type) {
      food = food.filter(item => item.type === type);
    }

    if (supplier) {
      food = food.filter(item => item.supplier === supplier);
    }

    // Sort
    food.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Food];
      let bValue: any = b[sortBy as keyof Food];

      if (sortBy === 'expiryDate' || sortBy === 'createdAt') {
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
    const total = food.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedFood = food.slice(startIndex, endIndex);

    return NextResponse.json({
      data: paginatedFood,
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching food inventory:', error);
    return NextResponse.json({ message: 'Failed to fetch food inventory' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newFoodData: CreateFoodData = await request.json();
    const food = readFoodData();

    const newFood: Food = {
      id: `food-${Date.now()}`,
      ...newFoodData,
      createdAt: new Date().toISOString(),
    };

    food.push(newFood);
    writeFoodData(food);

    return NextResponse.json(newFood, { status: 201 });
  } catch (error) {
    console.error('Error creating food record:', error);
    return NextResponse.json({ message: 'Failed to create food record' }, { status: 500 });
  }
}
