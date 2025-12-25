import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getEggProductionCollection, getShedsCollection } from '@backend/database/collections';
import { EggProduction, CreateEggProductionData } from '../../../types/egg-production';

export async function GET(request: Request) {
  try {
    const collection = await getEggProductionCollection();
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || '';
    const shedId = searchParams.get('shedId') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    // Build MongoDB query
    const query: Record<string, unknown> = {};

    if (q) {
      query.$or = [
        { shedName: { $regex: q, $options: 'i' } },
        { collectedBy: { $regex: q, $options: 'i' } },
        { notes: { $regex: q, $options: 'i' } }
      ];
    }

    if (shedId) {
      query.shedId = shedId;
    }

    if (dateFrom) {
      query.date = { ...query.date, $gte: dateFrom };
    }

    if (dateTo) {
      query.date = { ...query.date, $lte: dateTo };
    }

    // Build sort object
    const sort: Record<string, number> = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Get total count
    const total = await collection.countDocuments(query);

    // Fetch paginated data
    const skip = (page - 1) * pageSize;
    const production = await collection
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(pageSize)
      .toArray();

    // Convert ObjectId to string for JSON response
    const productionWithStringIds = production.map(item => ({
      ...item,
      id: item._id.toString(),
      _id: undefined
    })) as EggProduction[];

    const totalPages = Math.ceil(total / pageSize);

    return NextResponse.json({
      data: productionWithStringIds,
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching egg production records:', error);
    return NextResponse.json({ message: 'Failed to fetch egg production records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const collection = await getEggProductionCollection();
    const shedsCollection = await getShedsCollection();
    const newProductionData: CreateEggProductionData = await request.json();

    // Find the shed details
    const shed = await shedsCollection.findOne({ _id: new ObjectId(newProductionData.shedId) });

    if (!shed) {
      return NextResponse.json({ message: 'Shed not found' }, { status: 404 });
    }

    // Validate eggs collected >= cracked
    if (newProductionData.eggsCollected < newProductionData.crackedRejected) {
      return NextResponse.json({ message: 'Cracked/Rejected eggs cannot exceed total eggs collected' }, { status: 400 });
    }

    // Create new production record
    const newProduction = {
      ...newProductionData,
      shedName: shed.name,
      createdAt: new Date().toISOString(),
    };

    const result = await collection.insertOne(newProduction);

    const createdProduction: EggProduction = {
      ...newProduction,
      id: result.insertedId.toString(),
    };

    return NextResponse.json(createdProduction, { status: 201 });
  } catch (error) {
    console.error('Error creating egg production record:', error);
    return NextResponse.json({ message: 'Failed to create egg production record' }, { status: 500 });
  }
}
