import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { FeedUsage, CreateFeedUsageData, FeedUsageFilters, Food, Shed } from '../../../types/food';
import { Shed as ShedType } from '../../../types/shed';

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

function readShedData(): ShedType[] {
  if (!fs.existsSync(SHED_DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(SHED_DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

// Seed data if file is empty
if (!fs.existsSync(DATA_FILE) || readFeedUsageData().length === 0) {
  const seedUsage: FeedUsage[] = [
    {
      id: 'usage-1',
      date: '2024-01-15',
      shedId: 'shed-1',
      shedName: 'Shed A',
      feedId: 'food-1',
      feedName: 'Broiler Starter Feed',
      feedType: 'Starter',
      quantityUsed: 50,
      unit: 'kg',
      notes: 'Morning feeding for broiler chicks',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usage-2',
      date: '2024-01-15',
      shedId: 'shed-2',
      shedName: 'Shed B',
      feedId: 'food-2',
      feedName: 'Layer Feed Premium',
      feedType: 'Layer',
      quantityUsed: 2,
      unit: 'bags',
      notes: 'Evening feeding for laying hens',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usage-3',
      date: '2024-01-14',
      shedId: 'shed-1',
      shedName: 'Shed A',
      feedId: 'food-3',
      feedName: 'Grower Feed Complete',
      feedType: 'Grower',
      quantityUsed: 100,
      unit: 'kg',
      notes: 'Daily feeding for growing birds',
      createdAt: new Date().toISOString(),
    },
  ];
  writeFeedUsageData(seedUsage);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || '';
    const shedId = searchParams.get('shedId') || '';
    const feedId = searchParams.get('feedId') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    let usage = readFeedUsageData();

    // Filter
    if (q) {
      usage = usage.filter(record => 
        record.shedName.toLowerCase().includes(q.toLowerCase()) ||
        record.feedName.toLowerCase().includes(q.toLowerCase()) ||
        record.notes?.toLowerCase().includes(q.toLowerCase())
      );
    }

    if (shedId) {
      usage = usage.filter(record => record.shedId === shedId);
    }

    if (feedId) {
      usage = usage.filter(record => record.feedId === feedId);
    }

    if (dateFrom) {
      usage = usage.filter(record => record.date >= dateFrom);
    }

    if (dateTo) {
      usage = usage.filter(record => record.date <= dateTo);
    }

    // Sort
    usage.sort((a, b) => {
      let aValue: any = a[sortBy as keyof FeedUsage];
      let bValue: any = b[sortBy as keyof FeedUsage];

      if (sortBy === 'date' || sortBy === 'createdAt') {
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
    const total = usage.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedUsage = usage.slice(startIndex, endIndex);

    return NextResponse.json({
      data: paginatedUsage,
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching feed usage records:', error);
    return NextResponse.json({ message: 'Failed to fetch feed usage records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newUsageData: CreateFeedUsageData = await request.json();
    const usage = readFeedUsageData();
    const food = readFoodData();
    const sheds = readShedData();

    // Find the feed and shed details
    const feed = food.find(f => f.id === newUsageData.feedId);
    const shed = sheds.find(s => s.id === newUsageData.shedId);

    if (!feed) {
      return NextResponse.json({ message: 'Feed not found' }, { status: 404 });
    }

    if (!shed) {
      return NextResponse.json({ message: 'Shed not found' }, { status: 404 });
    }

    // Check if there's enough stock
    if (feed.quantity < newUsageData.quantityUsed) {
      return NextResponse.json({ message: 'Insufficient stock' }, { status: 400 });
    }

    // Create new usage record
    const newUsage: FeedUsage = {
      id: `usage-${Date.now()}`,
      ...newUsageData,
      shedName: shed.name,
      feedName: feed.name,
      feedType: feed.type,
      unit: feed.unit,
      createdAt: new Date().toISOString(),
    };

    usage.push(newUsage);
    writeFeedUsageData(usage);

    // Update food inventory
    const updatedFood = food.map(f => 
      f.id === newUsageData.feedId 
        ? { ...f, quantity: f.quantity - newUsageData.quantityUsed, updatedAt: new Date().toISOString() }
        : f
    );
    writeFoodData(updatedFood);

    return NextResponse.json(newUsage, { status: 201 });
  } catch (error) {
    console.error('Error creating feed usage record:', error);
    return NextResponse.json({ message: 'Failed to create feed usage record' }, { status: 500 });
  }
}
