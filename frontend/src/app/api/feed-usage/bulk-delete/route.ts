import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { FeedUsage, Food } from '../../../../types/food';

const DATA_FILE = path.join(process.cwd(), 'data', 'feed-usage.json');
const FOOD_DATA_FILE = path.join(process.cwd(), 'data', 'food.json');

function readFeedUsageData(): FeedUsage[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeFeedUsageData(usage: FeedUsage[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(usage, null, 2), 'utf-8');
}

function readFoodData(): Food[] {
  if (!fs.existsSync(FOOD_DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(FOOD_DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeFoodData(food: Food[]): void {
  fs.writeFileSync(FOOD_DATA_FILE, JSON.stringify(food, null, 2), 'utf-8');
}

export async function POST(request: Request) {
  try {
    const { ids }: { ids: string[] } = await request.json();
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: 'No feed usage record IDs provided' }, { status: 400 });
    }

    let usage = readFeedUsageData();
    const food = readFoodData();
    const initialLength = usage.length;
    
    // Get the records to be deleted
    const recordsToDelete = usage.filter(record => ids.includes(record.id));
    
    // Remove usage records
    usage = usage.filter(record => !ids.includes(record.id));
    
    const deletedCount = initialLength - usage.length;
    
    if (deletedCount === 0) {
      return NextResponse.json({ message: 'No feed usage records found to delete' }, { status: 404 });
    }

    writeFeedUsageData(usage);

    // Restore quantities to food inventory
    const updatedFood = food.map(f => {
      const restoredQuantity = recordsToDelete
        .filter(record => record.feedId === f.id)
        .reduce((sum, record) => sum + record.quantityUsed, 0);
      
      return restoredQuantity > 0 
        ? { ...f, quantity: f.quantity + restoredQuantity, updatedAt: new Date().toISOString() }
        : f;
    });
    writeFoodData(updatedFood);

    return NextResponse.json({ 
      message: `${deletedCount} feed usage record(s) deleted successfully`,
      deletedCount 
    }, { status: 200 });
  } catch (error) {
    console.error('Error bulk deleting feed usage records:', error);
    return NextResponse.json({ message: 'Failed to delete feed usage records' }, { status: 500 });
  }
}
