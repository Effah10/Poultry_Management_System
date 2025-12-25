import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Food } from '../../../../types/food';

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

export async function POST(request: Request) {
  try {
    const { ids }: { ids: string[] } = await request.json();
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: 'No food record IDs provided' }, { status: 400 });
    }

    let food = readFoodData();
    const initialLength = food.length;
    
    food = food.filter(foodItem => !ids.includes(foodItem.id));
    
    const deletedCount = initialLength - food.length;
    
    if (deletedCount === 0) {
      return NextResponse.json({ message: 'No food records found to delete' }, { status: 404 });
    }

    writeFoodData(food);

    return NextResponse.json({ 
      message: `${deletedCount} food record(s) deleted successfully`,
      deletedCount 
    }, { status: 200 });
  } catch (error) {
    console.error('Error bulk deleting food records:', error);
    return NextResponse.json({ message: 'Failed to delete food records' }, { status: 500 });
  }
}
