import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMortalityCollection, getShedsCollection } from '@backend/database/collections';
import { MortalityRecord, CreateMortalityData, MortalityFilters } from '../../../types/mortality';

export async function GET(request: Request) {
  try {
    const collection = await getMortalityCollection();
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || '';
    const shedId = searchParams.get('shedId') || '';
    const causeOfDeath = searchParams.get('causeOfDeath') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    const query: any = {};

    if (q) {
      query.$or = [
        { animalId: { $regex: q, $options: 'i' } },
        { shedName: { $regex: q, $options: 'i' } },
        { causeOfDeath: { $regex: q, $options: 'i' } },
        { notes: { $regex: q, $options: 'i' } }
      ];
    }

    if (shedId) query.shedId = shedId;
    if (causeOfDeath) query.causeOfDeath = causeOfDeath;
    if (dateFrom) query.dateOfDeath = { ...query.dateOfDeath, $gte: dateFrom };
    if (dateTo) query.dateOfDeath = { ...query.dateOfDeath, $lte: dateTo };

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const total = await collection.countDocuments(query);
    const skip = (page - 1) * pageSize;
    const mortality = await collection.find(query).sort(sort).skip(skip).limit(pageSize).toArray();

    const mortalityWithStringIds = mortality.map(item => ({
      ...item,
      id: item._id.toString(),
      _id: undefined
    })) as MortalityRecord[];

    return NextResponse.json({
      data: mortalityWithStringIds,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('Error fetching mortality records:', error);
    return NextResponse.json({ message: 'Failed to fetch mortality records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const collection = await getMortalityCollection();
    const shedsCollection = await getShedsCollection();
    const newMortalityData: CreateMortalityData = await request.json();

    const shed = await shedsCollection.findOne({ _id: new ObjectId(newMortalityData.shedId) });

    if (!shed) {
      return NextResponse.json({ message: 'Shed not found' }, { status: 404 });
    }

    const newMortality = {
      ...newMortalityData,
      shedName: shed.name,
      createdAt: new Date().toISOString(),
    };

    const result = await collection.insertOne(newMortality);

    const createdMortality: MortalityRecord = {
      ...newMortality,
      id: result.insertedId.toString(),
    };

    return NextResponse.json(createdMortality, { status: 201 });
  } catch (error) {
    console.error('Error creating mortality record:', error);
    return NextResponse.json({ message: 'Failed to create mortality record' }, { status: 500 });
  }
}
