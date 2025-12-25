import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { FeedUsage, UpdateFeedUsageData, Food } from '../../../../types/food';
import { Shed } from '../../../../types/shed';

const DATA_FILE = path.join(process.cwd(), 'data', 'feed-usage.json');
const FOOD_DATA_FILE = path.join(process.cwd(), 'data', 'food.json');
const SHED_DATA_FILE = path.join(process.cwd(), 'data', 'sheds.json');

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

function readShedData(): Shed[] {
  if (!fs.existsSync(SHED_DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(SHED_DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const usage = readFeedUsageData();
    const usageRecord = usage.find(u => u.id === id);

    if (!usageRecord) {
      return NextResponse.json({ message: 'Feed usage record not found' }, { status: 404 });
    }

    return NextResponse.json(usageRecord);
  } catch (error) {
    console.error('Error fetching feed usage record:', error);
    return NextResponse.json({ message: 'Failed to fetch feed usage record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updatedUsageData: UpdateFeedUsageData = await request.json();
    let usage = readFeedUsageData();
    const food = readFoodData();
    const sheds = readShedData();

    const usageIndex = usage.findIndex(u => u.id === id);

    if (usageIndex === -1) {
      return NextResponse.json({ message: 'Feed usage record not found' }, { status: 404 });
    }

    const currentUsage = usage[usageIndex];
    const newQuantity = updatedUsageData.quantityUsed || currentUsage.quantityUsed;
    const newFeedId = updatedUsageData.feedId || currentUsage.feedId;
    const newShedId = updatedUsageData.shedId || currentUsage.shedId;

    // Find the feed and shed details
    const feed = food.find(f => f.id === newFeedId);
    const shed = sheds.find(s => s.id === newShedId);

    if (!feed) {
      return NextResponse.json({ message: 'Feed not found' }, { status: 404 });
    }

    if (!shed) {
      return NextResponse.json({ message: 'Shed not found' }, { status: 404 });
    }

    // Calculate quantity difference
    const quantityDifference = newQuantity - currentUsage.quantityUsed;
    
    // Check if there's enough stock for the new quantity
    if (feed.quantity < quantityDifference) {
      return NextResponse.json({ message: 'Insufficient stock' }, { status: 400 });
    }

    // Update usage record
    const updatedUsage: FeedUsage = {
      ...currentUsage,
      ...updatedUsageData,
      shedName: shed.name,
      feedName: feed.name,
      feedType: feed.type,
      unit: feed.unit,
      updatedAt: new Date().toISOString(),
    };

    usage[usageIndex] = updatedUsage;
    writeFeedUsageData(usage);

    // Update food inventory
    const updatedFood = food.map(f => 
      f.id === newFeedId 
        ? { ...f, quantity: f.quantity - quantityDifference, updatedAt: new Date().toISOString() }
        : f
    );
    writeFoodData(updatedFood);

    return NextResponse.json(updatedUsage);
  } catch (error) {
    console.error('Error updating feed usage record:', error);
    return NextResponse.json({ message: 'Failed to update feed usage record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    let usage = readFeedUsageData();
    const food = readFoodData();

    const usageRecord = usage.find(u => u.id === id);
    if (!usageRecord) {
      return NextResponse.json({ message: 'Feed usage record not found' }, { status: 404 });
    }

    // Remove usage record
    usage = usage.filter(u => u.id !== id);
    writeFeedUsageData(usage);

    // Restore quantity to food inventory
    const updatedFood = food.map(f => 
      f.id === usageRecord.feedId 
        ? { ...f, quantity: f.quantity + usageRecord.quantityUsed, updatedAt: new Date().toISOString() }
        : f
    );
    writeFoodData(updatedFood);

    return NextResponse.json({ message: 'Feed usage record deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting feed usage record:', error);
    return NextResponse.json({ message: 'Failed to delete feed usage record' }, { status: 500 });
  }
}
