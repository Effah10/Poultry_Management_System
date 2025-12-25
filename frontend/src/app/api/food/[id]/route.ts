import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Food, UpdateFoodData } from '../../../../types/food';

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

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const food = readFoodData();
    const foodItem = food.find(f => f.id === id);

    if (!foodItem) {
      return NextResponse.json({ message: 'Food record not found' }, { status: 404 });
    }

    return NextResponse.json(foodItem);
  } catch (error) {
    console.error('Error fetching food record:', error);
    return NextResponse.json({ message: 'Failed to fetch food record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updatedFoodData: UpdateFoodData = await request.json();
    let food = readFoodData();

    const foodIndex = food.findIndex(f => f.id === id);

    if (foodIndex === -1) {
      return NextResponse.json({ message: 'Food record not found' }, { status: 404 });
    }

    const updatedFood: Food = {
      ...food[foodIndex],
      ...updatedFoodData,
      updatedAt: new Date().toISOString(),
    };

    food[foodIndex] = updatedFood;
    writeFoodData(food);

    return NextResponse.json(updatedFood);
  } catch (error) {
    console.error('Error updating food record:', error);
    return NextResponse.json({ message: 'Failed to update food record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    let food = readFoodData();

    const initialLength = food.length;
    food = food.filter(f => f.id !== id);

    if (food.length === initialLength) {
      return NextResponse.json({ message: 'Food record not found' }, { status: 404 });
    }

    writeFoodData(food);

    return NextResponse.json({ message: 'Food record deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting food record:', error);
    return NextResponse.json({ message: 'Failed to delete food record' }, { status: 500 });
  }
}
