import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getShedsCollection } from '@backend/database/collections';
import { Shed, CreateShedData, ShedFilters } from '@/types/shed';

export async function GET(request: NextRequest) {
  try {
    const collection = await getShedsCollection();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || '';
    const location = searchParams.get('location') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    // Build MongoDB query
    const query: any = {};

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { location: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Build sort object
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Get total count
    const total = await collection.countDocuments(query);

    // Fetch paginated data
    const skip = (page - 1) * pageSize;
    const sheds = await collection
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .toArray();

    // Convert ObjectId to string for JSON response
    const shedsWithStringIds = sheds.map(item => ({
      ...item,
      id: item._id.toString(),
      _id: undefined
    })) as Shed[];

    const totalPages = Math.ceil(total / pageSize);

    return NextResponse.json({
      data: shedsWithStringIds,
      total,
      page,
      pageSize,
      totalPages
    });
  } catch (error) {
    console.error('Error fetching sheds:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sheds' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const collection = await getShedsCollection();
    const data: CreateShedData = await request.json();
    
    const newShed = {
      ...data,
      assignedLivestockCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const result = await collection.insertOne(newShed);

    const createdShed: Shed = {
      ...newShed,
      id: result.insertedId.toString(),
    };

    return NextResponse.json(createdShed, { status: 201 });
  } catch (error) {
    console.error('Error creating shed:', error);
    return NextResponse.json(
      { error: 'Failed to create shed' },
      { status: 500 }
    );
  }
}
